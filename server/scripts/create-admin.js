import '../src/config/load-env.js';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { ADMIN_EMAIL, ADMIN_PASSWORD, DATABASE_URL } = process.env;
if (!DATABASE_URL) throw new Error('Set DATABASE_URL before creating the studio admin.');
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in your environment.');
}
const pool = new pg.Pool({ connectionString: DATABASE_URL });
try {
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await pool.query(
    `INSERT INTO admins (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash=EXCLUDED.password_hash`,
    [email, hash],
  );
  console.log(`Studio admin credentials are ready for ${email}.`);
} finally {
  await pool.end();
}
