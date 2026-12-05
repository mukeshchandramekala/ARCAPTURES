import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { createAdminToken } from '../middleware/auth.js';

const router = Router();
const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

router.post('/login', async (req, res, next) => {
  try {
    const input = loginSchema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: 'Enter a valid email address and password.' });
    const email = input.data.email.trim().toLowerCase();
    const result = await pool.query(
      'SELECT id, email, password_hash FROM admins WHERE email = $1',
      [email],
    );
    const admin = result.rows[0];
    const valid = admin && await bcrypt.compare(input.data.password, admin.password_hash);
    if (!valid) return res.status(401).json({ error: 'Email or password is incorrect.' });
    const token = await createAdminToken(admin);
    return res.json({ token });
  } catch (error) {
    next(error);
  }
});

export default router;
