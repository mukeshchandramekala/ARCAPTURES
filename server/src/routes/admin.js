import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [result, recent] = await Promise.all([pool.query(`
      SELECT
        (SELECT COUNT(*) FROM events)::int AS "totalEvents",
        (SELECT COUNT(*) FROM photos)::int AS "totalPhotos",
        (SELECT COUNT(*) FROM enquiries)::int AS "totalCustomers",
        (SELECT COUNT(*) FROM downloads)::int AS "totalDownloads",
        COALESCE((SELECT SUM(size_bytes) FROM photos), 0)::bigint AS "storageBytes"
    `), pool.query(`
      SELECT p.id, p.original_name, p.created_at, p.event_id, e.name AS event_name
      FROM photos p JOIN events e ON e.id=p.event_id
      ORDER BY p.created_at DESC LIMIT 6
    `)]);
    res.json({ ...result.rows[0], recentUploads: recent.rows });
  } catch (error) { next(error); }
});

router.get('/enquiries', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200');
    res.json({ enquiries: result.rows });
  } catch (error) { next(error); }
});

export default router;
