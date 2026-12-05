import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';

const router = Router();
const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(254),
  eventType: z.enum(['Wedding', 'Engagement', 'Pre-wedding', 'Birthday', 'Event', 'Other']),
  eventDate: z.string().date().optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional().default(''),
});

router.post('/', async (req, res, next) => {
  try {
    const input = enquirySchema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: input.error.issues[0]?.message || 'Check the enquiry details.' });
    const { name, email, eventType, eventDate, message } = input.data;
    await pool.query(
      `INSERT INTO enquiries (name, email, event_type, event_date, message)
       VALUES ($1, $2, $3, NULLIF($4, '')::date, $5)`,
      [name, email.trim().toLowerCase(), eventType, eventDate || '', message],
    );
    res.status(201).json({ success: true });
  } catch (error) { next(error); }
});

export default router;
