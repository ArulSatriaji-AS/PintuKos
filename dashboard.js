import { validateChatMessage } from './chat-validation.js';

(() => {
  'use strict';

  const ADMIN_CONFIG = { email: 'admin@pintukos.id', password: 'Admin123!', name: 'Admin PintuKos' };
  const FAVORITES_KEY = 'pintukos_favorites';
  const USER_KEY = 'pintukos_user';
  const USERS_KEY = 'pintukos_users';
  const SIDEBAR_COLLAPSED_KEY = 'pintukos_sidebar_collapsed';
  const BOOKINGS_KEY = 'pintukos_bookings';
  const CHATS_KEY = 'pintukos_chats';
  const CHATS_USER_KEY = 'pintukos_chats_user';

  let KOS_DATA = [
    {
      id: 'kost-sora',
      name: 'Kost Sora',
      city: 'Yogyakarta',
      location: 'Depok, Sleman',
      type: 'Putri',
      price: 1850000,
      rating: '4.9',
      roomsLeft: 2,
      owner: 'Ibu Ratna',
      image: 'assets/room-sora.jpg',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Parkir motor', 'Meja belajar']
    },
    {
      id: 'ruang-rindu',
      name: 'Ruang Rindu',
      city: 'Yogyakarta',
      location: 'Mlati, Sleman',
      type: 'Campur',
      price: 1500000,
      rating: '4.8',
      roomsLeft: 2,
      owner: 'Pak Hendra',
      image: 'assets/room-rindu.jpg',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Parkir motor', 'Dapur bersama']
    },
    {
      id: 'paviliun-pagi',
      name: 'Paviliun Pagi',
      city: 'Yogyakarta',
      location: 'Umbulharjo, Yogyakarta',
      type: 'Putra',
      price: 1100000,
      rating: '4.7',
      roomsLeft: 3,
      owner: 'Ibu Maya',
      image: 'assets/room-pagi.jpg',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Parkir motor', 'Meja belajar']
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
      amenities: ['Wi-Fi', 'Dapur bersama', 'Parkir motor']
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
      amenities: ['Wi-Fi', 'Meja belajar', 'Parkir motor', 'Dapur bersama']
    },
    {
      id: 'kost-aksara',
      name: 'Kost Aksara',
      city: 'Bandung',
      location: 'Cikutra, Bandung',
      type: 'Campur',
      price: 1350000,
      rating: '4.9',
      roomsLeft: 2,
      owner: 'Pak Dimas',
      image: 'assets/room-aksara.jpg',
      amenities: ['Wi-Fi', 'Kamar mandi dalam', 'Parkir motor', 'Meja belajar']
    }
  ];

  let favorites = new Set();
  let currentUser = null;
  let bookings = [];
  let chats = {};
  let activeChatKosId = null;
  let pendingDashAction = null;
  const bookingCalcState = {};

  let filterState = {
    query: '',
    category: 'all',
    city: 'all',
    type: 'all',
    price: 'all',
    sort: 'default',
    facilities: new Set()
  };

  function showToast(msg) {
    const toast = document.querySelector('#dash-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (parts[0] || 'U').slice(0, 2).toUpperCase();
  }

  function renderUserAvatar(element, user) {
    if (!element) return;
    const photo = typeof user?.photo === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/i.test(user.photo)
      ? user.photo
      : '';
    if (photo) {
      const image = document.createElement('img');
      image.src = photo;
      image.alt = '';
      image.setAttribute('aria-hidden', 'true');
      element.replaceChildren(image);
    } else {
      element.textContent = getInitials(user?.name);
    }
  }

  function formatRupiah(amount) {
    return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(amount || 0));
  }

  function shortenAmenity(label) {
    if (label.toLowerCase() === 'kamar mandi dalam') return 'KM dalam';
    return label;
  }

  function getTimeNow() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
  }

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

  function getStoredChats(value) {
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

  function mergeStoredChats(remoteValue, localValue) {
    const merged = getStoredChats(remoteValue);
    const localChats = getStoredChats(localValue);
    Object.entries(localChats).forEach(([kosId, messages]) => {
      if (!Array.isArray(merged[kosId])) merged[kosId] = [];
      messages.forEach((message) => {
        const duplicate = merged[kosId].some((stored) => (
          message.id
            ? stored.id === message.id
            : JSON.stringify(stored) === JSON.stringify(message)
        ));
        if (!duplicate) merged[kosId].push(message);
      });
    });
    return merged;
  }

  function normalizeBookingDates(booking) {
    const tanggalMasuk = booking.tanggal_masuk || booking.startDate || '';
    const months = Number(booking.months) || 1;
    return {
      ...booking,
      startDate: booking.startDate || tanggalMasuk,
      tanggal_masuk: tanggalMasuk,
      tanggal_keluar: booking.tanggal_keluar || addMonthsToDate(tanggalMasuk, months)
    };
  }

  function formatDate(dateValue) {
    const date = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateValue || '-';
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function getLeaseCountdown(dateValue) {
    const endDate = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(endDate.getTime())) return 'Tanggal keluar belum tersedia';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / 86400000);
    if (daysLeft < 0) return 'Telah berakhir';
    if (daysLeft === 0) return 'Berakhir hari ini';
    return `Sisa ${daysLeft} hari`;
  }

  function getLeaseDatesMarkup(booking, months) {
    const normalized = normalizeBookingDates({ ...booking, months });
    const tanggalKeluar = addMonthsToDate(normalized.tanggal_masuk, months);
    return `
      <div class="sewa-date-row"><span>Masuk</span><strong>${formatDate(normalized.tanggal_masuk)}</strong></div>
      <div class="sewa-date-row"><span>Keluar</span><strong>${formatDate(tanggalKeluar)}</strong></div>
      <span class="sewa-countdown">${getLeaseCountdown(tanggalKeluar)}</span>
    `;
  }

  function loadLocalState() {
    try {
      const savedFav = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (Array.isArray(savedFav)) favorites = new Set(savedFav);

      const savedUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (savedUser && savedUser.email) currentUser = savedUser;

      const savedBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
      if (Array.isArray(savedBookings)) bookings = savedBookings.map(normalizeBookingDates);

      const savedChats = JSON.parse(localStorage.getItem(CHATS_KEY) || 'null');
      chats = currentUser && localStorage.getItem(CHATS_USER_KEY) === currentUser.email
        ? getStoredChats(savedChats)
        : {};
    } catch (_) {
      chats = {};
    }
  }

  function saveLocalAll() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
      if (currentUser?.email) {
        localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
        localStorage.setItem(CHATS_USER_KEY, currentUser.email);
      }
    } catch (_) {}
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== CHATS_KEY && event.key !== CHATS_USER_KEY) return;
    if (!currentUser?.email) return;
    try {
      chats = localStorage.getItem(CHATS_USER_KEY) === currentUser.email
        ? getStoredChats(JSON.parse(localStorage.getItem(CHATS_KEY) || 'null'))
        : {};
      updateBadgesAndStats();
      if (!panels.chat.hidden) renderChatRoom();
    } catch (_) {
      chats = {};
      updateBadgesAndStats();
      if (!panels.chat.hidden) renderChatRoom();
    }
  });

  function saveUserAndAccount(user) {
    const accounts = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const normalizedEmail = String(user.email || '').trim().toLowerCase();
    const index = accounts.findIndex((item) => String(item.email || '').toLowerCase() === normalizedEmail);
    const existingAccount = index >= 0 ? accounts[index] : null;
    const photo = Object.prototype.hasOwnProperty.call(user, 'photo')
      ? user.photo || ''
      : existingAccount?.photo || '';
    user.photo = photo;
    const account = {
      name: user.name,
      email: normalizedEmail,
      role: user.role,
      provider: user.provider || 'local',
      photo
    };
    if (index >= 0) accounts[index] = { ...accounts[index], ...account };
    else accounts.push(account);
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  async function syncFromTurso() {
    try {
      const query = currentUser?.email ? `?email=${encodeURIComponent(currentUser.email)}` : '';
      const res = await fetch(`/api/data${query}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok) return;

      if (Array.isArray(data.kosList) && data.kosList.length > 0) {
        KOS_DATA = data.kosList;
      }

      if (currentUser?.email) {
        favorites = new Set(data.favorites || []);
        bookings = Array.isArray(data.bookings) ? data.bookings.map(normalizeBookingDates) : [];
        const savedLocalChats = chats;
        chats = mergeStoredChats(data.chats, savedLocalChats);
        saveLocalAll();
      }

      updateBadgesAndStats();
      renderKosGrid();
      if (!panels.wishlist.hidden) renderWishlist();
      if (!panels.chat.hidden) renderChatRoom();
      if (!panels.sewa.hidden) renderSewa();
      if (!panels.akun.hidden) renderAkun();
    } catch (_) {
      // Fallback ke state lokal jika offline / tidak terhubung ke server
    }
  }

  // =========================================================
  // TAB NAVIGATION & BADGES
  // =========================================================
  const panels = {
    beranda: document.querySelector('#panel-beranda'),
    wishlist: document.querySelector('#panel-wishlist'),
    chat: document.querySelector('#panel-chat'),
    sewa: document.querySelector('#panel-sewa'),
    akun: document.querySelector('#panel-akun')
  };

  function normalizeTabName(name) {
    if (name === 'explore') return 'beranda';
    if (name === 'bookings') return 'sewa';
    if (name === 'account') return 'akun';
    return panels[name] ? name : 'beranda';
  }

  function updateBadgesAndStats() {
    const wishCount = currentUser ? favorites.size : 0;
    const activeSewaCount = bookings.filter((b) => b.paid).length;
    const totalSewaCount = bookings.length;
    const chatCount = KOS_DATA.filter((kos) => Object.prototype.hasOwnProperty.call(chats, kos.id)).length;

    const navWish = document.querySelector('#nav-wishlist-count');
    const navChat = document.querySelector('#nav-chat-count');
    const navSewa = document.querySelector('#nav-booking-count');
    if (navWish) navWish.textContent = String(wishCount);
    if (navChat) navChat.textContent = String(chatCount);
    if (navSewa) navSewa.textContent = String(totalSewaCount);

    const statWish = document.querySelector('#akun-stat-wishlist');
    const statSewa = document.querySelector('#akun-stat-sewa');
    const statChat = document.querySelector('#akun-stat-chat');
    if (statWish) statWish.textContent = String(wishCount);
    if (statSewa) statSewa.textContent = String(activeSewaCount);
    if (statChat) statChat.textContent = String(chatCount);
  }

  // =========================================================
  // SIDEBAR COLLAPSE DESKTOP (>=1024px)
  // =========================================================
  const sidebarToggleBtn = document.querySelector('#sidebar-toggle-btn');
  const sidebarBrandBtn = document.querySelector('#sidebar-brand-btn');

  function setSidebarCollapsed(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    try { localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed)); } catch (_) {}
    if (sidebarToggleBtn) {
      sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed));
    }
    if (sidebarBrandBtn) {
      sidebarBrandBtn.title = collapsed ? 'Buka Sidebar' : 'PintuKos';
      sidebarBrandBtn.setAttribute('aria-label', collapsed ? 'Buka Sidebar' : 'PintuKos');
    }
  }
  try {
    setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true');
  } catch (_) {
    setSidebarCollapsed(false);
  }

  if (sidebarToggleBtn) {
    sidebarToggleBtn.addEventListener('click', () => {
      setSidebarCollapsed(!document.body.classList.contains('sidebar-collapsed'));
    });
  }

  if (sidebarBrandBtn) {
    sidebarBrandBtn.addEventListener('click', (e) => {
      if (document.body.classList.contains('sidebar-collapsed')) {
        e.preventDefault();
        setSidebarCollapsed(false);
      }
    });
  }

  function switchTab(tabName, preserveChatSelection = false) {
    const target = normalizeTabName(tabName);
    const hasKosQuery = new URLSearchParams(window.location.search).has('kos');
    if (target === 'chat' && !hasKosQuery && !preserveChatSelection) activeChatKosId = null;
    Object.entries(panels).forEach(([key, el]) => {
      if (el) el.hidden = key !== target;
    });

    document.querySelectorAll('[data-tab-trigger]').forEach((btn) => {
      const btnTab = normalizeTabName(btn.dataset.tabTrigger);
      const active = btnTab === target;
      btn.classList.toggle('is-active', active);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', String(active));
      }
    });

    if (target === 'wishlist') renderWishlist();
    if (target === 'chat') renderChatRoom();
    if (target === 'sewa') renderSewa();
    if (target === 'akun') renderAkun();
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-tab-trigger]');
    if (!trigger) return;
    if (normalizeTabName(trigger.dataset.tabTrigger) === 'chat') {
      document.querySelector('.chat-shell')?.classList.remove('is-room-open');
    }
    switchTab(trigger.dataset.tabTrigger);
  });

  // =========================================================
  // TAB 1: BERANDA
  // =========================================================
  function toggleKosFavorite(kosId) {
    if (!currentUser) {
      pendingDashAction = { type: 'save-favorite', kosId };
      openAuthModal('login', 'Pencari Kos');
      return;
    }
    const willSave = !favorites.has(kosId);
    if (willSave) favorites.add(kosId);
    else favorites.delete(kosId);

    saveLocalAll();
    updateBadgesAndStats();
    renderKosGrid();
    if (!panels.wishlist.hidden) renderWishlist();

    if (currentUser?.email) {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle-wishlist',
          email: currentUser.email,
          kosId,
          saved: willSave
        })
      }).catch(() => {});
    }
  }

  function createKosCard(kos) {
    const isFav = Boolean(currentUser && favorites.has(kos.id));
    const article = document.createElement('article');
    article.className = 'kos-card';
    article.tabIndex = 0;
    article.setAttribute('role', 'link');
    article.setAttribute('aria-label', `Lihat detail ${kos.name}`);

    const shortAmenities = kos.amenities.slice(0, 2).map(shortenAmenity).join(' • ');

    article.innerHTML = `
      <div class="kos-card-photo">
        <img src="${kos.image}" alt="Kamar ${kos.name}" loading="lazy">
        <span class="kos-type-badge">${kos.type}</span>
        <button class="kos-fav-btn" type="button" aria-label="Simpan ${kos.name}" aria-pressed="${isFav}">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>
      <div class="kos-card-body">
        <div class="kos-card-top">
          <h3 class="kos-card-title">${kos.name}</h3>
          <span class="kos-card-rating"><span class="star">★</span> ${String(kos.rating).replace('.', ',')}</span>
        </div>
        <p class="kos-card-location">${kos.location}</p>
        <span class="kos-room-pill">Sisa ${kos.roomsLeft} kamar</span>
        <div class="kos-card-amenities">${shortAmenities}</div>
        <p class="kos-card-price">${formatRupiah(kos.price)}</p>
      </div>
    `;

    article.querySelector('.kos-fav-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleKosFavorite(kos.id);
    });

    const openDetail = () => {
      window.location.href = `detail.html?kos=${encodeURIComponent(kos.id)}`;
    };

    article.addEventListener('click', openDetail);
    article.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail();
      }
    });

    return article;
  }

  function getFilteredKos() {
    const q = filterState.query.trim().toLowerCase();
    let list = KOS_DATA.filter((kos) => {
      if (q && !(`${kos.name} ${kos.location} ${kos.city} ${kos.type}`).toLowerCase().includes(q)) return false;

      if (filterState.category === 'Putra' || filterState.category === 'Putri' || filterState.category === 'Campur') {
        if (kos.type !== filterState.category) return false;
      }

      if (filterState.city !== 'all' && kos.city !== filterState.city) return false;
      if (filterState.type !== 'all' && kos.type !== filterState.type) return false;
      if (filterState.price !== 'all' && kos.price > Number(filterState.price)) return false;
      for (const fac of filterState.facilities) {
        if (!kos.amenities.includes(fac)) return false;
      }
      return true;
    });

    if (filterState.category === 'Terdekat') {
      list = [...list].sort((a, b) => {
        const aNear = a.location.toLowerCase().includes('sleman') || a.city === 'Yogyakarta' ? 0 : 1;
        const bNear = b.location.toLowerCase().includes('sleman') || b.city === 'Yogyakarta' ? 0 : 1;
        return aNear - bNear || a.price - b.price;
      });
    }

    if (filterState.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (filterState.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (filterState.sort === 'rating-desc') list = [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    return list;
  }

  function updateFilterIndicators() {
    let activeCount = 0;
    if (filterState.city !== 'all') activeCount++;
    if (filterState.type !== 'all') activeCount++;
    if (filterState.price !== 'all') activeCount++;
    if (filterState.sort !== 'default') activeCount++;
    activeCount += filterState.facilities.size;

    const badge = document.querySelector('#dash-filter-badge');
    const resetLink = document.querySelector('#dash-inline-reset');
    badge.textContent = String(activeCount);
    badge.hidden = activeCount === 0;
    resetLink.hidden = activeCount === 0 && !filterState.query.trim() && filterState.category === 'all';
  }

  function renderKosGrid() {
    const grid = document.querySelector('#dash-kos-grid');
    const list = getFilteredKos();
    document.querySelector('#dash-results-count').textContent = `Menampilkan ${list.length} kos`;
    updateFilterIndicators();

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state-card" style="grid-column:1/-1"><p>Tidak ada kos yang cocok dengan pencarianmu.</p></div>`;
      return;
    }

    grid.replaceChildren(...list.map(createKosCard));
  }

  const searchInput = document.querySelector('#dash-search-input');
  searchInput.addEventListener('input', () => {
    filterState.query = searchInput.value;
    renderKosGrid();
  });

  document.querySelectorAll('#dash-category-chips .cat-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#dash-category-chips .cat-chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      filterState.category = chip.dataset.category;
      renderKosGrid();
    });
  });

  function resetAllFilters() {
    filterState = { query: '', category: 'all', city: 'all', type: 'all', price: 'all', sort: 'default', facilities: new Set() };
    searchInput.value = '';
    document.querySelectorAll('#dash-category-chips .cat-chip').forEach((c, idx) => {
      c.classList.toggle('is-active', idx === 0);
    });
    document.querySelectorAll('#dash-filter-dialog .custom-select').forEach((sel) => {
      sel.dataset.value = sel.id === 'filter-sort-select' ? 'default' : 'all';
      const firstOpt = sel.querySelector('.custom-select-option');
      sel.querySelector('.custom-select-label').textContent = firstOpt.textContent;
      sel.querySelectorAll('.custom-select-option').forEach((opt, i) => {
        opt.classList.toggle('is-selected', i === 0);
        opt.setAttribute('aria-selected', String(i === 0));
      });
    });
    document.querySelectorAll('#filter-facility-chips .chip-btn').forEach((chip) => chip.classList.remove('is-selected'));
    renderKosGrid();
  }

  document.querySelector('#dash-inline-reset').addEventListener('click', resetAllFilters);

  const filterDialog = document.querySelector('#dash-filter-dialog');
  document.querySelector('#dash-open-filter').addEventListener('click', () => {
    if (typeof filterDialog.showModal === 'function') filterDialog.showModal();
    else filterDialog.setAttribute('open', '');
  });
  document.querySelector('.filter-dialog-close').addEventListener('click', () => {
    if (typeof filterDialog.close === 'function') filterDialog.close();
    else filterDialog.removeAttribute('open');
  });

  document.querySelectorAll('#dash-filter-dialog .custom-select').forEach((sel) => {
    const trigger = sel.querySelector('.custom-select-trigger');
    const label = sel.querySelector('.custom-select-label');
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !sel.classList.contains('is-open');
      document.querySelectorAll('#dash-filter-dialog .custom-select').forEach((s) => s.classList.remove('is-open'));
      sel.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
    sel.querySelectorAll('.custom-select-option').forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        sel.dataset.value = opt.dataset.value;
        label.textContent = opt.textContent;
        sel.querySelectorAll('.custom-select-option').forEach((item) => {
          const active = item === opt;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-selected', String(active));
        });
        sel.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      });
    });
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('#dash-filter-dialog .custom-select').forEach((s) => s.classList.remove('is-open'));
  });

  document.querySelectorAll('#filter-facility-chips .chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => chip.classList.toggle('is-selected'));
  });

  document.querySelector('#filter-reset-btn').addEventListener('click', () => {
    resetAllFilters();
    if (typeof filterDialog.close === 'function') filterDialog.close();
  });

  document.querySelector('#filter-apply-btn').addEventListener('click', () => {
    filterState.city = document.querySelector('#filter-city-select').dataset.value;
    filterState.type = document.querySelector('#filter-type-select').dataset.value;
    filterState.price = document.querySelector('#filter-price-select').dataset.value;
    filterState.sort = document.querySelector('#filter-sort-select').dataset.value;
    filterState.facilities = new Set(
      [...document.querySelectorAll('#filter-facility-chips .chip-btn.is-selected')].map((c) => c.dataset.facility)
    );
    renderKosGrid();
    if (typeof filterDialog.close === 'function') filterDialog.close();
  });

  // =========================================================
  // TAB 2: WISHLIST
  // =========================================================
  function renderWishlist() {
    const savedList = currentUser ? KOS_DATA.filter((k) => favorites.has(k.id)) : [];
    const grid = document.querySelector('#dash-wishlist-grid');
    const empty = document.querySelector('#wishlist-empty');
    const summary = document.querySelector('#wishlist-summary');
    const summarySub = document.querySelector('#wishlist-summary-sub');
    const headerCount = document.querySelector('#wishlist-header-count');

    headerCount.textContent = `${savedList.length} kos`;

    if (savedList.length === 0) {
      grid.replaceChildren();
      empty.hidden = false;
      summary.hidden = true;
      empty.querySelector('p').textContent = currentUser
        ? 'Belum ada kos yang disimpan ke wishlist.'
        : 'Masuk untuk menyimpan kos favorit.';
      document.querySelector('#wishlist-explore-btn').textContent = currentUser ? 'Jelajahi Kos Sekarang' : 'Masuk / Daftar';
      return;
    }

    empty.hidden = true;
    summary.hidden = false;
    const minPrice = Math.min(...savedList.map((k) => k.price));
    summarySub.textContent = `${savedList.length} kos tersimpan • Harga mulai ${formatRupiah(minPrice)}/bulan`;

    grid.replaceChildren(...savedList.map((kos) => {
      const card = document.createElement('article');
      card.className = 'wish-card';
      const amenLine = kos.amenities.slice(0, 3).join(' • ');

      card.innerHTML = `
        <div class="wish-card-main">
          <img class="wish-thumb" src="${kos.image}" alt="${kos.name}" loading="lazy">
          <div class="wish-info">
            <span class="wish-type">${kos.type}</span>
            <h3>${kos.name}</h3>
            <p class="wish-location">${kos.location}</p>
            <p class="wish-price">${formatRupiah(kos.price)} <span>/ bulan</span></p>
          </div>
          <span class="wish-heart" aria-hidden="true">♥</span>
        </div>
        <div class="wish-amenities">${amenLine}</div>
        <div class="wish-actions">
          <button class="wish-detail-btn" type="button">Lihat Detail</button>
          <button class="wish-delete-btn" type="button" aria-label="Hapus ${kos.name} dari wishlist">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v6M14 11v6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      `;

      card.querySelector('.wish-detail-btn').addEventListener('click', () => {
        window.location.href = `detail.html?kos=${encodeURIComponent(kos.id)}`;
      });

      card.querySelector('.wish-delete-btn').addEventListener('click', () => {
        toggleKosFavorite(kos.id);
        showToast(`${kos.name} dihapus dari wishlist`);
      });

      return card;
    }));
  }

  document.querySelector('#wishlist-explore-btn').addEventListener('click', () => {
    if (currentUser) switchTab('beranda');
    else openAuthModal('login', 'Pencari Kos');
  });

  // =========================================================
  // TAB 3: CHAT
  // =========================================================
  function renderChatThreads() {
    const listEl = document.querySelector('#chat-thread-list');
    const threadKos = KOS_DATA.filter((kos) => Object.prototype.hasOwnProperty.call(chats, kos.id));
    const headerCount = document.querySelector('#chat-header-count');
    if (headerCount) headerCount.textContent = `${threadKos.length} obrolan`;

    listEl.replaceChildren(...threadKos.map((kos) => {
      const msgs = chats[kos.id] || [];
      const lastMsg = msgs[msgs.length - 1];
      const isActive = kos.id === activeChatKosId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chat-thread-btn ${isActive ? 'is-active' : ''}`;
      btn.innerHTML = `
        <div class="chat-avatar" aria-hidden="true">${getInitials(kos.owner)}</div>
        <div class="chat-thread-content">
          <div class="chat-thread-top">
            <strong>${kos.owner} - ${kos.name}</strong>
            <span class="chat-thread-time">${lastMsg ? lastMsg.time : 'Baru'}</span>
          </div>
          <div class="chat-thread-bottom">
            <small>${lastMsg ? lastMsg.text : ''}</small>
            ${isActive ? '<span class="chat-unread-dot" aria-hidden="true"></span>' : ''}
          </div>
        </div>
      `;
      btn.addEventListener('click', () => {
        activeChatKosId = kos.id;
        document.querySelector('.chat-shell')?.classList.add('is-room-open');
        renderChatRoom();
      });
      return btn;
    }));
  }

  function renderChatMessage(message) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${message.sender === 'user' ? 'from-user' : 'from-owner'}`;
    if (message.type === 'kos_card' && message.kos && typeof message.kos === 'object') {
      bubble.classList.add('chat-bubble-product');
      const kos = message.kos;
      const card = document.createElement('article');
      card.className = 'chat-kos-card';
      const image = document.createElement('img');
      image.alt = `Foto ${kos.name || 'kos'}`;
      image.loading = 'lazy';
      const imagePath = String(kos.image || '');
      image.src = imagePath.startsWith('assets/') || imagePath.startsWith('data:image/')
        ? imagePath
        : 'assets/PintuuKos_2.png';
      const details = document.createElement('div');
      details.className = 'chat-kos-card-details';
      const type = document.createElement('span');
      type.textContent = String(kos.type || 'Kos');
      const name = document.createElement('strong');
      name.textContent = String(kos.name || 'Kos');
      const location = document.createElement('small');
      location.textContent = String(kos.location || '');
      const price = document.createElement('b');
      price.textContent = `${formatRupiah(Number(kos.price) || 0)} / bulan`;
      details.append(type, name, location, price);
      card.append(image, details);
      bubble.append(card);
    } else {
      const text = document.createElement('span');
      text.textContent = String(message.text || '');
      bubble.append(text);
    }
    const time = document.createElement('span');
    time.className = 'chat-time';
    time.textContent = `${message.time || ''}${message.sender === 'user' ? ' ✓✓' : ''}`;
    bubble.append(time);
    return bubble;
  }

  function renderChatRoom() {
    const shell = document.querySelector('#chat-shell');
    const emptyState = document.querySelector('#chat-empty-state');
    const placeholder = document.querySelector('#chat-placeholder');
    const roomContent = document.querySelector('#chat-room-content');
    const threadKos = KOS_DATA.filter((kos) => Object.prototype.hasOwnProperty.call(chats, kos.id));
    if (threadKos.length === 0) {
      activeChatKosId = null;
      shell.classList.remove('is-room-open');
      shell.hidden = true;
      emptyState.hidden = false;
      renderChatThreads();
      return;
    }

    emptyState.hidden = true;
    shell.hidden = false;
    const kos = threadKos.find((item) => item.id === activeChatKosId);
    if (!kos) {
      activeChatKosId = null;
      shell.classList.remove('is-room-open');
      placeholder.hidden = false;
      roomContent.hidden = true;
      renderChatThreads();
      return;
    }

    placeholder.hidden = true;
    roomContent.hidden = false;
    document.querySelector('#chat-owner-avatar').textContent = getInitials(kos.owner);
    document.querySelector('#chat-owner-name').textContent = kos.owner;
    document.querySelector('#chat-kos-name').textContent = `Pemilik ${kos.name}`;

    const msgsEl = document.querySelector('#chat-messages');
    const history = chats[kos.id] || [];
    msgsEl.replaceChildren(...history.map(renderChatMessage));
    msgsEl.scrollTop = msgsEl.scrollHeight;

    renderChatThreads();
  }

  function openChatForKos(kosId) {
    if (!currentUser) {
      pendingDashAction = { type: 'open-chat', kosId };
      openAuthModal('login', 'Pencari Kos');
      return;
    }
    if (!KOS_DATA.some((kos) => kos.id === kosId)) return;
    if (!Array.isArray(chats[kosId])) chats[kosId] = [];
    activeChatKosId = kosId;
    saveLocalAll();
    updateBadgesAndStats();
    document.querySelector('.chat-shell')?.classList.add('is-room-open');
    switchTab('chat', true);
  }

  function sendChatMessage(text) {
    const clean = text.trim();
    if (!clean) return;

    const validation = validateChatMessage(clean);
    const warning = document.querySelector('#chat-policy-warning');
    if (!validation.valid) {
      warning.textContent = validation.message;
      warning.hidden = false;
      return false;
    }
    warning.hidden = true;

    if (!currentUser) {
      pendingDashAction = { type: 'chat-message', text: clean };
      openAuthModal('login', 'Pencari Kos');
      return true;
    }

    const kos = KOS_DATA.find((k) => k.id === activeChatKosId);
    if (!kos) return false;
    if (!chats[kos.id]) chats[kos.id] = [];

    const userMsg = { sender: 'user', text: clean, time: getTimeNow() };
    const replyMsg = {
      sender: 'owner',
      text: `Halo Kak ${currentUser.name || ''}! Untuk ${kos.name} (${formatRupiah(kos.price)}/bulan), kamar masih tersedia ${kos.roomsLeft} unit. Boleh survei atau langsung klik Ajukan Sewa ya.`,
      time: getTimeNow()
    };

    chats[kos.id].push(userMsg);
    saveLocalAll();
    updateBadgesAndStats();
    renderChatRoom();

    if (currentUser?.email) {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send-chat',
          email: currentUser.email,
          kosId: kos.id,
          userMessage: userMsg,
          ownerReply: replyMsg
        })
      }).catch(() => {});
    }

    setTimeout(() => {
      chats[kos.id].push(replyMsg);
      saveLocalAll();
      if (!panels.chat.hidden) renderChatRoom();
    }, 550);
    return true;
  }

  const chatInput = document.querySelector('#chat-input');
  chatInput.addEventListener('input', () => {
    document.querySelector('#chat-policy-warning').hidden = true;
  });
  document.querySelector('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value;
    if (sendChatMessage(text)) chatInput.value = '';
  });

  document.querySelectorAll('#chat-quick-replies button').forEach((btn) => {
    btn.addEventListener('click', () => {
      sendChatMessage(btn.dataset.quick);
    });
  });

  document.querySelector('#chat-back-btn')?.addEventListener('click', () => {
    document.querySelector('.chat-shell')?.classList.remove('is-room-open');
  });

  document.querySelector('#chat-book-btn').addEventListener('click', () => {
    if (!currentUser) {
      pendingDashAction = { type: 'go-detail', kosId: activeChatKosId };
      openAuthModal('login', 'Pencari Kos');
      return;
    }
    window.location.href = `detail.html?kos=${encodeURIComponent(activeChatKosId)}`;
  });

  // =========================================================
  // TAB 4: SEWA (Tagihan & Pengajuan)
  // =========================================================
  function calculateSewaAmounts(monthlyPrice, months, payMode) {
    let discountRate = 0;
    if (months === 6) discountRate = 0.05;
    if (months === 12) discountRate = 0.10;
    const rawTotal = monthlyPrice * months;
    const totalAfterDiscount = Math.round(rawTotal * (1 - discountRate));
    const dpAmount = Math.round(totalAfterDiscount * 0.30);
    const payNow = payMode === 'dp' ? dpAmount : totalAfterDiscount;
    const remaining = payMode === 'dp' ? totalAfterDiscount - dpAmount : 0;
    return { totalAfterDiscount, dpAmount, payNow, remaining };
  }

  function persistBookingDuration(booking, months) {
    booking.months = months;
    booking.tanggal_masuk = booking.tanggal_masuk || booking.startDate;
    booking.tanggal_keluar = addMonthsToDate(booking.tanggal_masuk, months);
    booking.startDate = booking.startDate || booking.tanggal_masuk;
    saveLocalAll();

    if (currentUser?.email) {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-booking-duration',
          email: currentUser.email,
          bookingId: booking.id,
          months,
          tanggalMasuk: booking.tanggal_masuk,
          tanggalKeluar: booking.tanggal_keluar
        })
      }).catch(() => {});
    }
  }

  function renderSewa() {
    const listEl = document.querySelector('#dash-booking-list');
    if (!listEl) return;

    if (bookings.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state-card" style="grid-column:1/-1">
          <p>Belum ada tagihan atau pengajuan sewa saat ini.</p>
          <button class="btn-navy" type="button" data-tab-trigger="beranda">Cari Kos Sekarang</button>
        </div>
      `;
      return;
    }

    listEl.replaceChildren(...bookings.map((bk) => {
      const kosRef = KOS_DATA.find((k) => k.id === bk.kosId) || KOS_DATA[0];
      const monthlyPrice = kosRef ? kosRef.price : Math.round((bk.total || 1850000) / (bk.months || 1));

      if (bk.paid) {
        const card = document.createElement('article');
        card.className = 'sewa-card';
        card.innerHTML = `
          <div class="sewa-card-head">
            <img class="sewa-thumb" src="${kosRef ? kosRef.image : 'assets/room-sora.jpg'}" alt="${bk.kosName}">
            <div class="sewa-head-info">
              <h3>${bk.kosName}</h3>
              <p class="sewa-head-meta">${bk.location} • ${bk.months} Bulan</p>
              <p class="sewa-head-price">${formatRupiah(bk.total)}</p>
            </div>
          </div>

          <div class="sewa-status-banner is-paid">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>${bk.status || 'Aktif / Lunas'}</span>
          </div>

          <div class="sewa-breakdown">
            <div class="sewa-breakdown-row">
              <span>No. Invoice</span>
              <strong>${bk.invoiceId || '-'}</strong>
            </div>
            <div class="sewa-dates">${getLeaseDatesMarkup(bk, bk.months)}</div>
          </div>

          <div class="sewa-actions">
            <button class="sewa-pay-btn" type="button" data-detail-kos="${bk.kosId}">Lihat Detail Kos</button>
            <button class="sewa-chat-btn" type="button" data-chat-kos="${bk.kosId}">Chat Pemilik</button>
          </div>
        `;

        card.querySelector('[data-detail-kos]').addEventListener('click', () => {
          window.location.href = `detail.html?kos=${encodeURIComponent(bk.kosId)}`;
        });
        card.querySelector('[data-chat-kos]').addEventListener('click', () => {
          openChatForKos(bk.kosId);
        });
        return card;
      }

      if (!bookingCalcState[bk.id]) {
        bookingCalcState[bk.id] = {
          months: [1, 3, 6, 12].includes(Number(bk.months)) ? Number(bk.months) : 1,
          payMode: 'dp'
        };
      }
      const calc = bookingCalcState[bk.id];
      const amounts = calculateSewaAmounts(monthlyPrice, calc.months, calc.payMode);

      const card = document.createElement('article');
      card.className = 'sewa-card';
      card.innerHTML = `
        <div class="sewa-card-head">
          <img class="sewa-thumb" src="${kosRef ? kosRef.image : 'assets/room-sora.jpg'}" alt="${bk.kosName}">
          <div class="sewa-head-info">
            <h3>${bk.kosName}</h3>
            <p class="sewa-head-meta">${kosRef ? kosRef.type : 'Putri'} • ${bk.location}</p>
            <p class="sewa-head-price">${formatRupiah(monthlyPrice)} <span>/ bulan</span></p>
          </div>
        </div>

        <div class="sewa-status-banner">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
            <path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span>${bk.status || 'Menunggu Pembayaran DP'}</span>
        </div>

        <div>
          <span class="sewa-section-label">Pilih durasi sewa</span>
          <div class="duration-grid">
            <button class="duration-btn ${calc.months === 1 ? 'is-active' : ''}" type="button" data-dur="1">1 Bulan</button>
            <button class="duration-btn ${calc.months === 3 ? 'is-active' : ''}" type="button" data-dur="3">3 Bulan</button>
            <button class="duration-btn has-promo ${calc.months === 6 ? 'is-active' : ''}" type="button" data-dur="6">6 Bulan • Hemat 5%</button>
            <button class="duration-btn has-promo ${calc.months === 12 ? 'is-active' : ''}" type="button" data-dur="12">1 Tahun • Hemat 10%</button>
          </div>
        </div>

        <div class="sewa-dates">${getLeaseDatesMarkup(bk, calc.months)}</div>

        <div>
          <span class="sewa-section-label">Pembayaran fleksibel</span>
          <div class="payment-mode-grid">
            <button class="pay-mode-card ${calc.payMode === 'dp' ? 'is-active' : ''}" type="button" data-pay-mode="dp">
              <div class="pay-mode-top">
                <span class="pay-radio-dot" aria-hidden="true"></span>
                <span>Bayar DP 30%</span>
              </div>
              <strong class="pay-mode-amount">${formatRupiah(amounts.dpAmount)}</strong>
            </button>
            <button class="pay-mode-card ${calc.payMode === 'full' ? 'is-active' : ''}" type="button" data-pay-mode="full">
              <div class="pay-mode-top">
                <span class="pay-radio-dot" aria-hidden="true"></span>
                <span>Bayar Lunas</span>
              </div>
              <strong class="pay-mode-amount">${formatRupiah(amounts.totalAfterDiscount)}</strong>
            </button>
          </div>
        </div>

        <div class="sewa-breakdown">
          <div class="sewa-breakdown-row">
            <span>Dibayar sekarang</span>
            <strong>${formatRupiah(amounts.payNow)}</strong>
          </div>
          <div class="sewa-breakdown-row">
            <span>Sisa saat masuk</span>
            <strong>${formatRupiah(amounts.remaining)}</strong>
          </div>
        </div>

        <div class="sewa-actions">
          <button class="sewa-pay-btn" type="button" data-pay-now="${bk.id}">Bayar Sekarang</button>
          <button class="sewa-chat-btn" type="button" data-chat-kos="${bk.kosId}">Chat Pemilik</button>
        </div>
      `;

      card.querySelectorAll('[data-dur]').forEach((durBtn) => {
        durBtn.addEventListener('click', () => {
          const months = Number(durBtn.dataset.dur);
          bookingCalcState[bk.id].months = months;
          persistBookingDuration(bk, months);
          renderSewa();
        });
      });

      card.querySelectorAll('[data-pay-mode]').forEach((modeBtn) => {
        modeBtn.addEventListener('click', () => {
          bookingCalcState[bk.id].payMode = modeBtn.dataset.payMode;
          renderSewa();
        });
      });

      card.querySelector('[data-pay-now]').addEventListener('click', () => {
        if (!currentUser) {
          openAuthModal('login', 'Pencari Kos');
          return;
        }
        bk.months = calc.months;
        bk.tanggal_masuk = bk.tanggal_masuk || bk.startDate;
        bk.tanggal_keluar = addMonthsToDate(bk.tanggal_masuk, calc.months);
        bk.total = amounts.totalAfterDiscount;
        bk.paid = true;
        bk.paymentAmount = amounts.payNow;
        bk.paymentStatus = calc.payMode === 'dp' ? 'DP 30% Lunas' : 'Lunas';
        bk.paidAt = new Date().toISOString();
        bk.accepted = true;
        bk.status = calc.payMode === 'dp' ? 'DP Lunas • Aktif' : 'Aktif / Lunas';
        saveLocalAll();
        updateBadgesAndStats();
        showToast(`Pembayaran ${bk.kosName} berhasil!`);
        renderSewa();

        if (currentUser?.email) {
          fetch('/api/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'pay-booking',
              email: currentUser.email,
              bookingId: bk.id,
              months: bk.months,
              tanggalMasuk: bk.tanggal_masuk,
              tanggalKeluar: bk.tanggal_keluar
            })
          }).catch(() => {});
        }
      });

      card.querySelector('[data-chat-kos]').addEventListener('click', () => {
        openChatForKos(bk.kosId);
      });

      return card;
    }));
  }

  // =========================================================
  // TAB 5: AKUN
  // =========================================================
  function renderAkun() {
    const loggedInView = document.querySelector('#akun-logged-in');
    const guestView = document.querySelector('#akun-guest-view');

    if (currentUser) {
      loggedInView.hidden = false;
      guestView.hidden = true;
      renderUserAvatar(document.querySelector('#akun-avatar'), currentUser);
      document.querySelector('#akun-name').textContent = currentUser.name || 'Pengguna PintuKos';
      document.querySelector('#akun-email').textContent = currentUser.email || '-';
      updateBadgesAndStats();
    } else {
      loggedInView.hidden = true;
      guestView.hidden = false;
    }
  }

  document.querySelector('#akun-login-btn').addEventListener('click', () => {
    openAuthModal('login', 'Pencari Kos');
  });

  document.querySelector('#akun-logout-btn').addEventListener('click', logoutUser);

  const profileEditDialog = document.querySelector('#profile-edit-dialog');
  const profileEditForm = document.querySelector('#profile-edit-form');
  const profileNameInput = document.querySelector('#profile-full-name');
  const profilePhotoInput = document.querySelector('#profile-photo-input');
  const profileEditAvatar = document.querySelector('#profile-edit-avatar');
  let profilePhotoDraft = '';

  function updateProfilePhotoPreview() {
    renderUserAvatar(profileEditAvatar, {
      name: profileNameInput.value || currentUser?.name,
      photo: profilePhotoDraft
    });
  }

  function openProfileEditor() {
    if (!currentUser) return;
    profileNameInput.value = currentUser.name || '';
    profilePhotoDraft = currentUser.photo || '';
    updateProfilePhotoPreview();
    if (typeof profileEditDialog.showModal === 'function') profileEditDialog.showModal();
    else profileEditDialog.setAttribute('open', '');
  }

  function closeProfileEditor() {
    if (typeof profileEditDialog.close === 'function') profileEditDialog.close();
    else profileEditDialog.removeAttribute('open');
  }

  function resizeProfileImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Foto tidak dapat dibaca.'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('File tidak dapat diproses sebagai gambar.'));
        image.onload = () => {
          if (!image.naturalWidth || !image.naturalHeight) {
            reject(new Error('Gambar tidak memiliki ukuran yang valid.'));
            return;
          }
          const scale = Math.min(1, 240 / image.naturalWidth, 240 / image.naturalHeight);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = canvas.getContext('2d');
          if (!context) {
            reject(new Error('Browser tidak dapat memproses foto ini.'));
            return;
          }
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          } catch (_) {
            reject(new Error('Foto tidak dapat dikompres. Coba pilih gambar lain.'));
          }
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  document.querySelector('#menu-edit-profile').addEventListener('click', openProfileEditor);
  document.querySelector('#akun-edit-avatar-btn').addEventListener('click', openProfileEditor);
  document.querySelector('#profile-edit-close').addEventListener('click', closeProfileEditor);
  document.querySelector('#profile-edit-cancel').addEventListener('click', closeProfileEditor);
  profileNameInput.addEventListener('input', () => {
    profileNameInput.setCustomValidity('');
    updateProfilePhotoPreview();
  });
  document.querySelector('#profile-pick-photo').addEventListener('click', () => profilePhotoInput.click());
  document.querySelector('#profile-remove-photo').addEventListener('click', () => {
    profilePhotoDraft = '';
    updateProfilePhotoPreview();
  });
  profilePhotoInput.addEventListener('change', async () => {
    const file = profilePhotoInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar untuk foto profil.');
      profilePhotoInput.value = '';
      return;
    }
    try {
      profilePhotoDraft = await resizeProfileImage(file);
      updateProfilePhotoPreview();
    } catch (error) {
      showToast(error.message || 'Foto profil gagal diproses.');
    } finally {
      profilePhotoInput.value = '';
    }
  });
  profileEditForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!currentUser) return;
    const name = profileNameInput.value.trim();
    if (!name) {
      profileNameInput.setCustomValidity('Nama lengkap wajib diisi.');
      profileNameInput.reportValidity();
      return;
    }
    profileNameInput.setCustomValidity('');
    const updatedUser = { ...currentUser, name, photo: profilePhotoDraft };
    try {
      saveUserAndAccount(updatedUser);
    } catch (_) {
      showToast('Profil gagal disimpan. Periksa ruang penyimpanan browser lalu coba lagi.');
      return;
    }
    currentUser = updatedUser;
    renderAuthState();
    renderAkun();
    closeProfileEditor();
    showToast('Profil berhasil diperbarui.');
  });

  document.querySelector('#menu-invoice-history').addEventListener('click', () => {
    switchTab('sewa');
  });
  document.querySelector('#menu-payment-method').addEventListener('click', () => {
    showToast('Mendukung QRIS, Transfer Bank, & E-Wallet.');
  });
  document.querySelector('#menu-help-center').addEventListener('click', () => {
    showToast('Hubungi bantuan PintuKos via email support@pintukos.id');
  });

  // =========================================================
  // AUTH & MODAL LOGIN / DAFTAR
  // =========================================================
  const authArea = document.querySelector('#dash-auth-area');
  const loginDialog = document.querySelector('#dash-login-dialog');
  const authForm = document.querySelector('#dash-auth-form');
  const authModeInput = document.querySelector('#dash-auth-mode');
  const authRoleInput = document.querySelector('#dash-auth-role');
  const regNameField = document.querySelector('#dash-register-name-field');
  const regNameInput = document.querySelector('#dash-register-name');
  const authEmailInput = document.querySelector('#dash-auth-email');
  const authPasswordInput = document.querySelector('#dash-auth-password');
  const authSubmitBtn = document.querySelector('#dash-auth-submit');
  const authSwitchEl = document.querySelector('#dash-auth-switch');
  const loginEyebrowEl = document.querySelector('#dash-login-eyebrow');
  const loginTitleEl = document.querySelector('#dash-login-title');
  const loginSubtitleEl = document.querySelector('#dash-login-subtitle');
  const forgotBtn = document.querySelector('#dash-forgot-btn');
  const feedbackEl = document.querySelector('#dash-auth-feedback');

  function logoutUser() {
    currentUser = null;
    chats = {};
    activeChatKosId = null;
    document.body.classList.remove('is-logged-in');
    try { localStorage.removeItem(USER_KEY); } catch (_) {}
    renderAuthState();
    renderAkun();
    updateBadgesAndStats();
    if (!panels.chat.hidden) renderChatRoom();
    showToast('Anda telah keluar dari akun.');
  }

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

    document.querySelectorAll('#dash-login-dialog .role-switch-btn').forEach((btn) => {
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
      ? `Sudah punya akun ${roleLower}? <button class="login-inline-link" type="button" id="dash-auth-toggle-btn">Masuk sekarang</button>`
      : `Belum punya akun ${roleLower}? <button class="login-inline-link" type="button" id="dash-auth-toggle-btn">Daftar sekarang</button>`;
  }

  function renderAuthState() {
    const noticeCard = document.querySelector('#dash-auth-notice');
    const sidebarAuthArea = document.querySelector('#sidebar-auth-area');

    if (currentUser) {
      document.body.classList.add('is-logged-in');
      if (noticeCard) noticeCard.hidden = true;
      authArea.innerHTML = `
        <button class="header-avatar-btn" type="button" id="mobile-header-avatar" aria-label="Buka Akun"></button>
      `;
      const headerAvatar = document.querySelector('#mobile-header-avatar');
      renderUserAvatar(headerAvatar, currentUser);
      headerAvatar.setAttribute('aria-label', `Buka Akun ${currentUser.name || ''}`.trim());
      headerAvatar.addEventListener('click', () => switchTab('akun'));

      if (sidebarAuthArea) {
        sidebarAuthArea.innerHTML = `
          <div class="sidebar-user-row">
            <button class="sidebar-user-trigger" type="button" id="sidebar-account-btn" title="Akun">
              <span class="sidebar-user-avatar" aria-hidden="true"></span>
              <span class="sidebar-user-meta">
                <strong id="sidebar-account-name"></strong>
                <small>Pencari Kos</small>
              </span>
            </button>
            <button class="sidebar-logout-icon" type="button" id="sidebar-logout-btn" aria-label="Keluar dari akun" title="Keluar">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        `;
        const sidebarAvatar = sidebarAuthArea.querySelector('.sidebar-user-avatar');
        const sidebarName = sidebarAuthArea.querySelector('#sidebar-account-name');
        renderUserAvatar(sidebarAvatar, currentUser);
        sidebarName.textContent = currentUser.name || 'Pengguna PintuKos';
        sidebarAuthArea.querySelector('#sidebar-account-btn').title = currentUser.name || 'Akun';
        document.querySelector('#sidebar-account-btn').addEventListener('click', () => switchTab('akun'));
        document.querySelector('#sidebar-logout-btn').addEventListener('click', logoutUser);
      }
    } else {
      document.body.classList.remove('is-logged-in');
      if (noticeCard) noticeCard.hidden = false;
      authArea.innerHTML = `<button class="dash-login-btn" type="button" id="dash-open-login" data-guest-only>Masuk</button>`;
      document.querySelector('#dash-open-login').addEventListener('click', () => openAuthModal('login', 'Pencari Kos'));

      if (sidebarAuthArea) {
        sidebarAuthArea.innerHTML = `
          <button class="sidebar-auth-btn" type="button" id="sidebar-open-login" title="Masuk / Daftar">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="sidebar-label">Masuk / Daftar</span>
          </button>
        `;
        document.querySelector('#sidebar-open-login').addEventListener('click', () => openAuthModal('login', 'Pencari Kos'));
      }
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

  async function finalizeLogin(userObj) {
    currentUser = userObj;
    try { saveUserAndAccount(currentUser); } catch (_) {}
    try {
      chats = localStorage.getItem(CHATS_USER_KEY) === currentUser.email
        ? getStoredChats(JSON.parse(localStorage.getItem(CHATS_KEY) || 'null'))
        : {};
    } catch (_) {
      chats = {};
    }
    renderAuthState();
    renderAkun();
    renderKosGrid();
    if (!panels.wishlist.hidden) renderWishlist();
    closeAuthModal();
    await syncFromTurso();
    if (!panels.wishlist.hidden) renderWishlist();
    showToast(`Selamat datang, ${currentUser.name}!`);

    if (pendingDashAction) {
      const act = pendingDashAction;
      pendingDashAction = null;
      if (act.type === 'chat-message') {
        sendChatMessage(act.text);
      } else if (act.type === 'open-chat') {
        openChatForKos(act.kosId);
      } else if (act.type === 'save-favorite' && !favorites.has(act.kosId)) {
        toggleKosFavorite(act.kosId);
      } else if (act.type === 'go-detail') {
        window.location.href = `detail.html?kos=${encodeURIComponent(act.kosId)}`;
      }
    }
  }

  document.querySelectorAll('#dash-login-dialog .role-switch-btn').forEach((btn) => {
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

  const noticeLoginBtn = document.querySelector('#notice-login-btn');
  if (noticeLoginBtn) {
    noticeLoginBtn.addEventListener('click', () => openAuthModal('login', 'Pencari Kos'));
  }

  const dashGoogleBtn = document.querySelector('#dash-google-login-btn');
  dashGoogleBtn.addEventListener('click', async () => {
    clearAuthFeedback();
    const role = authRoleInput.value;
    const user = { name: 'Satriaji', email: 'satriaji.google@gmail.com', role, provider: 'local' };
    if (role === 'Pemilik Kos') {
      try {
        saveUserAndAccount(user);
      } catch (_) {
        showAuthFeedback('Sesi tidak bisa disimpan. Coba aktifkan penyimpanan browser lalu ulangi.');
        return;
      }
      window.location.href = 'owner.html';
      return;
    }
    await finalizeLogin(user);
  });

  authSwitchEl.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'dash-auth-toggle-btn') {
      clearAuthFeedback();
      authModeInput.value = authModeInput.value === 'login' ? 'register' : 'login';
      updateModalUI();
    }
  });

  document.querySelector('#dash-login-dialog .login-dialog-close').addEventListener('click', () => {
    pendingDashAction = null;
    closeAuthModal();
  });

  document.querySelector('#dash-toggle-password').addEventListener('click', (e) => {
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

    if (role === 'Pemilik Kos' || isAdminLogin) {
      try {
        saveUserAndAccount(user);
      } catch (_) {
        showAuthFeedback('Sesi tidak bisa disimpan. Coba aktifkan penyimpanan browser lalu ulangi.');
        return;
      }
      window.location.href = isAdminLogin ? 'admin.html' : 'owner.html';
      return;
    }

    await finalizeLogin(user);
  });

  // =========================================================
  // INISIALISASI HALAMAN
  // =========================================================
  loadLocalState();
  renderAuthState();
  updateBadgesAndStats();
  renderKosGrid();

  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab');
  const initialKos = urlParams.get('kos');
  if (initialTab === 'chat' && !initialKos) activeChatKosId = null;
  if (currentUser && initialKos && KOS_DATA.some((k) => k.id === initialKos)) {
    activeChatKosId = initialKos;
    if (!Array.isArray(chats[initialKos])) chats[initialKos] = [];
    document.querySelector('.chat-shell')?.classList.add('is-room-open');
    saveLocalAll();
  }
  if (initialTab) {
    switchTab(initialTab);
  } else {
    renderChatRoom();
  }

  syncFromTurso();
})();