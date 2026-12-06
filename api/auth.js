import crypto from 'node:crypto';
import { getTursoClient, ensureDatabase } from './_turso.js';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, key] = stored.split(':');
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedKey.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedKey);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method tidak diizinkan.' });
  }

  try {
    const db = getTursoClient();
    await ensureDatabase(db);

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = body.action || 'login';
    const role = body.role === 'Pemilik Kos' ? 'Pemilik Kos' : 'Pencari Kos';

    if (action === 'google') {
      const email = (body.email || 'satriaji.google@gmail.com').trim().toLowerCase();
      const name = (body.name || 'Satriaji').trim();

      const existing = await db.execute({
        sql: 'SELECT id, name, email, role, provider FROM users WHERE email = ? LIMIT 1',
        args: [email]
      });

      if (existing.rows.length > 0) {
        const userRow = existing.rows[0];
        return res.status(200).json({
          ok: true,
          user: {
            id: userRow.id,
            name: userRow.name,
            email: userRow.email,
            role: role || userRow.role,
            provider: 'google'
          }
        });
      }

      const id = `usr_${crypto.randomUUID()}`;
      await db.execute({
        sql: 'INSERT INTO users (id, name, email, password_hash, role, provider) VALUES (?, ?, ?, ?, ?, ?)',
        args: [id, name, email, null, role, 'google']
      });

      return res.status(200).json({
        ok: true,
        user: { id, name, email, role, provider: 'google' }
      });
    }

    const email = (body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return res.status(400).json({ ok: false, message: 'Email dan kata sandi wajib diisi.' });
    }

    if (action === 'register') {
      const name = (body.name || email.split('@')[0]).trim();
      const existing = await db.execute({
        sql: 'SELECT id FROM users WHERE email = ? LIMIT 1',
        args: [email]
      });

      if (existing.rows.length > 0) {
        return res.status(409).json({ ok: false, message: 'Email sudah terdaftar. Silakan masuk.' });
      }

      const id = `usr_${crypto.randomUUID()}`;
      const passwordHash = hashPassword(password);

      await db.execute({
        sql: 'INSERT INTO users (id, name, email, password_hash, role, provider) VALUES (?, ?, ?, ?, ?, ?)',
        args: [id, name, email, passwordHash, role, 'email']
      });

      return res.status(201).json({
        ok: true,
        user: { id, name, email, role, provider: 'email' }
      });
    }

    // Login biasa
    const found = await db.execute({
      sql: 'SELECT id, name, email, password_hash, role, provider FROM users WHERE email = ? LIMIT 1',
      args: [email]
    });

    if (found.rows.length === 0) {
      return res.status(401).json({ ok: false, message: 'Akun belum terdaftar. Silakan klik Daftar sekarang.' });
    }

    const userRow = found.rows[0];
    if (!verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ ok: false, message: 'Email atau kata sandi salah.' });
    }

    return res.status(200).json({
      ok: true,
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        provider: userRow.provider
      }
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: err.message || 'Gagal terhubung ke database Turso.'
    });
  }
}