(() => {
  'use strict';

  const FAVORITES_KEY = 'pintukos_favorites';
  const USER_KEY = 'pintukos_user';
  const BOOKINGS_KEY = 'pintukos_bookings';
  const CHATS_KEY = 'pintukos_chats';

  const KOS_DATA = [
    {
      id: 'kost-sora',
      name: 'Kost Sora',
      city: 'Jakarta Selatan',
      location: 'Kemang, Jakarta Selatan',
      type: 'Campur',
      price: 1850000,
      rating: '4.9',
      roomsLeft: 2,
      owner: 'Ibu Ratna',
      image: 'assets/room-sora.jpg',
      room: 'Kamar terang dengan furnitur kayu, area belajar nyaman, sirkulasi udara baik, dan lingkungan hunian yang tenang dekat area perkantoran serta kampus.',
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
      roomsLeft: 3,
      owner: 'Pak Hendra',
      image: 'assets/room-rindu.jpg',
      room: 'Kamar minimalis khusus putri dekat area kampus Yogyakarta dengan dapur bersama yang bersih, area santai terbuka, dan parkir motor beratap.',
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
      roomsLeft: 1,
      owner: 'Ibu Maya',
      image: 'assets/room-pagi.jpg',
      room: 'Kamar luas dengan meja kerja ergonomis, kamar mandi dalam ber-water heater, dan jendela besar dengan pencahayaan alami yang sejuk.',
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
      roomsLeft: 4,
      owner: 'Pak Budi',
      image: 'assets/room-senandika.jpg',
      room: 'Kamar rapi khusus putra dekat kawasan kampus Sukolilo dengan akses dapur bersama, ruang diskusi kecil, dan parkir motor aman ber-CCTV.',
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
      roomsLeft: 2,
      owner: 'Ibu Sari',
      image: 'assets/room-teduh.jpg',
      room: 'Kamar ringkas dan sejuk dengan meja belajar lengkap dan area bersama yang tenang, cocok untuk mahasiswa.',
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
      roomsLeft: 2,
      owner: 'Pak Dimas',
      image: 'assets/room-aksara.jpg',
      room: 'Kamar bersih dengan kamar mandi dalam dan akses mudah ke jalan utama, tempat makan, serta kampus di Sleman.',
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

  let favorites = new Set();
  let currentUser = null;
  let bookings = [];
  let chats = {};
  let selectedDuration = 1;
  let pendingAction = null;

  function loadState() {
    try {
      const savedFav = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (Array.isArray(savedFav)) favorites = new Set(savedFav);

      const savedUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (savedUser && savedUser.email) currentUser = savedUser;

      const savedBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
      if (Array.isArray(savedBookings)) bookings = savedBookings;

      const savedChats = JSON.parse(localStorage.getItem(CHATS_KEY) || 'null');
      if (savedChats && typeof savedChats === 'object') {
        chats = savedChats;
      }
    } catch (_) {}
  }

  function saveFavorites() {
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites])); } catch (_) {}
  }

  function saveBookings() {
    try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings)); } catch (_) {}
  }

  function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  }

  const params = new URLSearchParams(window.location.search);
  const requestedKosId = params.get('kos');
  const activeKos = KOS_DATA.find((k) => k.id === requestedKosId) || KOS_DATA[0];

  const menuToggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#detail-nav');
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    navigation.classList.toggle('is-open', !expanded);
  });

  function updateBadges() {
    document.querySelector('#nav-wishlist-count').textContent = String(favorites.size);
    document.querySelector('#nav-booking-count').textContent = String(bookings.length);
    document.querySelector('#nav-chat-count').textContent = String(Math.max(2, Object.keys(chats).length));
  }

  function renderKosPage() {
    document.title = `${activeKos.name} — PintuKos`;
    document.querySelector('#detail-image').src = activeKos.image;
    document.querySelector('#detail-image').alt = `Foto kamar ${activeKos.name}`;
    document.querySelector('#detail-type-badge').textContent = activeKos.type;
    document.querySelector('#detail-rooms-badge').textContent = `Kos ${activeKos.type} • Sisa ${activeKos.roomsLeft} kamar`;
    document.querySelector('#detail-name').textContent = activeKos.name;
    document.querySelector('#detail-location').textContent = activeKos.location;
    document.querySelector('#detail-rating').textContent = activeKos.rating;

    document.querySelector('#detail-owner-initial').textContent = activeKos.owner.replace(/^(Ibu|Pak)\s+/i, '').charAt(0).toUpperCase();
    document.querySelector('#detail-owner-name').textContent = activeKos.owner;

    document.querySelector('#detail-description').textContent = activeKos.room;

    const specsGrid = document.querySelector('#detail-specs-grid');
    specsGrid.replaceChildren(...activeKos.specs.map((spec) => {
      const div = document.createElement('div');
      div.className = 'spec-item';
      div.innerHTML = `<span>${spec.label}</span><strong>${spec.value}</strong>`;
      return div;
    }));

    const amenitiesList = document.querySelector('#detail-amenities');
    amenitiesList.replaceChildren(...activeKos.amenities.map((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      return li;
    }));

    const rulesList = document.querySelector('#detail-rules');
    rulesList.replaceChildren(...activeKos.rules.map((rule) => {
      const li = document.createElement('li');
      li.textContent = rule;
      return li;
    }));

    document.querySelector('#sidebar-monthly-price').textContent = formatPrice(activeKos.price);
    document.querySelector('#sidebar-room-pill').textContent = `Sisa ${activeKos.roomsLeft} kamar`;

    updateWishlistButton();
    updateCostSummary();
  }

  const favBtn = document.querySelector('#detail-fav-btn');
  function updateWishlistButton() {
    const isFav = favorites.has(activeKos.id);
    favBtn.setAttribute('aria-pressed', String(isFav));
    document.querySelector('#detail-fav-icon').textContent = isFav ? '♥' : '♡';
    document.querySelector('#detail-fav-label').textContent = isFav ? 'Tersimpan' : 'Simpan Kos';
  }

  favBtn.addEventListener('click', () => {
    if (favorites.has(activeKos.id)) favorites.delete(activeKos.id);
    else favorites.add(activeKos.id);
    saveFavorites();
    updateBadges();
    updateWishlistButton();
  });

  const durationSelectEl = document.querySelector('#duration-custom-select');
  const durationTrigger = durationSelectEl.querySelector('.custom-select-trigger');
  const durationLabel = document.querySelector('#duration-selected-label');

  durationTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = !durationSelectEl.classList.contains('is-open');
    durationSelectEl.classList.toggle('is-open', willOpen);
    durationTrigger.setAttribute('aria-expanded', String(willOpen));
  });

  durationSelectEl.querySelectorAll('.custom-select-option').forEach((opt) => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedDuration = Number(opt.dataset.value);
      durationLabel.textContent = opt.textContent;
      durationSelectEl.querySelectorAll('.custom-select-option').forEach((item) => {
        const active = item === opt;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-selected', String(active));
      });
      durationSelectEl.classList.remove('is-open');
      durationTrigger.setAttribute('aria-expanded', 'false');
      updateCostSummary();
    });
  });

  document.addEventListener('click', () => {
    durationSelectEl.classList.remove('is-open');
    durationTrigger.setAttribute('aria-expanded', 'false');
  });

  function updateCostSummary() {
    const total = activeKos.price * selectedDuration;
    document.querySelector('#cost-formula-text').textContent = `${formatPrice(activeKos.price)} × ${selectedDuration} bulan`;
    document.querySelector('#cost-subtotal-text').textContent = formatPrice(total);
    document.querySelector('#cost-total-text').textContent = formatPrice(total);
  }

  const startDateInput = document.querySelector('#detail-start-date');
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  startDateInput.value = tomorrow;
  startDateInput.min = tomorrow;

  const authArea = document.querySelector('#detail-auth-area');
  const loginDialog = document.querySelector('#detail-login-dialog');
  const authForm = document.querySelector('#detail-auth-form');
  const authModeInput = document.querySelector('#detail-auth-mode');
  const regNameField = document.querySelector('#detail-register-name-field');
  const regNameInput = document.querySelector('#detail-register-name');
  const authEmailInput = document.querySelector('#detail-auth-email');
  const authPasswordInput = document.querySelector('#detail-auth-password');
  const authSubmitBtn = document.querySelector('#detail-auth-submit');
  const authSwitchEl = document.querySelector('#detail-auth-switch');
  const loginTitleEl = document.querySelector('#detail-login-title');
  const loginSubtitleEl = document.querySelector('#detail-login-subtitle');

  function renderAuthState() {
    if (currentUser) {
      authArea.innerHTML = `
        <div class="user-pill">
          <span>${currentUser.name}</span>
          <button class="user-logout-btn" type="button" id="detail-logout-btn">Keluar</button>
        </div>
      `;
      document.querySelector('#detail-logout-btn').addEventListener('click', () => {
        currentUser = null;
        try { localStorage.removeItem(USER_KEY); } catch (_) {}
        renderAuthState();
      });
    } else {
      authArea.innerHTML = `<button class="nav-auth-button nav-auth-owner" type="button" id="detail-open-login">Masuk / Daftar</button>`;
      document.querySelector('#detail-open-login').addEventListener('click', () => openAuthModal('login'));
    }
  }

  function openAuthModal(mode = 'login', customSubtitle = '') {
    authModeInput.value = mode;
    const isReg = mode === 'register';
    regNameField.hidden = !isReg;
    regNameInput.required = isReg;
    loginTitleEl.textContent = isReg ? 'Daftar Akun Pencari Kos' : 'Masuk ke Akunmu';
    loginSubtitleEl.textContent = customSubtitle || (isReg
      ? 'Isi nama lengkap, email, dan kata sandi untuk mulai menyewa kos.'
      : 'Masukkan email dan kata sandi untuk melanjutkan pengajuan sewa atau mengirim chat.');
    authSubmitBtn.textContent = isReg ? 'Daftar Sekarang' : 'Masuk Sekarang';
    authSwitchEl.innerHTML = isReg
      ? 'Sudah punya akun? <button class="login-inline-link" type="button" id="detail-auth-toggle-btn">Masuk sekarang</button>'
      : 'Belum punya akun? <button class="login-inline-link" type="button" id="detail-auth-toggle-btn">Daftar sekarang</button>';

    if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
    else loginDialog.setAttribute('open', '');
  }

  function closeAuthModal() {
    if (typeof loginDialog.close === 'function') loginDialog.close();
    else loginDialog.removeAttribute('open');
  }

  authSwitchEl.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'detail-auth-toggle-btn') {
      const next = authModeInput.value === 'login' ? 'register' : 'login';
      openAuthModal(next);
    }
  });

  document.querySelector('#detail-login-dialog .login-dialog-close').addEventListener('click', () => {
    pendingAction = null;
    closeAuthModal();
  });

  document.querySelector('#detail-toggle-password').addEventListener('click', (e) => {
    const isHidden = authPasswordInput.type === 'password';
    authPasswordInput.type = isHidden ? 'text' : 'password';
    e.target.textContent = isHidden ? 'Sembunyi' : 'Lihat';
  });

  function goToOwnerChat() {
    window.location.href = `dashboard.html?tab=chat&kos=${encodeURIComponent(activeKos.id)}`;
  }

  document.querySelectorAll('.js-chat-owner-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentUser) {
        pendingAction = { type: 'chat' };
        openAuthModal('login', `Masuk dulu untuk mengirim pesan ke ${activeKos.owner} (${activeKos.name}).`);
        return;
      }
      goToOwnerChat();
    });
  });

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const mode = authModeInput.value;
    const email = authEmailInput.value.trim();
    const name = mode === 'register'
      ? regNameInput.value.trim()
      : email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    currentUser = { name: name || 'Pencari Kos', email, role: 'Pencari Kos' };
    try { localStorage.setItem(USER_KEY, JSON.stringify(currentUser)); } catch (_) {}
    renderAuthState();
    closeAuthModal();

    if (pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      if (action.type === 'booking') {
        completeBooking(action.payload);
      } else if (action.type === 'chat') {
        goToOwnerChat();
      }
    }
  });

  function completeBooking(payload) {
    const idNum = 101 + bookings.length;
    bookings.unshift({
      id: `BK-${idNum}`,
      invoiceId: `INV-2026-${idNum}`,
      kosId: activeKos.id,
      kosName: activeKos.name,
      location: activeKos.location,
      owner: activeKos.owner,
      startDate: payload.startDate,
      months: payload.months,
      total: payload.total,
      status: 'Menunggu Pembayaran',
      paid: false
    });
    saveBookings();
    window.location.href = 'dashboard.html?tab=bookings';
  }

  document.querySelector('#detail-booking-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      startDate: startDateInput.value,
      months: selectedDuration,
      total: activeKos.price * selectedDuration
    };

    if (!currentUser) {
      pendingAction = { type: 'booking', payload };
      openAuthModal('login', `Masuk dengan email dan kata sandi untuk menyelesaikan pengajuan sewa ${activeKos.name}.`);
      return;
    }

    completeBooking(payload);
  });

  loadState();
  renderAuthState();
  updateBadges();
  renderKosPage();
})();