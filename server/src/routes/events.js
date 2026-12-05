import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import sharp from 'sharp';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { photoUpload, storageRoot } from '../middleware/upload.js';

const router = Router();
const eventSchema = z.object({
  name: z.string().trim().min(2).max(120),
  eventDate: z.string().date(),
  eventType: z.enum(['Wedding', 'Engagement', 'Pre-wedding', 'Birthday', 'Event', 'Other']),
  description: z.string().trim().max(2000).optional().default(''),
});

router.use(requireAdmin);

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT e.id, e.name, e.slug, e.event_date, e.event_type, e.description,
             e.active, e.created_at, COUNT(p.id)::int AS photo_count
      FROM events e LEFT JOIN photos p ON p.event_id = e.id
      GROUP BY e.id ORDER BY e.event_date DESC, e.created_at DESC
    `);
    res.json({ events: result.rows });
  } catch (error) { next(error); }
});

router.get('/:eventId/photos', async (req, res, next) => {
  try {
    const event = await pool.query('SELECT id FROM events WHERE id=$1', [req.params.eventId]);
    if (!event.rowCount) return res.status(404).json({ error: 'Event not found.' });
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 48));
    const offset = Math.max(0, Number.parseInt(req.query.offset, 10) || 0);
    const [photos, total] = await Promise.all([
      pool.query(
        `SELECT id, original_name, size_bytes, created_at
         FROM photos WHERE event_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [req.params.eventId, limit, offset],
      ),
      pool.query('SELECT COUNT(*)::int AS total FROM photos WHERE event_id=$1', [req.params.eventId]),
    ]);
    res.json({ photos: photos.rows, total: total.rows[0].total });
  } catch (error) { next(error); }
});

router.get('/:eventId/photos/:photoId/file', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.storage_key, p.thumbnail_key, p.mime_type FROM photos p
       JOIN events e ON e.id=p.event_id AND e.active=TRUE
       WHERE p.id=$1 AND p.event_id=$2`,
      [req.params.photoId, req.params.eventId],
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Photograph not found.' });
    const photo = result.rows[0];
    const thumbnail = req.query.thumb === '1';
    const filePath = thumbnail
      ? path.join(storageRoot, req.params.eventId, 'thumbnails', photo.thumbnail_key)
      : path.join(storageRoot, req.params.eventId, photo.storage_key);
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
    res.type(thumbnail ? 'image/webp' : photo.mime_type);
    res.set('Content-Disposition', thumbnail ? 'inline' : `attachment; filename="${path.basename(photo.storage_key)}"`);
    res.sendFile(filePath, (error) => { if (error && !res.headersSent) next(error); });
  } catch (error) { next(error); }
});

router.delete('/:eventId/photos/:photoId', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT storage_key, thumbnail_key FROM photos WHERE id=$1 AND event_id=$2',
      [req.params.photoId, req.params.eventId],
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Photograph not found.' });
    await pool.query('DELETE FROM photos WHERE id=$1 AND event_id=$2', [req.params.photoId, req.params.eventId]);
    const photo = result.rows[0];
    await Promise.all([
      fs.rm(path.join(storageRoot, req.params.eventId, photo.storage_key), { force: true }),
      fs.rm(path.join(storageRoot, req.params.eventId, 'thumbnails', photo.thumbnail_key), { force: true }),
    ]);
    res.status(204).end();
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const input = eventSchema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: input.error.issues[0]?.message || 'Check the event details.' });
    const id = randomUUID();
    const slug = `${slugify(input.data.name).slice(0, 45) || 'event'}-${id.slice(0, 8)}`;
    const { name, eventDate, eventType, description } = input.data;
    const result = await pool.query(
      `INSERT INTO events (id, name, slug, event_date, event_type, description)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [id, name, slug, eventDate, eventType, description],
    );
    res.status(201).json({ event: { ...result.rows[0], photo_count: 0 } });
  } catch (error) { next(error); }
});

router.put('/:eventId', async (req, res, next) => {
  try {
    const input = eventSchema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: input.error.issues[0]?.message || 'Check the event details.' });
    const { name, eventDate, eventType, description } = input.data;
    const result = await pool.query(
      `UPDATE events SET name=$2, event_date=$3, event_type=$4, description=$5
       WHERE id=$1 RETURNING *`,
      [req.params.eventId, name, eventDate, eventType, description],
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Event not found.' });
    res.json({ event: result.rows[0] });
  } catch (error) { next(error); }
});

router.patch('/:eventId', async (req, res, next) => {
  try {
    if (typeof req.body.active !== 'boolean') return res.status(400).json({ error: 'Provide an active status.' });
    const result = await pool.query('UPDATE events SET active=$2 WHERE id=$1 RETURNING id, active', [req.params.eventId, req.body.active]);
    if (!result.rowCount) return res.status(404).json({ error: 'Event not found.' });
    res.json({ event: result.rows[0] });
  } catch (error) { next(error); }
});

router.delete('/:eventId', async (req, res, next) => {
  try {
    const event = await pool.query('SELECT id FROM events WHERE id=$1', [req.params.eventId]);
    if (!event.rowCount) return res.status(404).json({ error: 'Event not found.' });
    await pool.query('DELETE FROM events WHERE id=$1', [req.params.eventId]);
    const eventPath = path.resolve(storageRoot, req.params.eventId);
    if (!eventPath.startsWith(`${storageRoot}${path.sep}`)) throw new Error('Refusing to delete an unexpected storage path.');
    await fs.rm(eventPath, { recursive: true, force: true });
    res.status(204).end();
  } catch (error) { next(error); }
});

router.post('/:eventId/photos', (req, res, next) => {
  photoUpload.array('photos', 100)(req, res, async (uploadError) => {
    if (uploadError) return next(uploadError);
    if (!req.files?.length) return res.status(400).json({ error: 'Choose at least one photograph to upload.' });
    const eventResult = await pool.query('SELECT id, active FROM events WHERE id=$1', [req.params.eventId]).catch(next);
    if (!eventResult) return;
    if (!eventResult.rowCount) {
      await Promise.all(req.files.map((file) => fs.rm(file.path, { force: true })));
      return res.status(404).json({ error: 'Event not found.' });
    }
    if (!eventResult.rows[0].active) {
      await Promise.all(req.files.map((file) => fs.rm(file.path, { force: true })));
      return res.status(409).json({ error: 'Activate this event before uploading photographs.' });
    }
    try {
      const eventDir = path.join(storageRoot, req.params.eventId);
      const thumbDir = path.join(eventDir, 'thumbnails');
      await fs.mkdir(thumbDir, { recursive: true });
      const errors = [];
      let uploaded = 0;
      for (const file of req.files) {
        const id = randomUUID();
        const ext = path.extname(file.originalname).toLowerCase() || '.image';
        const storedName = `${id}${ext}`;
        const originalPath = path.join(eventDir, storedName);
        const thumbName = `${id}.webp`;
        try {
          const metadata = await sharp(file.path, { limitInputPixels: 100_000_000 }).metadata();
          if (!['jpeg', 'png', 'webp', 'avif', 'tiff', 'heif'].includes(metadata.format)) {
            throw new Error('The file contents are not a supported image format.');
          }
          const faceResponse = await requestEmbeddings(file.path);
          if (!faceResponse.length) throw new Error('No face was detected in this photograph.');
          await sharp(file.path, { limitInputPixels: 100_000_000 })
            .rotate().resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 78 }).toFile(path.join(thumbDir, thumbName));
          await fs.rename(file.path, originalPath);
          const client = await pool.connect();
          try {
            await client.query('BEGIN');
            await client.query(
              `INSERT INTO photos (id, event_id, original_name, storage_key, thumbnail_key, mime_type, size_bytes)
               VALUES ($1, $2, $3, $4, $5, $6, $7)`,
              [id, req.params.eventId, path.basename(file.originalname), storedName, thumbName, metadata.format === 'jpeg' ? 'image/jpeg' : `image/${metadata.format}`, file.size],
            );
            await client.query('INSERT INTO photo_faces (photo_id, embeddings) VALUES ($1, $2::jsonb)', [id, JSON.stringify(faceResponse)]);
            await client.query('COMMIT');
            uploaded += 1;
          } catch (error) {
            await client.query('ROLLBACK');
            throw error;
          } finally { client.release(); }
        } catch (error) {
          await Promise.all([
            fs.rm(file.path, { force: true }),
            fs.rm(originalPath, { force: true }),
            fs.rm(path.join(thumbDir, thumbName), { force: true }),
          ]);
          errors.push({ filename: file.originalname, error: safeUploadError(error) });
        }
      }
      res.status(uploaded ? 201 : 422).json({ uploaded, errors });
    } catch (error) {
      await Promise.all(req.files.map((file) => fs.rm(file.path, { force: true })));
      next(error);
    }
  });
});

function slugify(value) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function requestEmbeddings(filePath) {
  const serviceUrl = process.env.FACE_SERVICE_URL;
  if (!serviceUrl) throw new Error('Face recognition is not configured. Set FACE_SERVICE_URL and start the face service.');
  const bytes = await fs.readFile(filePath);
  const form = new FormData();
  form.append('file', new Blob([bytes]), path.basename(filePath));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const response = await fetch(`${serviceUrl}/embed`, { method: 'POST', body: form, signal: controller.signal });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Face recognition could not process this image.');
    return data.embeddings;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Face recognition timed out while processing this image.');
    if (error.cause || error.code === 'ECONNREFUSED') throw new Error('Face recognition service is unavailable. Start the configured Python face service and retry.');
    throw error;
  } finally { clearTimeout(timeout); }
}

function safeUploadError(error) {
  if (error.name === 'AbortError' || String(error.message).includes('Face recognition')) return error.message;
  return error.message || 'This photograph could not be processed.';
}

export default router;
