import { jwtVerify, SignJWT } from 'jose';
import { pool } from '../config/db.js';

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters.');
}
const key = new TextEncoder().encode(secret);

export async function createAdminToken(admin) {
  return new SignJWT({ role: 'admin', email: admin.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(admin.id)
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(key);
}

export async function requireAdmin(req, res, next) {
  try {
    const bearer = req.get('authorization') || '';
    const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Sign in to continue.' });
    const { payload } = await jwtVerify(token, key);
    if (payload.role !== 'admin' || !payload.sub) return res.status(403).json({ error: 'Studio access is required.' });
    req.admin = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: 'Your studio session has expired. Please sign in again.' });
  }
}

export async function createGalleryToken(eventId, photoIds) {
  await pool.query('DELETE FROM gallery_sessions WHERE expires_at <= now()');
  const session = await pool.query(
    `INSERT INTO gallery_sessions (event_id, photo_ids, expires_at)
     VALUES ($1, $2::uuid[], now() + interval '1 hour') RETURNING id`,
    [eventId, photoIds],
  );
  return new SignJWT({ scope: 'gallery', eventId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .setSubject(session.rows[0].id)
    .sign(key);
}

export async function requireGalleryAccess(req, res, next) {
  let payload;
  try {
    const token = String(req.query.token || '');
    if (!token) return res.status(401).json({ error: 'A private gallery link is required.' });
    ({ payload } = await jwtVerify(token, key));
  } catch {
    return res.status(401).json({ error: 'This private gallery link has expired. Search again to continue.' });
  }
  if (payload.scope !== 'gallery' || !payload.sub || !payload.eventId) {
    return res.status(403).json({ error: 'This gallery link does not grant photo access.' });
  }
  try {
    const session = await pool.query(
      `SELECT gs.photo_ids FROM gallery_sessions gs
       JOIN events e ON e.id=gs.event_id AND e.active=TRUE
       WHERE gs.id=$1 AND gs.event_id=$2 AND gs.expires_at > now()`,
      [payload.sub, payload.eventId],
    );
    if (!session.rowCount) return res.status(401).json({ error: 'This private gallery link has expired. Search again to continue.' });
    req.gallery = { eventId: payload.eventId, photoIds: session.rows[0].photo_ids };
    next();
  } catch (error) { next(error); }
}
