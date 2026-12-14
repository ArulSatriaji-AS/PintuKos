(() => {
  'use strict';

  const ADMIN_CONFIG = { email: 'admin@pintukos.id', password: 'Admin123!', name: 'Admin PintuKos' };
  const FAVORITES_KEY = 'pintukos_favorites';
  const USER_KEY = 'pintukos_user';
  const USERS_KEY = 'pintukos_users';
  const BOOKINGS_KEY = 'pintukos_bookings';
  const CHATS_KEY = 'pintukos_chats';
  const CHATS_USER_KEY = 'pintukos_chats_user';
  const SIDEBAR_COLLAPSED_KEY = 'pintukos_sidebar_collapsed';
  const KOS_KEY = 'pintukos_kos_list';

  function saveUserAndAccount(user) {
    const accounts = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const normalizedEmail = String(user.email || '').trim().toLowerCase();
    const index = accounts.findIndex((item) => String(item.email || '').toLowerCase() === normalizedEmail);
    const existingAccount = index >= 0 ? accounts[index] : null;
    user.photo = Object.prototype.hasOwnProperty.call(user, 'photo')
      ? user.photo || ''
      : existingAccount?.photo || '';
    const account = {
      name: user.name,
      email: normalizedEmail,
      role: user.role,
      provider: user.provider || 'local',
      photo: user.photo
    };
    if (index >= 0) accounts[index] = { ...accounts[index], ...account };
    else accounts.push(account);
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  let KOS_DATA = [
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

  function mergeLocalProperties(properties) {
    let localProperties = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KOS_KEY) || '[]');
      if (Array.isArray(saved)) localProperties = saved.filter((property) => property && property.id);
    } catch (error) {
      console.warn('Daftar kos lokal tidak dapat dibaca.', error);
    }
    const merged = new Map((properties || []).map((property) => [property.id, property]));
    localProperties.forEach((property) => {
      const media = Array.isArray(property.media)
        ? property.media.filter((item) => item && ['image', 'video'].includes(item.type) && typeof item.src === 'string')
        : [];
      merged.set(property.id, {
        ...property,
        location: property.location || property.address || '',
        city: property.city || property.location || property.address || '',
        type: property.type || 'Campur',
        price: Number(property.price) || 0,
        roomsLeft: Number(property.roomsLeft) || 0,
        image: property.image || media.find((item) => item.type === 'image')?.src || 'assets/PintuuKos_2.png',
        media,
        room: property.room || 'Informasi kamar belum ditambahkan.',
        specs: Array.isArray(property.specs) ? property.specs : [],
        amenities: Array.isArray(property.amenities) ? property.amenities : [],
        rules: Array.isArray(property.rules) ? property.rules : [],
        rating: property.rating || '-',
        owner: property.owner || 'Pemilik Kos'
      });
    });
    return [...merged.values()];
  }

  let favorites = new Set();
  let currentUser = null;
  let bookings = [];
  let chats = {};
  let selectedDuration = 1;
  let pendingAction = null;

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

  function normalizeBookingDates(booking) {
    const tanggalMasuk = booking.tanggal_masuk || booking.startDate || '';
    return {
      ...booking,
      startDate: booking.startDate || tanggalMasuk,
      tanggal_masuk: tanggalMasuk,
      tanggal_keluar: booking.tanggal_keluar || addMonthsToDate(tanggalMasuk, Number(booking.months) || 1)
    };
  }

  function sanitizeChats(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.entries(value).reduce((stored, [kosId, messages]) => {
      const kos = KOS_DATA.find((item) => item.id === kosId);
      if (!kos || !Array.isArray(messages)) return stored;
      const filtered = messages.filter((message) => !(
        message.sender === 'owner' &&
        message.text === `Halo! Saya ${kos.owner}. Kamar di ${kos.name} masih tersedia ${kos.roomsLeft} unit. Silakan tanyakan jika butuh info tambahan.`
      ));
      if (filtered.length > 0 || messages.length === 0) stored[kosId] = filtered;
      return stored;
    }, {});
  }

  function loadState() {
    try {
      const savedFav = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (Array.isArray(savedFav)) favorites = new Set(savedFav);

      const savedUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (savedUser && savedUser.email) currentUser = savedUser;

      const savedBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
      if (Array.isArray(savedBookings)) bookings = savedBookings.map(normalizeBookingDates);

      const savedChats = JSON.parse(localStorage.getItem(CHATS_KEY) || 'null');
      chats = currentUser && localStorage.getItem(CHATS_USER_KEY) === currentUser.email
        ? sanitizeChats(savedChats)
        : {};
    } catch (_) {}
  }

  async function syncFromTurso() {
    try {
      const query = currentUser?.email ? `?email=${encodeURIComponent(currentUser.email)}` : '';
      const res = await fetch(`/api/data${query}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok) return;

      if (Array.isArray(data.kosList) && data.kosList.length > 0) {
        KOS_DATA = mergeLocalProperties(data.kosList);
        activeKos = KOS_DATA.find((k) => k.id === requestedKosId) || KOS_DATA[0];
        renderKosPage();
      }
      if (currentUser?.email) {
        favorites = new Set(data.favorites || []);
        bookings = Array.isArray(data.bookings) ? data.bookings.map(normalizeBookingDates) : [];
        const savedEmptyThreads = Object.fromEntries(Object.entries(chats)
          .filter(([, messages]) => Array.isArray(messages) && messages.length === 0));
        chats = Object.assign(sanitizeChats(data.chats), savedEmptyThreads);
        updateBadges();
        updateWishlistButton();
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
  KOS_DATA = mergeLocalProperties(KOS_DATA);
  let activeKos = KOS_DATA.find((k) => k.id === requestedKosId) || KOS_DATA[0];

  const sidebarToggleBtn = document.querySelector('#sidebar-toggle-btn');
  const sidebarBrandBtn = document.querySelector('#sidebar-brand-btn');

  function setSidebarCollapsed(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    try { localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed)); } catch (_) {}
    sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed));
    sidebarBrandBtn.title = collapsed ? 'Buka Sidebar' : 'PintuKos';
    sidebarBrandBtn.setAttribute('aria-label', collapsed ? 'Buka Sidebar' : 'PintuKos');
  }

  try {
    setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true');
  } catch (_) {
    setSidebarCollapsed(false);
  }

  sidebarToggleBtn.addEventListener('click', () => {
    setSidebarCollapsed(!document.body.classList.contains('sidebar-collapsed'));
  });
  sidebarBrandBtn.addEventListener('click', (event) => {
    if (document.body.classList.contains('sidebar-collapsed')) {
      event.preventDefault();
      setSidebarCollapsed(false);
    }
  });

  function updateBadges() {
    const counts = {
      wishlist: currentUser ? favorites.size : 0,
      bookings: bookings.length,
      chat: Object.keys(chats).length
    };
    document.querySelectorAll('[data-nav-count]').forEach((badge) => {
      badge.textContent = String(counts[badge.dataset.navCount]);
    });
  }

  function renderKosPage() {
    document.title = `${activeKos.name} — PintuKos`;
    const mainImage = document.querySelector('#detail-image');
    const mainVideo = document.querySelector('#detail-main-video');
    mainImage.src = activeKos.image || 'assets/PintuuKos_2.png';
    mainImage.alt = `Foto kamar ${activeKos.name}`;
    mainImage.hidden = false;
    mainVideo.pause();
    mainVideo.removeAttribute('src');
    mainVideo.hidden = true;
    renderMediaGallery();
    document.querySelector('#detail-type-badge').textContent = activeKos.type;
    document.querySelector('#detail-rooms-badge').textContent = `Kos ${activeKos.type} • Sisa ${activeKos.roomsLeft} kamar`;
    document.querySelector('#detail-name').textContent = activeKos.name;
    document.querySelector('#detail-location').textContent = activeKos.location;
    const mapLink = document.querySelector('#detail-map-link');
    let mapsUrl = '';
    if (Number.isFinite(activeKos.lat) && Number.isFinite(activeKos.lng)) {
      mapsUrl = `https://www.google.com/maps?q=${activeKos.lat},${activeKos.lng}`;
    } else if (activeKos.mapsUrl) {
      mapsUrl = activeKos.mapsUrl;
    }
    try {
      const parsedMapUrl = new URL(mapsUrl);
      if (parsedMapUrl.protocol === 'https:' && parsedMapUrl.hostname === 'www.google.com') {
        mapLink.href = parsedMapUrl.href;
        mapLink.hidden = false;
      } else {
        mapLink.hidden = true;
      }
    } catch (_) {
      mapLink.hidden = true;
    }
    document.querySelector('#detail-rating').textContent = activeKos.rating;
    document.querySelector('#detail-description').textContent = activeKos.room;

    const specsGrid = document.querySelector('#detail-specs-grid');
    specsGrid.replaceChildren(...(Array.isArray(activeKos.specs) ? activeKos.specs : []).map((spec) => {
      const div = document.createElement('div');
      div.className = 'spec-item';
      div.innerHTML = `<span>${spec.label}</span><strong>${spec.value}</strong>`;
      return div;
    }));

    const amenitiesList = document.querySelector('#detail-amenities');
    amenitiesList.replaceChildren(...(Array.isArray(activeKos.amenities) ? activeKos.amenities : []).map((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      return li;
    }));

    const rulesList = document.querySelector('#detail-rules');
    rulesList.replaceChildren(...(Array.isArray(activeKos.rules) ? activeKos.rules : []).map((rule) => {
      const li = document.createElement('li');
      li.textContent = rule;
      return li;
    }));

    document.querySelector('#sidebar-monthly-price').textContent = formatPrice(activeKos.price);
    document.querySelector('#sidebar-room-pill').textContent = `Sisa ${activeKos.roomsLeft} kamar`;

    updateWishlistButton();
    updateCostSummary();
  }

  function renderMediaGallery() {
    const gallery = document.querySelector('#detail-media-gallery');
    const media = Array.isArray(activeKos.media) && activeKos.media.length
      ? activeKos.media.filter((item) => item && ['image', 'video'].includes(item.type) && typeof item.src === 'string')
      : (activeKos.image ? [{ type: 'image', src: activeKos.image }] : []);
    const hasVideo = media.some((item) => item.type === 'video');
    if (media.length <= 1 && !hasVideo) {
      gallery.replaceChildren();
      gallery.hidden = true;
      return;
    }
    const matchingCoverIndex = media.findIndex((item) => item.type === 'image' && item.src === activeKos.image);
    const initialIndex = matchingCoverIndex >= 0 ? matchingCoverIndex : 0;
    gallery.hidden = false;
    gallery.replaceChildren(...media.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'detail-media-thumb';
      button.setAttribute('aria-label', item.type === 'video' ? `Putar video ${index + 1}` : `Tampilkan foto ${index + 1}`);
      if (index === initialIndex) {
        button.classList.add('is-active');
        button.setAttribute('aria-pressed', 'true');
      } else {
        button.setAttribute('aria-pressed', 'false');
      }
      if (item.type === 'video') {
        const video = document.createElement('video');
        video.src = item.src;
        video.muted = true;
        video.preload = 'metadata';
        video.playsInline = true;
        button.append(video);
        const playIcon = document.createElement('span');
        playIcon.setAttribute('aria-hidden', 'true');
        playIcon.textContent = '▶';
        button.append(playIcon);
      } else {
        const image = document.createElement('img');
        image.src = item.src;
        image.alt = `Foto kos ${index + 1}`;
        image.loading = 'lazy';
        button.append(image);
      }
      button.addEventListener('click', () => {
        const mainImage = document.querySelector('#detail-image');
        const mainVideo = document.querySelector('#detail-main-video');
        if (item.type === 'video') {
          mainImage.hidden = true;
          mainVideo.src = item.src;
          mainVideo.hidden = false;
          mainVideo.load();
        } else {
          mainVideo.pause();
          mainVideo.removeAttribute('src');
          mainVideo.hidden = true;
          mainImage.src = item.src;
          mainImage.hidden = false;
        }
        gallery.querySelectorAll('.detail-media-thumb').forEach((thumb) => {
          const selected = thumb === button;
          thumb.classList.toggle('is-active', selected);
          thumb.setAttribute('aria-pressed', String(selected));
        });
      });
      return button;
    }));
    if (media[initialIndex]?.type === 'video') {
      const mainImage = document.querySelector('#detail-image');
      const mainVideo = document.querySelector('#detail-main-video');
      mainImage.hidden = true;
      mainVideo.src = media[initialIndex].src;
      mainVideo.hidden = false;
      mainVideo.load();
    }
  }

  const favBtn = document.querySelector('#detail-fav-btn');
  function updateWishlistButton() {
    const isFav = Boolean(currentUser && favorites.has(activeKos.id));
    favBtn.setAttribute('aria-pressed', String(isFav));
    document.querySelector('#detail-fav-icon').textContent = isFav ? '♥' : '♡';
    document.querySelector('#detail-fav-label').textContent = isFav ? 'Tersimpan' : 'Simpan Kos';
  }

  function toggleActiveKosFavorite() {
    if (!currentUser) {
      pendingAction = { type: 'favorite', saved: true };
      openAuthModal('login', 'Pencari Kos');
      return;
    }
    setActiveKosFavorite(!favorites.has(activeKos.id));
  }

  function setActiveKosFavorite(willSave) {
    if (willSave) favorites.add(activeKos.id);
    else favorites.delete(activeKos.id);
    saveFavorites();
    updateBadges();
    updateWishlistButton();

    if (currentUser?.email) {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle-wishlist',
          email: currentUser.email,
          kosId: activeKos.id,
          saved: willSave
        })
      }).catch(() => {});
    }
  }

  favBtn.addEventListener('click', toggleActiveKosFavorite);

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
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`;
  startDateInput.value = tomorrow;
  startDateInput.min = tomorrow;

  // MODAL LOGIN / DAFTAR (IDENTIK DENGAN LANDING PAGE)
  const headerAuthArea = document.querySelector('#detail-header-auth-area');
  const sidebarAuthArea = document.querySelector('#sidebar-auth-area');
  const loginDialog = document.querySelector('#detail-login-dialog');
  const authForm = document.querySelector('#detail-auth-form');
  const authModeInput = document.querySelector('#detail-auth-mode');
  const authRoleInput = document.querySelector('#detail-auth-role');
  const regNameField = document.querySelector('#detail-register-name-field');
  const regNameInput = document.querySelector('#detail-register-name');
  const authEmailInput = document.querySelector('#detail-auth-email');
  const authPasswordInput = document.querySelector('#detail-auth-password');
  const authSubmitBtn = document.querySelector('#detail-auth-submit');
  const authSwitchEl = document.querySelector('#detail-auth-switch');
  const loginEyebrowEl = document.querySelector('#detail-login-eyebrow');
  const loginTitleEl = document.querySelector('#detail-login-title');
  const loginSubtitleEl = document.querySelector('#detail-login-subtitle');
  const forgotBtn = document.querySelector('#detail-forgot-btn');
  const feedbackEl = document.querySelector('#detail-auth-feedback');

  function showAuthFeedback(msg, isInfo = false) {
    feedbackEl.textContent = msg;
    feedbackEl.classList.toggle('is-info', isInfo);
    feedbackEl.hidden = false;
  }

  function clearAuthFeedback() {
    feedbackEl.hidden = true;
    feedbackEl.textContent = '';
  }

  function updateModalUI() {
    const mode = authModeInput.value;
    const role = authRoleInput.value;
    const isReg = mode === 'register';
    const isOwner = role === 'Pemilik Kos';

    document.querySelectorAll('#detail-login-dialog .role-switch-btn').forEach((btn) => {
      const active = btn.dataset.role === role;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    regNameField.hidden = !isReg;
    regNameInput.required = isReg;
    forgotBtn.hidden = isReg;

    loginEyebrowEl.textContent = isOwner ? 'PORTAL PEMILIK KOS' : 'PORTAL PENCARI KOS';
    loginTitleEl.textContent = isReg
      ? `Daftar sebagai ${role}`
      : `Masuk sebagai ${role}`;

    if (isOwner) {
      loginSubtitleEl.textContent = isReg
        ? 'Daftarkan properti kosmu, atur ketersediaan kamar, dan terima pengajuan sewa.'
        : 'Kelola kamar, perbarui harga, dan balas pesan calon penghuni.';
    } else {
      loginSubtitleEl.textContent = isReg
        ? 'Buat akun pencari kos untuk menyimpan kos favorit, chat pemilik, dan ajukan sewa.'
        : 'Simpan kos favorit, bandingkan harga, dan hubungi pemilik dengan lebih cepat.';
    }

    authSubmitBtn.textContent = isReg
      ? `Daftar sebagai ${role}`
      : `Masuk sebagai ${role}`;

    const roleLower = isOwner ? 'pemilik kos' : 'pencari kos';
    authSwitchEl.innerHTML = isReg
      ? `Sudah punya akun ${roleLower}? <button class="login-inline-link" type="button" id="detail-auth-toggle-btn">Masuk sekarang</button>`
      : `Belum punya akun ${roleLower}? <button class="login-inline-link" type="button" id="detail-auth-toggle-btn">Daftar sekarang</button>`;
  }

  function renderAuthState() {
    if (currentUser) {
      document.body.classList.add('is-logged-in');
      const initial = (currentUser.name || 'U').trim().charAt(0).toUpperCase();
      headerAuthArea.innerHTML = `<button class="header-avatar-btn" type="button" id="detail-account-btn" aria-label="Buka Akun">${initial}</button>`;
      headerAuthArea.querySelector('#detail-account-btn').addEventListener('click', () => {
        window.location.href = 'dashboard.html?tab=account';
      });
      sidebarAuthArea.innerHTML = `
        <button class="sidebar-auth-btn" type="button" id="detail-sidebar-account-btn" title="${currentUser.name}">
          <span class="sidebar-user-avatar" aria-hidden="true">${initial}</span>
          <span class="sidebar-label">${currentUser.name}</span>
        </button>
      `;
      sidebarAuthArea.querySelector('#detail-sidebar-account-btn').addEventListener('click', () => {
        window.location.href = 'dashboard.html?tab=account';
      });
    } else {
      document.body.classList.remove('is-logged-in');
      headerAuthArea.innerHTML = `<button class="dash-login-btn" type="button" id="detail-open-login" data-guest-only>Masuk</button>`;
      headerAuthArea.querySelector('#detail-open-login').addEventListener('click', () => openAuthModal('login', 'Pencari Kos'));
      sidebarAuthArea.innerHTML = `
        <button class="sidebar-auth-btn" type="button" id="sidebar-open-login" title="Masuk / Daftar">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="sidebar-label">Masuk / Daftar</span>
        </button>
      `;
      sidebarAuthArea.querySelector('#sidebar-open-login').addEventListener('click', () => openAuthModal('login', 'Pencari Kos'));
    }
  }

  function openAuthModal(mode = 'login', role = 'Pencari Kos') {
    clearAuthFeedback();
    authModeInput.value = mode;
    authRoleInput.value = role;
    updateModalUI();

    if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
    else loginDialog.setAttribute('open', '');
  }

  function closeAuthModal() {
    if (typeof loginDialog.close === 'function') loginDialog.close();
    else loginDialog.removeAttribute('open');
  }

  function goToOwnerChat() {
    if (!currentUser) return;
    if (!Array.isArray(chats[activeKos.id])) chats[activeKos.id] = [];
    const now = new Date();
    chats[activeKos.id].push({
      id: `kos-card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sender: 'user',
      type: 'kos_card',
      text: `Menanyakan kos: ${activeKos.name}`,
      time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.'),
      senderName: currentUser.name || 'Calon penghuni',
      senderEmail: currentUser.email || '',
      kos: {
        id: activeKos.id,
        image: activeKos.image,
        name: activeKos.name,
        type: activeKos.type,
        location: activeKos.location,
        price: activeKos.price
      }
    });
    try {
      localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
      if (currentUser.email) localStorage.setItem(CHATS_USER_KEY, currentUser.email);
    } catch (_) {}
    window.location.href = `dashboard.html?tab=chat&kos=${encodeURIComponent(activeKos.id)}`;
  }

  async function completeBooking(payload) {
    if (!currentUser) {
      pendingAction = { type: 'booking', payload };
      openAuthModal('login', 'Pencari Kos');
      return;
    }
    const idNum = 101 + bookings.length;
    const newBooking = {
      id: `BK-${idNum}`,
      invoiceId: `INV-2026-${idNum}`,
      kosId: activeKos.id,
      kosName: activeKos.name,
      location: activeKos.location,
      owner: activeKos.owner,
      tenantName: currentUser?.name || 'Calon penghuni',
      tenantEmail: currentUser?.email || '',
      startDate: payload.startDate,
      tanggal_masuk: payload.startDate,
      tanggal_keluar: addMonthsToDate(payload.startDate, payload.months),
      months: payload.months,
      total: payload.total,
      status: 'Menunggu Pembayaran',
      paid: false
    };

    bookings.unshift(newBooking);
    saveBookings();

    if (currentUser?.email) {
      try {
        await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create-booking',
            email: currentUser.email,
            userName: currentUser.name,
            booking: newBooking
          })
        });
      } catch (_) {}
    }

    window.location.href = 'dashboard.html?tab=bookings';
  }

  async function finalizeLogin(userObj) {
    currentUser = userObj;
    try { saveUserAndAccount(currentUser); } catch (_) {}
    try {
      chats = localStorage.getItem(CHATS_USER_KEY) === currentUser.email
        ? sanitizeChats(JSON.parse(localStorage.getItem(CHATS_KEY) || 'null'))
        : {};
    } catch (_) {
      chats = {};
    }
    renderAuthState();
    updateBadges();
    closeAuthModal();

    if (pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      if (action.type === 'booking') {
        await completeBooking(action.payload);
      } else if (action.type === 'chat') {
        goToOwnerChat();
      } else if (action.type === 'favorite') {
        setActiveKosFavorite(action.saved);
      }
    } else {
      window.location.href = 'dashboard.html';
    }
  }

  document.querySelector('#detail-ask-owner-btn').addEventListener('click', () => {
    if (!currentUser) {
      pendingAction = { type: 'chat' };
      openAuthModal('login', 'Pencari Kos');
      return;
    }
    goToOwnerChat();
  });

  document.querySelector('#detail-booking-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      startDate: startDateInput.value,
      months: selectedDuration,
      total: activeKos.price * selectedDuration
    };

    await completeBooking(payload);
  });

  document.querySelectorAll('#detail-login-dialog .role-switch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearAuthFeedback();
      authRoleInput.value = btn.dataset.role;
      updateModalUI();
    });
  });

  forgotBtn.addEventListener('click', () => {
    const emailVal = authEmailInput.value.trim();
    if (!emailVal) {
      showAuthFeedback('Masukkan alamat email terlebih dahulu untuk menerima tautan reset sandi.', true);
      authEmailInput.focus();
      return;
    }
    showAuthFeedback(`Tautan pemulihan kata sandi telah dikirim ke ${emailVal}.`, true);
  });

  const detailGoogleBtn = document.querySelector('#detail-google-login-btn');
  detailGoogleBtn.addEventListener('click', () => {
    clearAuthFeedback();
    const role = authRoleInput.value;
    const user = { name: 'Satriaji', email: 'satriaji.google@gmail.com', role, provider: 'local' };
    try {
      saveUserAndAccount(user);
    } catch (_) {
      showAuthFeedback('Sesi tidak bisa disimpan. Coba aktifkan penyimpanan browser lalu ulangi.');
      return;
    }
    if (role === 'Pemilik Kos') {
      window.location.href = 'owner.html';
      return;
    }
    finalizeLogin(user);
  });

  authSwitchEl.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'detail-auth-toggle-btn') {
      clearAuthFeedback();
      authModeInput.value = authModeInput.value === 'login' ? 'register' : 'login';
      updateModalUI();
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

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuthFeedback();

    const mode = authModeInput.value;
    const role = authRoleInput.value;
    const email = authEmailInput.value.trim();
    const password = authPasswordInput.value;
    const fallbackName = mode === 'register'
      ? regNameInput.value.trim()
      : email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    const isAdminLogin = mode === 'login'
      && ADMIN_CONFIG.password.length > 0
      && email.toLowerCase() === ADMIN_CONFIG.email
      && password === ADMIN_CONFIG.password;
    const user = isAdminLogin
      ? { name: ADMIN_CONFIG.name, email: ADMIN_CONFIG.email, role: 'Admin', provider: 'local' }
      : { name: fallbackName || (role === 'Pemilik Kos' ? 'Pemilik Kos' : 'Pencari Kos'), email, role, provider: 'local' };

    try {
      saveUserAndAccount(user);
    } catch (_) {
      showAuthFeedback('Sesi tidak bisa disimpan. Coba aktifkan penyimpanan browser lalu ulangi.');
      return;
    }
    if (isAdminLogin) {
      window.location.href = 'admin.html';
    } else if (role === 'Pemilik Kos') {
      window.location.href = 'owner.html';
    } else {
      await finalizeLogin(user);
    }
  });

  loadState();
  renderAuthState();
  updateBadges();
  renderKosPage();
  syncFromTurso();
})();