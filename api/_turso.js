import { createClient } from '@libsql/client';

const SEED_KOS = [
  {
    id: 'kost-sora',
    name: 'Kost Sora',
    city: 'Jakarta Selatan',
    location: 'Kemang, Jakarta Selatan',
    type: 'Campur',
    price: 1850000,
    rating: '4.9',
    rooms_left: 2,
    owner_name: 'Ibu Ratna',
    image: 'assets/room-sora.jpg',
    description: 'Kamar terang dengan furnitur kayu, area belajar nyaman, sirkulasi udara baik, dan lingkungan hunian yang tenang dekat area perkantoran serta kampus.',
    specs: [
      { label: 'Ukuran Kamar', value: '3,5 × 4 meter' },
      { label: 'Listrik', value: 'Token per kamar' },
      { label: 'Akses Gerbang', value: '24 Jam (Kunci Pribadi)' }
    ],
    amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Meja belajar', 'Lemari', 'Kasur & Bantal', 'Parkir motor'],
    rules: [
      'Tamu diperbolehkan berkunjung hingga pukul 21.00 WIB di area ruang tamu.',
      'Menjaga kebersihan area bersama dan ketenangan setelah pukul 22.00 WIB.',
      'Dilarang merokok di dalam kamar.'
    ]
  },
  {
    id: 'ruang-rindu',
    name: 'Ruang Rindu',
    city: 'Yogyakarta',
    location: 'Sewon, Yogyakarta',
    type: 'Putri',
    price: 1250000,
    rating: '4.8',
    rooms_left: 3,
    owner_name: 'Pak Hendra',
    image: 'assets/room-rindu.jpg',
    description: 'Kamar minimalis khusus putri dekat area kampus Yogyakarta dengan dapur bersama yang bersih, area santai terbuka, dan parkir motor beratap.',
    specs: [
      { label: 'Ukuran Kamar', value: '3 × 3,5 meter' },
      { label: 'Listrik', value: 'Sudah termasuk' },
      { label: 'Akses Gerbang', value: 'Maks. pukul 22.30 WIB' }
    ],
    amenities: ['Wi-Fi', 'Dapur bersama', 'Area santai', 'Parkir motor', 'Meja belajar', 'Jemuran tertutup'],
    rules: [
      'Khusus penghuni putri, tamu lawan jenis hanya di ruang tamu depan.',
      'Pemakaian alat elektronik berdaya besar harap dikonfirmasi ke pemilik.',
      'Menjaga kebersihan dapur bersama setelah digunakan.'
    ]
  },
  {
    id: 'paviliun-pagi',
    name: 'Paviliun Pagi',
    city: 'Bandung',
    location: 'Cikutra, Bandung',
    type: 'Campur',
    price: 1600000,
    rating: '4.9',
    rooms_left: 1,
    owner_name: 'Ibu Maya',
    image: 'assets/room-pagi.jpg',
    description: 'Kamar luas dengan meja kerja ergonomis, kamar mandi dalam ber-water heater, dan jendela besar dengan pencahayaan alami yang sejuk.',
    specs: [
      { label: 'Ukuran Kamar', value: '4 × 4 meter' },
      { label: 'Listrik', value: 'Token per kamar' },
      { label: 'Akses Gerbang', value: '24 Jam (Kartu Akses)' }
    ],
    amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Meja kerja', 'Jendela besar', 'Lemari pakaian', 'Parkir motor'],
    rules: [
      'Tidak diperbolehkan membawa hewan peliharaan.',
      'Tamu menginap wajib melapor kepada pengelola kos.',
      'Menjaga ketertiban dan kebersihan koridor.'
    ]
  },
  {
    id: 'kost-senandika',
    name: 'Kost Senandika',
    city: 'Surabaya',
    location: 'Sukolilo, Surabaya',
    type: 'Putra',
    price: 1400000,
    rating: '4.7',
    rooms_left: 4,
    owner_name: 'Pak Budi',
    image: 'assets/room-senandika.jpg',
    description: 'Kamar rapi khusus putra dekat kawasan kampus Sukolilo dengan akses dapur bersama, ruang diskusi kecil, dan parkir motor aman ber-CCTV.',
    specs: [
      { label: 'Ukuran Kamar', value: '3 × 4 meter' },
      { label: 'Listrik', value: 'Token per kamar' },
      { label: 'Akses Gerbang', value: '24 Jam' }
    ],
    amenities: ['Wi-Fi', 'Dapur bersama', 'Lemari', 'Parkir motor', 'CCTV 24 Jam', 'Dispenser umum'],
    rules: [
      'Khusus penghuni putra.',
      'Dilarang membuat kegaduhan pada jam istirahat malam.',
      'Parkir motor wajib dikunci ganda.'
    ]
  },
  {
    id: 'paviliun-teduh',
    name: 'Paviliun Teduh',
    city: 'Semarang',
    location: 'Tembalang, Semarang',
    type: 'Putri',
    price: 1100000,
    rating: '4.8',
    rooms_left: 2,
    owner_name: 'Ibu Sari',
    image: 'assets/room-teduh.jpg',
    description: 'Kamar ringkas dan sejuk dengan meja belajar lengkap dan area bersama yang tenang, cocok untuk mahasiswa.',
    specs: [
      { label: 'Ukuran Kamar', value: '3 × 3 meter' },
      { label: 'Listrik', value: 'Sudah termasuk' },
      { label: 'Akses Gerbang', value: 'Maks. pukul 22.00 WIB' }
    ],
    amenities: ['Wi-Fi', 'Meja belajar', 'Area bersama', 'Parkir motor', 'Dapur bersama'],
    rules: [
      'Khusus penghuni putri.',
      'Gerbang dikunci pukul 22.00 WIB demi keamanan bersama.',
      'Menjaga kebersihan kamar mandi bersama.'
    ]
  },
  {
    id: 'kost-aksara',
    name: 'Kost Aksara',
    city: 'Yogyakarta',
    location: 'Depok, Sleman, Yogyakarta',
    type: 'Putra',
    price: 1350000,
    rating: '4.9',
    rooms_left: 2,
    owner_name: 'Pak Dimas',
    image: 'assets/room-aksara.jpg',
    description: 'Kamar bersih dengan kamar mandi dalam dan akses mudah ke jalan utama, tempat makan, serta kampus di Sleman.',
    specs: [
      { label: 'Ukuran Kamar', value: '3,5 × 3,5 meter' },
      { label: 'Listrik', value: 'Token per kamar' },
      { label: 'Akses Gerbang', value: '24 Jam' }
    ],
    amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Lemari', 'Parkir motor', 'Meja belajar'],
    rules: [
      'Khusus penghuni putra.',
      'Tamu berkunjung maksimal pukul 21.30 WIB.',
      'Dilarang membawa barang terlarang.'
    ]
  }
];

let schemaReady = false;

export function getTursoClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error('TURSO_DATABASE_URL belum diatur di Environment Variables.');
  }

  return createClient({ url, authToken });
}

export async function ensureDatabase(db) {
  if (schemaReady) return;

  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT,
        role TEXT NOT NULL DEFAULT 'Pencari Kos',
        provider TEXT NOT NULL DEFAULT 'email',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS kos_listings (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        city TEXT NOT NULL,
        location TEXT NOT NULL,
        type TEXT NOT NULL,
        price INTEGER NOT NULL,
        rating TEXT NOT NULL,
        rooms_left INTEGER NOT NULL,
        owner_name TEXT NOT NULL,
        image TEXT NOT NULL,
        description TEXT NOT NULL,
        specs_json TEXT NOT NULL,
        amenities_json TEXT NOT NULL,
        rules_json TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS wishlists (
        user_email TEXT NOT NULL,
        kos_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_email, kos_id)
      )`,
      `CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        invoice_id TEXT NOT NULL,
        user_email TEXT NOT NULL,
        user_name TEXT NOT NULL,
        kos_id TEXT NOT NULL,
        kos_name TEXT NOT NULL,
        location TEXT NOT NULL,
        owner_name TEXT NOT NULL,
        start_date TEXT NOT NULL,
        tanggal_masuk TEXT NOT NULL DEFAULT '',
        tanggal_keluar TEXT NOT NULL DEFAULT '',
        months INTEGER NOT NULL,
        total INTEGER NOT NULL,
        status TEXT NOT NULL,
        paid INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT NOT NULL,
        kos_id TEXT NOT NULL,
        sender TEXT NOT NULL,
        text TEXT NOT NULL,
        time_label TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`
    ],
    'write'
  );

  const bookingColumns = await db.execute('PRAGMA table_info(bookings)');
  const existingBookingColumns = new Set(bookingColumns.rows.map((column) => column.name));
  if (!existingBookingColumns.has('tanggal_masuk')) {
    await db.execute("ALTER TABLE bookings ADD COLUMN tanggal_masuk TEXT NOT NULL DEFAULT ''");
  }
  if (!existingBookingColumns.has('tanggal_keluar')) {
    await db.execute("ALTER TABLE bookings ADD COLUMN tanggal_keluar TEXT NOT NULL DEFAULT ''");
  }

  for (const kos of SEED_KOS) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO kos_listings
        (id, name, city, location, type, price, rating, rooms_left, owner_name, image, description, specs_json, amenities_json, rules_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        kos.id,
        kos.name,
        kos.city,
        kos.location,
        kos.type,
        kos.price,
        kos.rating,
        kos.rooms_left,
        kos.owner_name,
        kos.image,
        kos.description,
        JSON.stringify(kos.specs),
        JSON.stringify(kos.amenities),
        JSON.stringify(kos.rules)
      ]
    });
  }

  schemaReady = true;
}