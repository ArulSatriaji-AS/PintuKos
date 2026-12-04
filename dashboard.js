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
      room: 'Kamar terang dengan furnitur kayu, area belajar, dan lingkungan tenang.',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Meja belajar', 'Lemari']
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
      room: 'Kamar minimalis dekat kampus dengan dapur bersama dan parkir motor.',
      amenities: ['Wi-Fi', 'Dapur bersama', 'Area santai', 'Parkir motor']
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
      room: 'Kamar luas dengan meja kerja, kamar mandi dalam, dan pencahayaan alami.',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Meja kerja', 'Jendela besar']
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
      room: 'Kamar rapi dekat area kampus dengan akses dapur bersama dan parkir aman.',
      amenities: ['Wi-Fi', 'Dapur bersama', 'Lemari', 'Parkir motor']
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
      room: 'Kamar ringkas dengan meja belajar dan area bersama yang tenang.',
      amenities: ['Wi-Fi', 'Meja belajar', 'Area bersama', 'Parkir motor']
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
      room: 'Kamar bersih dengan kamar mandi dalam dan akses mudah ke jalan utama.',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Lemari', 'Parkir motor']
    }
  ];

  let favorites = new Set();
  let currentUser = null;
  let bookings = [];
  let chats = {};
  let activeChatKosId = 'kost-sora';
  let pendingChatKosId = null;

  const filterState = {
    query: '',
    city: 'all',
    type: 'all',
    price: 'all',
    sort: 'recommended',
    facilities: new Set()
  };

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
      } else {
        chats = {
          'kost-sora': [
            { sender: 'owner', text: 'Halo! Kamar di Kost Sora masih tersedia 2 unit. Ada yang ingin ditanyakan?', time: '09:15' }
          ],
          'ruang-rindu': [
            { sender: 'owner', text: 'Selamat datang di Ruang Rindu Sewon. Silakan kabari jika ingin survei kamar.', time: 'Kemarin' }
          ]
        };
      }
    } catch (_) {}
  }

  function saveFavorites() {
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites])); } catch (_) {}
  }

  function saveBookings() {
    try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings)); } catch (_) {}
  }

  function saveChats() {
    try { localStorage.setItem(CHATS_KEY, JSON.stringify(chats)); } catch (_) {}
  }

  function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  }

  function formatShortPrice(price) {
    const jt = price / 1000000;
    return `Rp${jt % 1 === 0 ? jt.toFixed(0) : jt.toString().replace('.', ',')} jt`;
  }

  /* Navigation & Tabs */
  const menuToggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#dashboard-nav');

  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    navigation.classList.toggle('is-open', !expanded);
  });

  function switchTab(tabName) {
    document.querySelectorAll('[data-tab-target]').forEach((btn) => {
      if (btn.classList.contains('dash-tab') || btn.classList.contains('dash-nav-link')) {
        const isActive = btn.dataset.tabTarget === tabName;
        btn.classList.toggle('is-active', isActive);
        if (btn.hasAttribute('aria-selected')) {
          btn.setAttribute('aria-selected', String(isActive));
        }
      }
    });

    document.querySelectorAll('.dash-panel').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${tabName}`;
    });

    menuToggle.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');

    if (tabName === 'wishlist') renderWishlist();
    if (tabName === 'bookings') renderBookings();
    if (tabName === 'chat') renderChat();
  }

  document.querySelectorAll('[data-tab-target]').forEach((trigger) => {
    trigger.addEventListener('click', () => switchTab(trigger.dataset.tabTarget));
  });

  /* Auth UI & Modal */
  const authArea = document.querySelector('#dash-auth-area');
  const greetingEl = document.querySelector('#dash-greeting');
  const subgreetingEl = document.querySelector('#dash-subgreeting');
  const bookingsGuestNotice = document.querySelector('#bookings-guest-notice');
  const loginDialog = document.querySelector('#dash-login-dialog');
  const authForm = document.querySelector('#dash-auth-form');
  const authModeInput = document.querySelector('#dash-auth-mode');
  const regNameField = document.querySelector('#dash-register-name-field');
  const regNameInput = document.querySelector('#dash-register-name');
  const authEmailInput = document.querySelector('#dash-auth-email');
  const authPasswordInput = document.querySelector('#dash-auth-password');
  const authSubmitBtn = document.querySelector('#dash-auth-submit');
  const authSwitchEl = document.querySelector('#dash-auth-switch');
  const loginTitleEl = document.querySelector('#dash-login-title');
  const loginSubtitleEl = document.querySelector('#dash-login-subtitle');

  function renderAuthState() {
    if (currentUser) {
      greetingEl.textContent = `Halo, ${currentUser.name}`;
      subgreetingEl.textContent = `Akun aktif: ${currentUser.email}. Kelola wishlist, pengajuan sewa, dan chat pemilik kos.`;
      bookingsGuestNotice.hidden = true;
      authArea.innerHTML = `
        <div class="user-pill">
          <span>${currentUser.name}</span>
          <button class="user-logout-btn" type="button" id="dash-logout-btn">Keluar</button>
        </div>
      `;
      document.querySelector('#dash-logout-btn').addEventListener('click', () => {
        currentUser = null;
        try { localStorage.removeItem(USER_KEY); } catch (_) {}
        renderAuthState();
      });
    } else {
      greetingEl.textContent = 'Temukan Kos Pilihanmu';
      subgreetingEl.textContent = 'Jelajahi daftar kos secara bebas. Login hanya saat mengajukan sewa atau chat pemilik.';
      bookingsGuestNotice.hidden = false;
      authArea.innerHTML = `<button class="nav-auth-button nav-auth-owner" type="button" id="dash-open-login">Masuk / Daftar</button>`;
      document.querySelector('#dash-open-login').addEventListener('click', () => openAuthModal('login'));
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
      ? 'Sudah punya akun? <button class="login-inline-link" type="button" id="dash-auth-toggle-btn">Masuk sekarang</button>'
      : 'Belum punya akun? <button class="login-inline-link" type="button" id="dash-auth-toggle-btn">Daftar sekarang</button>';

    if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
    else loginDialog.setAttribute('open', '');
  }

  function closeAuthModal() {
    if (typeof loginDialog.close === 'function') loginDialog.close();
    else loginDialog.removeAttribute('open');
  }

  authSwitchEl.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'dash-auth-toggle-btn') {
      const next = authModeInput.value === 'login' ? 'register' : 'login';
      openAuthModal(next);
    }
  });

  document.querySelector('#dash-login-dialog .login-dialog-close').addEventListener('click', () => {
    pendingChatKosId = null;
    closeAuthModal();
  });

  document.querySelector('#dash-toggle-password').addEventListener('click', (e) => {
    const isHidden = authPasswordInput.type === 'password';
    authPasswordInput.type = isHidden ? 'text' : 'password';
    e.target.textContent = isHidden ? 'Sembunyi' : 'Lihat';
  });

  document.querySelector('#bookings-login-btn').addEventListener('click', () => openAuthModal('login'));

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

    if (pendingChatKosId) {
      startChatWithKos(pendingChatKosId);
      pendingChatKosId = null;
    }
  });

  /* Kartu Kos (Langsung menuju detail.html tanpa tombol Detail & Chat di kartu) */
  function goToKosDetail(kosId) {
    window.location.href = `detail.html?kos=${encodeURIComponent(kosId)}`;
  }

  function createKosCard(kos) {
    const isFav = favorites.has(kos.id);
    const article = document.createElement('article');
    article.className = 'listing-card listing-card-clickable';
    article.tabIndex = 0;
    article.setAttribute('role', 'link');
    article.setAttribute('aria-label', `Lihat detail ${kos.name} di ${kos.location}`);

    article.innerHTML = `
      <div class="listing-photo">
        <img src="${kos.image}" alt="Kamar ${kos.name}" loading="lazy">
        <span class="photo-tag">${kos.type}</span>
        <button class="favorite-button" type="button" aria-pressed="${isFav}" aria-label="Simpan ${kos.name} ke wishlist">
          <span aria-hidden="true">${isFav ? '♥' : '♡'}</span>
        </button>
      </div>
      <div class="listing-info">
        <div class="listing-title-row">
          <div>
            <h3>${kos.name}</h3>
            <p class="listing-location">${kos.location}</p>
          </div>
          <span class="rating"><span aria-hidden="true">★</span> ${kos.rating}</span>
        </div>
        <div class="card-meta-row">
          <span>Pemilik: ${kos.owner}</span>
          <span class="room-badge">Sisa ${kos.roomsLeft} kamar</span>
        </div>
        <div class="amenities">
          ${kos.amenities.slice(0, 3).map((item) => `<span>${item}</span>`).join('')}
        </div>
        <div class="listing-bottom">
          <p><strong>${formatShortPrice(kos.price)}</strong><span> / bulan</span></p>
          <span class="card-tap-arrow" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M7.5 4.5 13 10l-5.5 5.5"></path>
            </svg>
          </span>
        </div>
      </div>
    `;

    article.querySelector('.favorite-button').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (favorites.has(kos.id)) favorites.delete(kos.id);
      else favorites.add(kos.id);
      saveFavorites();
      updateBadges();
      renderExplore();
      renderWishlist();
    });

    article.addEventListener('click', () => goToKosDetail(kos.id));
    article.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goToKosDetail(kos.id);
      }
    });

    return article;
  }

  /* Custom Dropdown Controller (Melengkung & Warna PintuKos) */
  function closeAllCustomSelects(exceptEl = null) {
    document.querySelectorAll('.custom-select').forEach((selectEl) => {
      if (selectEl !== exceptEl) {
        selectEl.classList.remove('is-open');
        const trigger = selectEl.querySelector('.custom-select-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('.custom-select').forEach((selectEl) => {
    const trigger = selectEl.querySelector('.custom-select-trigger');
    const key = selectEl.dataset.filterKey;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !selectEl.classList.contains('is-open');
      closeAllCustomSelects(selectEl);
      selectEl.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    selectEl.querySelectorAll('.custom-select-option').forEach((optionEl) => {
      optionEl.addEventListener('click', (e) => {
        e.stopPropagation();
        filterState[key] = optionEl.dataset.value;
        closeAllCustomSelects();
        renderExplore();
      });
    });
  });

  document.addEventListener('click', () => closeAllCustomSelects());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('.custom-select.is-open')) {
      e.preventDefault();
      e.stopPropagation();
      closeAllCustomSelects();
    }
  });

  /* Tab 1: Explore & Filter */
  const queryInput = document.querySelector('#filter-query');
  const filterDialog = document.querySelector('#filter-dialog');
  const openFilterModalBtn = document.querySelector('#open-filter-modal-btn');
  const modalApplyBtn = document.querySelector('#modal-apply-btn');
  const filterActiveBadge = document.querySelector('#filter-active-badge');
  const quickResetBtn = document.querySelector('#quick-reset-btn');

  const exploreGrid = document.querySelector('#explore-grid');
  const exploreEmpty = document.querySelector('#explore-empty');
  const exploreResultText = document.querySelector('#explore-result-text');

  function getFilteredKosList() {
    const q = filterState.query.trim().toLowerCase();

    const filtered = KOS_DATA.filter((kos) => {
      const matchQuery = !q || `${kos.name} ${kos.location} ${kos.amenities.join(' ')}`.toLowerCase().includes(q);
      const matchCity = filterState.city === 'all' || kos.city === filterState.city;
      const matchType = filterState.type === 'all' || kos.type === filterState.type;

      let matchPrice = true;
      if (filterState.price === 'under-1300000') matchPrice = kos.price < 1300000;
      else if (filterState.price === '1300000-1600000') matchPrice = kos.price >= 1300000 && kos.price <= 1600000;
      else if (filterState.price === 'above-1600000') matchPrice = kos.price > 1600000;

      const matchFacilities = [...filterState.facilities].every((fac) => kos.amenities.includes(fac));
      return matchQuery && matchCity && matchType && matchPrice && matchFacilities;
    });

    if (filterState.sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (filterState.sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (filterState.sort === 'rating-desc') filtered.sort((a, b) => Number(b.rating) - Number(a.rating));

    return filtered;
  }

  function countActiveFilters() {
    let count = 0;
    if (filterState.city !== 'all') count += 1;
    if (filterState.type !== 'all') count += 1;
    if (filterState.price !== 'all') count += 1;
    if (filterState.sort !== 'recommended') count += 1;
    count += filterState.facilities.size;
    return count;
  }

  function syncFilterControls() {
    queryInput.value = filterState.query;

    document.querySelectorAll('.custom-select').forEach((selectEl) => {
      const key = selectEl.dataset.filterKey;
      const currentVal = filterState[key];
      const labelEl = selectEl.querySelector('.custom-select-label');

      selectEl.querySelectorAll('.custom-select-option').forEach((opt) => {
        const isSelected = opt.dataset.value === currentVal;
        opt.classList.toggle('is-selected', isSelected);
        opt.setAttribute('aria-selected', String(isSelected));
        if (isSelected && labelEl) {
          labelEl.textContent = opt.textContent;
        }
      });
    });

    document.querySelectorAll('.chip-btn').forEach((chip) => {
      chip.classList.toggle('is-selected', filterState.facilities.has(chip.dataset.facility));
    });

    const activeCount = countActiveFilters();
    filterActiveBadge.hidden = activeCount === 0;
    filterActiveBadge.textContent = String(activeCount);
    quickResetBtn.hidden = activeCount === 0 && !filterState.query.trim();
  }

  function renderExplore() {
    syncFilterControls();
    const filtered = getFilteredKosList();

    exploreGrid.replaceChildren(...filtered.map((kos) => createKosCard(kos)));
    exploreEmpty.hidden = filtered.length > 0;
    exploreResultText.textContent = `Menampilkan ${filtered.length} pilihan kos`;
    modalApplyBtn.textContent = `Tampilkan ${filtered.length} Kos`;
  }

  queryInput.addEventListener('input', (e) => {
    filterState.query = e.target.value;
    renderExplore();
  });

  document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      const fac = chip.dataset.facility;
      if (filterState.facilities.has(fac)) filterState.facilities.delete(fac);
      else filterState.facilities.add(fac);
      renderExplore();
    });
  });

  function resetAllFilters() {
    filterState.query = '';
    filterState.city = 'all';
    filterState.type = 'all';
    filterState.price = 'all';
    filterState.sort = 'recommended';
    filterState.facilities.clear();
    closeAllCustomSelects();
    renderExplore();
  }

  function closeFilterModal() {
    closeAllCustomSelects();
    if (typeof filterDialog.close === 'function') filterDialog.close();
    else filterDialog.removeAttribute('open');
  }

  openFilterModalBtn.addEventListener('click', () => {
    syncFilterControls();
    if (typeof filterDialog.showModal === 'function') filterDialog.showModal();
    else filterDialog.setAttribute('open', '');
  });

  document.querySelector('.filter-dialog-close').addEventListener('click', closeFilterModal);
  modalApplyBtn.addEventListener('click', closeFilterModal);
  filterDialog.addEventListener('click', (e) => {
    if (e.target === filterDialog) closeFilterModal();
  });

  document.querySelector('#empty-reset-btn').addEventListener('click', resetAllFilters);
  document.querySelector('#modal-reset-btn').addEventListener('click', resetAllFilters);
  quickResetBtn.addEventListener('click', resetAllFilters);

  /* Tab 2: Wishlist */
  const wishlistGrid = document.querySelector('#wishlist-grid');
  const wishlistEmpty = document.querySelector('#wishlist-empty');
  const wishlistSummary = document.querySelector('#wishlist-summary');

  function renderWishlist() {
    const savedList = KOS_DATA.filter((kos) => favorites.has(kos.id));
    wishlistGrid.replaceChildren(...savedList.map((kos) => createKosCard(kos)));
    wishlistEmpty.hidden = savedList.length > 0;

    if (savedList.length > 0) {
      const lowest = Math.min(...savedList.map((k) => k.price));
      wishlistSummary.hidden = false;
      wishlistSummary.textContent = `${savedList.length} kos tersimpan di wishlist. Harga termurah dari pilihanmu: ${formatPrice(lowest)} / bulan.`;
    } else {
      wishlistSummary.hidden = true;
    }
  }

  /* Tab 3: Booking & Tagihan */
  function renderBookings() {
    const bookingList = document.querySelector('#booking-list');
    const invoiceList = document.querySelector('#invoice-list');
    const bookingEmpty = document.querySelector('#booking-empty');
    const invoiceEmpty = document.querySelector('#invoice-empty');

    bookingEmpty.hidden = bookings.length > 0;
    invoiceEmpty.hidden = bookings.length > 0;

    bookingList.replaceChildren(...bookings.map((item) => {
      const card = document.createElement('article');
      card.className = 'record-card';
      card.innerHTML = `
        <div class="record-top">
          <div>
            <h4>${item.kosName}</h4>
            <p class="record-meta">${item.location} • Masuk: ${item.startDate} (${item.months} bulan)</p>
          </div>
          <span class="status-pill ${item.paid ? 'status-paid' : 'status-pending'}">
            ${item.paid ? 'Aktif / Terkonfirmasi' : 'Menunggu Pembayaran'}
          </span>
        </div>
        <div class="record-bottom">
          <span>Kode Booking: <strong>${item.id}</strong></span>
          <button class="chat-card-btn" type="button">Chat ${item.owner}</button>
        </div>
      `;
      card.querySelector('button').addEventListener('click', () => startChatWithKos(item.kosId));
      return card;
    }));

    invoiceList.replaceChildren(...bookings.map((item) => {
      const card = document.createElement('article');
      card.className = 'record-card';
      card.innerHTML = `
        <div class="record-top">
          <div>
            <h4>${item.invoiceId} — ${item.kosName}</h4>
            <p class="record-meta">Sewa ${item.months} bulan mulai ${item.startDate}</p>
          </div>
          <span class="status-pill ${item.paid ? 'status-paid' : 'status-pending'}">
            ${item.paid ? 'Lunas' : 'Belum Bayar'}
          </span>
        </div>
        <div class="record-bottom">
          <strong>${formatPrice(item.total)}</strong>
          ${item.paid
            ? '<span class="record-meta">Pembayaran diterima</span>'
            : '<button class="button button-primary pay-now-btn" type="button">Konfirmasi Bayar</button>'}
        </div>
      `;
      const payBtn = card.querySelector('.pay-now-btn');
      if (payBtn) {
        payBtn.addEventListener('click', () => {
          item.paid = true;
          saveBookings();
          renderBookings();
        });
      }
      return card;
    }));
  }

  /* Tab 4: Fitur Chat */
  const chatThreadList = document.querySelector('#chat-thread-list');
  const chatMessagesEl = document.querySelector('#chat-messages');
  const chatActiveOwner = document.querySelector('#chat-active-owner');
  const chatActiveKos = document.querySelector('#chat-active-kos');
  const chatDetailLink = document.querySelector('#chat-detail-link');
  const chatForm = document.querySelector('#chat-form');
  const chatInput = document.querySelector('#chat-input');

  function startChatWithKos(kosId) {
    if (!chats[kosId]) {
      const kos = KOS_DATA.find((k) => k.id === kosId);
      chats[kosId] = [
        { sender: 'owner', text: `Halo! Saya ${kos ? kos.owner : 'pemilik kos'}. Ada yang bisa dibantu mengenai ${kos ? kos.name : 'kos ini'}?`, time: 'Baru saja' }
      ];
      saveChats();
    }
    activeChatKosId = kosId;
    updateBadges();
    switchTab('chat');
  }

  function renderChat() {
    const threadIds = Object.keys(chats);
    if (!chats[activeChatKosId] && threadIds.length > 0) {
      activeChatKosId = threadIds[0];
    }

    chatThreadList.replaceChildren(...threadIds.map((kosId) => {
      const kos = KOS_DATA.find((k) => k.id === kosId);
      if (!kos) return document.createElement('div');
      const messages = chats[kosId] || [];
      const lastMsg = messages[messages.length - 1];

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chat-thread-btn ${kosId === activeChatKosId ? 'is-active' : ''}`;
      btn.innerHTML = `
        <strong>${kos.owner}</strong>
        <span>${kos.name}</span>
        <small>${lastMsg ? lastMsg.text : 'Mulai percakapan'}</small>
      `;
      btn.addEventListener('click', () => {
        activeChatKosId = kosId;
        renderChat();
      });
      return btn;
    }));

    const activeKos = KOS_DATA.find((k) => k.id === activeChatKosId);
    if (activeKos) {
      chatActiveOwner.textContent = activeKos.owner;
      chatActiveKos.textContent = `${activeKos.name} • ${activeKos.location}`;
      chatDetailLink.hidden = false;
      chatDetailLink.href = `detail.html?kos=${encodeURIComponent(activeKos.id)}`;

      const msgs = chats[activeChatKosId] || [];
      chatMessagesEl.replaceChildren(...msgs.map((m) => {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${m.sender === 'user' ? 'from-user' : 'from-owner'}`;
        bubble.innerHTML = `${m.text}<span class="chat-time">${m.time}</span>`;
        return bubble;
      }));
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }
  }

  function sendChatMessage(text) {
    const cleanText = text.trim();
    if (!cleanText || !activeChatKosId) return;

    if (!currentUser) {
      pendingChatKosId = activeChatKosId;
      openAuthModal('login', 'Masuk dengan email dan kata sandi untuk mengirim pesan ke pemilik kos.');
      return;
    }

    const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    chats[activeChatKosId].push({ sender: 'user', text: cleanText, time: now });
    saveChats();
    renderChat();

    const targetKosId = activeChatKosId;
    window.setTimeout(() => {
      chats[targetKosId].push({
        sender: 'owner',
        text: 'Terima kasih pesannya. Kamar masih tersedia, silakan ajukan sewa jika sudah sesuai.',
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      });
      saveChats();
      if (activeChatKosId === targetKosId) renderChat();
    }, 600);
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChatMessage(chatInput.value);
    chatInput.value = '';
  });

  document.querySelectorAll('[data-quick-msg]').forEach((btn) => {
    btn.addEventListener('click', () => sendChatMessage(btn.dataset.quickMsg));
  });

  function updateBadges() {
    document.querySelector('#nav-wishlist-count').textContent = String(favorites.size);
    document.querySelector('#tab-wishlist-count').textContent = String(favorites.size);
    document.querySelector('#nav-booking-count').textContent = String(bookings.length);
    document.querySelector('#nav-chat-count').textContent = String(Object.keys(chats).length);
  }

  /* Init */
  loadState();
  renderAuthState();
  updateBadges();
  renderExplore();
  renderWishlist();
  renderBookings();
  renderChat();

  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get('tab');
  const initialKos = params.get('kos');
  if (initialTab === 'chat' && initialKos) {
    startChatWithKos(initialKos);
  } else if (initialTab && ['explore', 'wishlist', 'bookings', 'chat'].includes(initialTab)) {
    switchTab(initialTab);
  }
})();