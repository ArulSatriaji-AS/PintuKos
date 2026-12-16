import { getTursoClient, ensureDatabase } from './_turso.js';
import { validateChatMessage } from '../chat-validation.js';

function addMonthsToDate(dateValue, months) {
  const [year, month, day] = String(dateValue || '').split('-').map(Number);
  if (!year || !month || !day) return '';
  const targetMonth = month - 1 + Number(months);
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const result = new Date(targetYear, normalizedMonth, Math.min(day, lastDay));
  return `${result.getFullYear()}-${String(result.getMonth() + 1).padStart(2, '0')}-${String(result.getDate()).padStart(2, '0')}`;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  try {
    const db = getTursoClient();
    await ensureDatabase(db);

    if (req.method === 'GET') {
      const email = (req.query?.email || '').trim().toLowerCase();

      const kosRes = await db.execute('SELECT * FROM kos_listings ORDER BY rowid ASC');
      const kosList = kosRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        city: r.city,
        location: r.location,
        type: r.type,
        price: Number(r.price),
        rating: r.rating,
        roomsLeft: Number(r.rooms_left),
        owner: r.owner_name,
        image: r.image,
        room: r.description,
        specs: JSON.parse(r.specs_json || '[]'),
        amenities: JSON.parse(r.amenities_json || '[]'),
        rules: JSON.parse(r.rules_json || '[]')
      }));

      if (!email) {
        return res.status(200).json({
          ok: true,
          kosList,
          favorites: [],
          bookings: [],
          chats: {}
        });
      }

      const favRes = await db.execute({
        sql: 'SELECT kos_id FROM wishlists WHERE user_email = ?',
        args: [email]
      });
      const favorites = favRes.rows.map((r) => r.kos_id);

      const bkRes = await db.execute({
        sql: 'SELECT * FROM bookings WHERE user_email = ? ORDER BY created_at DESC',
        args: [email]
      });
      const bookings = bkRes.rows.map((b) => ({
        id: b.id,
        invoiceId: b.invoice_id,
        kosId: b.kos_id,
        kosName: b.kos_name,
        location: b.location,
        owner: b.owner_name,
        startDate: b.tanggal_masuk || b.start_date,
        tanggal_masuk: b.tanggal_masuk || b.start_date,
        tanggal_keluar: b.tanggal_keluar || '',
        months: Number(b.months),
        total: Number(b.total),
        status: b.status,
        paid: Boolean(b.paid)
      }));

      const chatRes = await db.execute({
        sql: 'SELECT kos_id, sender, text, time_label FROM chat_messages WHERE user_email = ? ORDER BY id ASC',
        args: [email]
      });
      const chats = {};
      for (const row of chatRes.rows) {
        if (!chats[row.kos_id]) chats[row.kos_id] = [];
        chats[row.kos_id].push({
          sender: row.sender,
          text: row.text,
          time: row.time_label
        });
      }

      return res.status(200).json({ ok: true, kosList, favorites, bookings, chats });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { action } = body;
      const email = (body.email || '').trim().toLowerCase();

      if (!email) {
        return res.status(400).json({ ok: false, message: 'Email pengguna diperlukan.' });
      }

      if (action === 'toggle-wishlist') {
        const { kosId, saved } = body;
        if (saved) {
          await db.execute({
            sql: 'INSERT OR IGNORE INTO wishlists (user_email, kos_id) VALUES (?, ?)',
            args: [email, kosId]
          });
        } else {
          await db.execute({
            sql: 'DELETE FROM wishlists WHERE user_email = ? AND kos_id = ?',
            args: [email, kosId]
          });
        }
        return res.status(200).json({ ok: true });
      }

      if (action === 'create-booking') {
        const { booking, userName } = body;
        await db.execute({
          sql: `INSERT INTO bookings
            (id, invoice_id, user_email, user_name, kos_id, kos_name, location, owner_name, start_date, tanggal_masuk, tanggal_keluar, months, total, status, paid)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            booking.id,
            booking.invoiceId,
            email,
            userName || 'Pencari Kos',
            booking.kosId,
            booking.kosName,
            booking.location,
            booking.owner,
            booking.tanggal_masuk || booking.startDate,
            booking.tanggal_masuk || booking.startDate,
            booking.tanggal_keluar || addMonthsToDate(booking.tanggal_masuk || booking.startDate, booking.months),
            booking.months,
            booking.total,
            booking.status,
            booking.paid ? 1 : 0
          ]
        });
        return res.status(201).json({ ok: true });
      }

      if (action === 'update-booking-duration') {
        const { bookingId, months, tanggalMasuk, tanggalKeluar } = body;
        await db.execute({
          sql: `UPDATE bookings
            SET months = ?, start_date = ?, tanggal_masuk = ?, tanggal_keluar = ?
            WHERE id = ? AND user_email = ?`,
          args: [months, tanggalMasuk, tanggalMasuk, tanggalKeluar, bookingId, email]
        });
        return res.status(200).json({ ok: true });
      }

      if (action === 'pay-booking') {
        const { bookingId, months, tanggalMasuk, tanggalKeluar } = body;
        await db.execute({
          sql: "UPDATE bookings SET paid = 1, status = 'Aktif / Lunas', months = COALESCE(?, months), start_date = COALESCE(?, start_date), tanggal_masuk = COALESCE(?, tanggal_masuk), tanggal_keluar = COALESCE(?, tanggal_keluar) WHERE id = ? AND user_email = ?",
          args: [months || null, tanggalMasuk || null, tanggalMasuk || null, tanggalKeluar || null, bookingId, email]
        });
        return res.status(200).json({ ok: true });
      }

      if (action === 'send-chat') {
        const { kosId, userMessage, ownerReply } = body;
        if (typeof userMessage?.text !== 'string' || !userMessage.text.trim()) {
          return res.status(400).json({ ok: false, message: 'Pesan chat wajib diisi.' });
        }
        const validation = validateChatMessage(userMessage?.text);
        if (!validation.valid) {
          return res.status(422).json({
            ok: false,
            category: validation.category,
            message: validation.message
          });
        }
        await db.execute({
          sql: 'INSERT INTO chat_messages (user_email, kos_id, sender, text, time_label) VALUES (?, ?, ?, ?, ?)',
          args: [email, kosId, 'user', userMessage.text, userMessage.time]
        });
        if (ownerReply) {
          await db.execute({
            sql: 'INSERT INTO chat_messages (user_email, kos_id, sender, text, time_label) VALUES (?, ?, ?, ?, ?)',
            args: [email, kosId, 'owner', ownerReply.text, ownerReply.time]
          });
        }
        return res.status(201).json({ ok: true });
      }

      return res.status(400).json({ ok: false, message: 'Action tidak dikenal.' });
    }

    return res.status(405).json({ ok: false, message: 'Method tidak diizinkan.' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: err.message || 'Terjadi kesalahan pada server Turso.'
    });
  }
}