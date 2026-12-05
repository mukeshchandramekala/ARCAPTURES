import { Router } from 'express';
import { ZipArchive } from 'archiver';
import path from 'node:path';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { pool } from '../config/db.js';
import { createGalleryToken, requireGalleryAccess } from '../middleware/auth.js';
import { selfieUpload } from '../middleware/upload.js';
import { rateLimit } from 'express-rate-limit';

const router = Router();
const faceSearchLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });

router.get('/events/:slug', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, name, slug, event_date, event_type FROM events WHERE slug=$1 AND active=TRUE',
      [req.params.slug],
    );
    if (!result.rowCount) return res.status(404).json({ error: 'This event is unavailable or has not been activated.' });
    res.json({ event: result.rows[0] });
  } catch (error) { next(error); }
});

router.post('/events/:slug/search', faceSearchLimit, selfieUpload.single('selfie'), async (req, res, next) => {
  try {
    if (req.body.consent !== 'true') return res.status(400).json({ error: 'Consent is required before face search.' });
    if (!req.file) return res.status(400).json({ error: 'Choose a selfie to search this event.' });
    const eventResult = await pool.query('SELECT id FROM events WHERE slug=$1 AND active=TRUE', [req.params.slug]);
    if (!eventResult.rowCount) return res.status(404).json({ error: 'This event is unavailable or has not been activated.' });
    const metadata = await sharp(req.file.buffer, { limitInputPixels: 25_000_000 }).metadata();
    if (!['jpeg', 'png', 'webp', 'avif', 'tiff', 'heif'].includes(metadata.format)) {
      return res.status(400).json({ error: 'The selfie contents are not a supported image format.' });
    }
    const embeddings = await requestSelfieEmbeddings(req.file);
    if (!embeddings.length) return res.status(422).json({ error: 'We could not detect a face. Try a clear, front-facing photo in good light.' });
    const faces = await pool.query(
      `SELECT p.id, p.original_name, p.created_at, pf.embeddings
       FROM photos p JOIN photo_faces pf ON pf.photo_id=p.id
       WHERE p.event_id=$1 ORDER BY p.created_at DESC`,
      [eventResult.rows[0].id],
    );
    const threshold = Number(process.env.FACE_MATCH_THRESHOLD || 0.72);
    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) throw new Error('FACE_MATCH_THRESHOLD must be a number between 0 and 1.');
    const scored = faces.map((photo) => {
      const score = Math.max(...photo.embeddings.flatMap((stored) => embeddings.map((query) => cosineSimilarity(stored, query))), -1);
      return { id: photo.id, score };
    }).filter((photo) => photo.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5000);
    const photoIds = scored.map((item) => item.id);
    const token = await createGalleryToken(eventResult.rows[0].id, photoIds);
    res.json({ matches: photoIds.map((id) => ({ id })), accessToken: token });
  } catch (error) {
    if (error.status === 422) return res.status(422).json({ error: 'We could not detect a face. Try a clear, front-facing photo in good light.' });
    if (error.code === 'FACE_UNAVAILABLE' || error.code === 'ECONNREFUSED' || error.name === 'AbortError' || String(error.message).includes('Face recognition service')) {
      return res.status(503).json({ error: 'Face recognition is temporarily unavailable. Please try again later.' });
    }
    next(error);
  }
});

router.get('/photos/:photoId/file', requireGalleryAccess, async (req, res, next) => {
  try {
    if (!req.gallery.photoIds.includes(req.params.photoId)) return res.status(403).json({ error: 'This photograph is not part of your private gallery.' });
    const result = await pool.query(
      'SELECT storage_key, thumbnail_key, mime_type, event_id FROM photos WHERE id=$1 AND event_id=$2',
      [req.params.photoId, req.gallery.eventId],
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Photograph not found.' });
    const photo = result.rows[0];
    const isThumb = req.query.thumb === '1';
    const isPreview = req.query.preview === '1';
    const filePath = isThumb
      ? path.join(storageRoot, photo.event_id, 'thumbnails', photo.thumbnail_key)
      : path.join(storageRoot, photo.event_id, photo.storage_key);
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
    res.type(isThumb ? 'image/webp' : photo.mime_type);
    if (!isThumb && !isPreview) {
      await pool.query('INSERT INTO downloads (event_id, photo_id) VALUES ($1, $2)', [photo.event_id, req.params.photoId]);
      res.set('Content-Disposition', `attachment; filename="${path.basename(photo.storage_key)}"`);
    } else res.set('Content-Disposition', 'inline');
    res.sendFile(filePath, (error) => { if (error && !res.headersSent) next(error); });
  } catch (error) { next(error); }
});

router.post('/events/:slug/download', requireGalleryAccess, async (req, res, next) => {
  try {
    const event = await pool.query('SELECT id FROM events WHERE slug=$1 AND id=$2 AND active=TRUE', [req.params.slug, req.gallery.eventId]);
    if (!event.rowCount) return res.status(404).json({ error: 'Event not found.' });
    const requested = Array.isArray(req.body.photoIds) ? [...new Set(req.body.photoIds)] : [];
    if (!requested.length || requested.length > 5000) return res.status(400).json({ error: 'Select between 1 and 5,000 photographs to download.' });
    if (!requested.every((id) => req.gallery.photoIds.includes(id))) return res.status(403).json({ error: 'Your gallery link does not include every selected photograph.' });
    const photos = await pool.query(
      'SELECT id, storage_key FROM photos WHERE event_id=$1 AND id=ANY($2::uuid[])',
      [req.gallery.eventId, requested],
    );
    if (photos.rowCount !== requested.length) return res.status(404).json({ error: 'One or more photographs are no longer available.' });
    await pool.query(
      'INSERT INTO downloads (event_id, photo_id) SELECT $1, unnest($2::uuid[])',
      [req.gallery.eventId, requested],
    );
    res.set({ 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${safeFilename(req.params.slug)}-photos.zip"`, 'Cache-Control': 'private, no-store' });
    const archive = new ZipArchive({ zlib: { level: 1 } });
    archive.on('error', next);
    archive.pipe(res);
    for (const photo of photos.rows) {
      archive.file(path.join(storageRoot, req.gallery.eventId, photo.storage_key), { name: path.basename(photo.storage_key) });
    }
    await archive.finalize();
  } catch (error) { next(error); }
});

const storageRoot = path.resolve(process.env.STORAGE_DIR || 'storage');

async function requestSelfieEmbeddings(file) {
  const serviceUrl = process.env.FACE_SERVICE_URL;
  if (!serviceUrl) throw Object.assign(new Error('Face recognition service is not configured.'), { code: 'FACE_UNAVAILABLE' });
  const form = new FormData();
  form.append('file', new Blob([file.buffer]), path.basename(file.originalname));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const response = await fetch(`${serviceUrl}/embed`, { method: 'POST', body: form, signal: controller.signal });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data.detail || 'Face search could not process this image.');
      if (response.status >= 500) error.code = 'FACE_UNAVAILABLE';
      error.status = response.status;
      throw error;
    }
    return data.embeddings;
  } catch (error) {
    if (error.name === 'AbortError') throw Object.assign(new Error('Face recognition service timed out.'), { code: 'FACE_UNAVAILABLE' });
    if (error.cause || error.code === 'ECONNREFUSED') throw Object.assign(new Error('Face recognition service is unavailable.'), { code: 'FACE_UNAVAILABLE' });
    throw error;
  } finally { clearTimeout(timeout); }
}

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.length) return -1;
  let dot = 0; let normA = 0; let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i]; normA += a[i] * a[i]; normB += b[i] * b[i];
  }
  if (!normA || !normB) return -1;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function safeFilename(value) {
  return String(value).replace(/[^a-z0-9-_]/gi, '-').slice(0, 80) || 'event';
}

export default router;
