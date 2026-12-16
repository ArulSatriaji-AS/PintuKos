import { validateChatMessage } from './chat-validation.js';

(() => {
  'use strict';

  const USER_KEY = 'pintukos_user';
  const USERS_KEY = 'pintukos_users';
  const KOS_KEY = 'pintukos_kos_list';
  const BOOKINGS_KEY = 'pintukos_bookings';
  const CHATS_KEY = 'pintukos_chats';
  const COLLAPSED_KEY = 'pintukos_sidebar_collapsed';
  const LEGACY_COLLAPSED_KEY = 'pintukos_owner_sidebar_collapsed';
  const PROFILE_KEY = 'pintukos_owner_profile_';
  const user = readStoredUser();

  if (!user || user.role !== 'Pemilik Kos') {
    window.location.replace(user?.role === 'Admin' ? 'admin.html' : 'index.html');
    return;
  }

  const toast = document.querySelector('#owner-toast');
  let properties = readArray(KOS_KEY);
  let bookings = readArray(BOOKINGS_KEY);
  let chats = readObject(CHATS_KEY);
  let activeTab = 'ringkasan';
  let bookingFilter = 'baru';
  let activeChatKosId = '';
  let toastTimer;

  // Event delegation dipasang paling awal agar semua tombol navigasi selalu merespons klik
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const tabButton = target.closest('[data-owner-tab]');
    if (tabButton) {
      event.preventDefault();
      showPanel(tabButton.dataset.ownerTab);
      return;
    }

    const filterButton = target.closest('[data-booking-filter]');
    if (filterButton) {
      event.preventDefault();
      bookingFilter = filterButton.dataset.bookingFilter || 'baru';
      document.querySelectorAll('[data-booking-filter]').forEach((tab) => {
        const selected = tab === filterButton;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', String(selected));
      });
      renderBookings();
      return;
    }

    const logoutButton = target.closest('[data-owner-logout]');
    if (logoutButton) {
      event.preventDefault();
      try {
        localStorage.removeItem(USER_KEY);
        window.location.href = 'index.html';
      } catch (_) {
        showToast('Tidak bisa keluar. Coba muat ulang halaman.');
      }
      return;
    }

    const toggleButton = target.closest('#owner-sidebar-toggle');
    if (toggleButton) {
      event.preventDefault();
      const collapsed = document.body.classList.toggle('owner-sidebar-collapsed');
      toggleButton.setAttribute('aria-expanded', String(!collapsed));
      toggleButton.setAttribute('aria-label', collapsed ? 'Buka menu' : 'Ciutkan menu');
      try {
        localStorage.setItem(COLLAPSED_KEY, String(collapsed));
        localStorage.setItem(LEGACY_COLLAPSED_KEY, String(collapsed));
      } catch (_) {}
      return;
    }

    const logoLink = target.closest('#owner-sidebar-logo, #owner-mobile-logo');
    if (logoLink) {
      event.preventDefault();
      const sidebarToggle = document.querySelector('#owner-sidebar-toggle');
      if (window.innerWidth >= 1024 && document.body.classList.contains('owner-sidebar-collapsed')) {
        document.body.classList.remove('owner-sidebar-collapsed');
        sidebarToggle?.setAttribute('aria-expanded', 'true');
        try {
          localStorage.setItem(COLLAPSED_KEY, 'false');
          localStorage.setItem(LEGACY_COLLAPSED_KEY, 'false');
        } catch (_) {}
      } else {
        showPanel('ringkasan');
      }
    }
  });

  try {
    const accounts = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const normalizedEmail = String(user.email || '').trim().toLowerCase();
    const account = { name: user.name, email: normalizedEmail, role: user.role, provider: user.provider || 'local' };
    const index = accounts.findIndex((item) => String(item?.email || '').toLowerCase() === normalizedEmail);
    if (index >= 0) accounts[index] = { ...accounts[index], ...account };
    else accounts.push(account);
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch (_) {}

  function readStoredUser() {
    try {
      const current = JSON.parse(localStorage.getItem('pintukos_user') || 'null');
      return current && typeof current === 'object' ? current : null;
    } catch (_) {
      return null;
    }
  }

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(value)) return value.filter((item) => item && typeof item === 'object');
      showToast(`Data ${key} formatnya tidak sesuai. Periksa penyimpanan browser.`);
    } catch (_) {
      showToast(`Data ${key} tidak bisa dibaca dari penyimpanan browser.`);
    }
    return [];
  }

  function readObject(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      if (value && typeof value === 'object' && !Array.isArray(value)) return value;
      showToast(`Data ${key} formatnya tidak sesuai. Periksa penyimpanan browser.`);
    } catch (_) {
      showToast(`Data ${key} tidak bisa dibaca dari penyimpanan browser.`);
    }
    return {};
  }

  function writeStored(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      showToast(key === KOS_KEY
        ? 'Penyimpanan browser penuh. Coba kurangi ukuran atau jumlah foto dan video, lalu simpan kembali.'
        : 'Data belum tersimpan. Periksa ruang penyimpanan browser lalu coba lagi.');
      return false;
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function escapeHtml(value) {
    const map = {
      '&': '\u0026amp;',
      '<': '\u0026lt;',
      '>': '\u0026gt;',
      '"': '\u0026quot;',
      "'": '\u0026#39;'
    };
    return String(value ?? '').replace(/[&<>"']/g, (char) => map[char]);
  }

  function getInitial(name) {
    return String(name || 'P').trim().charAt(0).toUpperCase() || 'P';
  }

  function rupiah(value) {
    return `Rp${new Intl.NumberFormat('id-ID').format(Number(value) || 0)}`;
  }

  function dateLabel(value) {
    if (!value) return 'Belum diatur';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return 'Belum diatur';
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }

  function daysUntil(value) {
    const date = new Date(`${value || ''}T00:00:00`);
    if (Number.isNaN(date.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((date.getTime() - today.getTime()) / 86400000);
  }

  function isActiveBooking(booking) {
    if (!booking || typeof booking !== 'object') return false;
    return Boolean(booking.accepted || booking.paid || /aktif/i.test(booking.status || ''));
  }

  function getNewBookings() {
    return bookings.filter((booking) => !isActiveBooking(booking));
  }

  function showPanel(tab) {
    const validTabs = ['ringkasan', 'kos', 'penghuni', 'chat', 'akun'];
    activeTab = validTabs.includes(tab) ? tab : 'ringkasan';
    document.body.dataset.activeTab = activeTab;

    if (activeTab === 'chat') {
      activeChatKosId = '';
      document.querySelector('.owner-chat-layout')?.classList.remove('is-room-open');
    }

    document.querySelectorAll('[data-owner-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.ownerPanel !== activeTab;
    });

    document.querySelectorAll('[data-owner-tab]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.ownerTab === activeTab);
    });

    const copy = {
      ringkasan: ['Ringkasan', 'Semua kabar kosmu, ada di sini.'],
      kos: ['Kos Saya', 'Atur kamar yang tersedia dan informasi setiap kosmu.'],
      penghuni: ['Penghuni & Pengajuan', 'Lihat pengajuan baru dan sewa yang sedang berjalan.'],
      chat: ['Pesan', 'Balas pertanyaan calon penghuni dengan cepat.'],
      akun: ['Akun Saya', 'Periksa profil dan atur rekening penerima sewa.']
    };

    const pageTitle = document.querySelector('#owner-page-title');
    const pageSubtitle = document.querySelector('#owner-page-subtitle');
    if (pageTitle) pageTitle.textContent = copy[activeTab][0];
    if (pageSubtitle) pageSubtitle.textContent = copy[activeTab][1];

    if (activeTab === 'chat') renderChat();
    if (activeTab === 'penghuni') renderBookings();
    if (activeTab === 'kos') renderProperties();
  }

  function renderIdentity() {
    const name = user.name || 'Pemilik Kos';
    const initial = getInitial(name);
    const setText = (selector, text) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    };

    setText('#owner-greeting-name', name);
    setText('#owner-sidebar-name', name);
    setText('#owner-sidebar-initial', initial);
    setText('#owner-mobile-initial', initial);
    setText('#owner-profile-initial', initial);
    setText('#owner-profile-name', name);
    setText('#owner-profile-email', user.email || 'Email belum tersedia');

    try {
      const profile = JSON.parse(localStorage.getItem(`${PROFILE_KEY}${user.email || 'default'}`) || '{}');
      const input = document.querySelector('#owner-payment-details');
      if (input) input.value = profile.paymentDetails || '';
    } catch (_) {
      showToast('Data rekening tidak bisa dibaca. Isi ulang lalu simpan kembali.');
    }
  }

  function renderSummary() {
    const emptyRooms = ownedProperties().reduce((sum, property) => sum + Math.max(0, Number(property.roomsLeft) || 0), 0);
    const newBookings = getNewBookings();
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const income = bookings.reduce((sum, booking) => {
      const paidMonth = String(booking.paidAt || '').slice(0, 7);
      return booking.paid && paidMonth === month ? sum + (Number(booking.paymentAmount) || Number(booking.total) || 0) : sum;
    }, 0);

    const setText = (selector, text) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    };

    setText('#owner-stat-empty-rooms', String(emptyRooms));
    setText('#owner-stat-new-bookings', String(newBookings.length));
    setText('#owner-stat-income', rupiah(income));
    setText('#owner-booking-count', String(newBookings.length));
    setText('#owner-filter-new-count', String(newBookings.length));

    const reminders = [];
    newBookings.slice(0, 3).forEach((booking) => {
      reminders.push({
        title: `Pengajuan sewa baru dari ${booking.tenantName || 'calon penghuni'}`,
        detail: `${booking.kosName || 'Kos'} · ${booking.months || 1} bulan`,
        date: 'Perlu dicek',
        soon: false
      });
    });
    bookings.forEach((booking) => {
      if (!isActiveBooking(booking)) return;
      const days = daysUntil(booking.tanggal_keluar);
      if (days !== null && days >= 0 && days <= 14) {
        reminders.push({
          title: `${booking.tenantName || 'Penghuni'} segera selesai masa sewanya`,
          detail: `${booking.kosName || 'Kos'} · Keluar ${dateLabel(booking.tanggal_keluar)}`,
          date: days === 0 ? 'Hari ini' : `${days} hari lagi`,
          soon: true
        });
      }
    });

    const reminderList = document.querySelector('#owner-reminders');
    if (!reminderList) return;
    if (reminders.length === 0) {
      reminderList.innerHTML = '<div class="owner-empty-state">Belum ada pengingat. Nanti pengajuan dan tanggal keluar penghuni akan muncul di sini.</div>';
      return;
    }
    reminderList.innerHTML = reminders.slice(0, 6).map((reminder) => `
      <div class="owner-reminder-item ${reminder.soon ? 'is-soon' : ''}">
        <span class="owner-reminder-dot" aria-hidden="true"></span>
        <span class="owner-reminder-copy"><strong>${escapeHtml(reminder.title)}</strong><small>${escapeHtml(reminder.detail)}</small></span>
        <span class="owner-reminder-date">${escapeHtml(reminder.date)}</span>
      </div>
    `).join('');
  }

  function ownedProperties() {
    return properties.filter((property) => !property.ownerEmail || property.ownerEmail === user.email);
  }

  function renderProperties() {
    const list = document.querySelector('#owner-property-list');
    if (!list) return;
    const items = ownedProperties();
    if (items.length === 0) {
      list.innerHTML = '<div class="owner-empty-state">Belum ada kos yang ditambahkan. Tekan “Tambah Kos Baru” untuk mulai mengisi daftar kosmu.</div>';
      return;
    }
    list.innerHTML = items.map((property) => {
      const amenities = Array.isArray(property.amenities) ? property.amenities : [];
      return `
        <article class="owner-property-card" data-property-id="${escapeHtml(property.id)}">
          <div class="owner-property-main">
            <div class="owner-property-heading">
              <span class="owner-property-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3.5 10.5 12 3.5l8.5 7v9a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1v-9Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
                </svg>
              </span>
              <div><h3>${escapeHtml(property.name)}</h3><p>${escapeHtml(property.address || property.location || 'Alamat belum diisi')}</p></div>
            </div>
            <div class="owner-property-details">
              <span class="owner-detail-chip">${escapeHtml(property.type || 'Campur')}</span>
              <span class="owner-detail-chip">${rupiah(property.price)} / bulan</span>
              <span class="owner-detail-chip">${Number(property.totalRooms) || Number(property.rooms) || 0} kamar total</span>
            </div>
            <p class="owner-amenities">${amenities.length ? `Fasilitas: ${escapeHtml(amenities.join(', '))}` : 'Fasilitas belum ditambahkan'}</p>
          </div>
          <div class="owner-room-control">
            <span>Kamar kosong</span>
            <div class="owner-room-counter">
              <button type="button" data-room-change="-1" aria-label="Kurangi kamar kosong">−</button>
              <strong>${Math.max(0, Number(property.roomsLeft) || 0)}</strong>
              <button type="button" data-room-change="1" aria-label="Tambah kamar kosong">+</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-room-change]').forEach((button) => {
      button.addEventListener('click', () => {
        const card = button.closest('[data-property-id]');
        const property = properties.find((item) => item.id === card?.dataset.propertyId);
        if (!property) return;
        const maximum = Number(property.totalRooms) || Number(property.rooms) || Number.MAX_SAFE_INTEGER;
        const previousCount = Number(property.roomsLeft) || 0;
        const nextCount = Math.max(0, Math.min(maximum, (Number(property.roomsLeft) || 0) + Number(button.dataset.roomChange)));
        property.roomsLeft = nextCount;
        if (!writeStored(KOS_KEY, properties)) {
          property.roomsLeft = previousCount;
          return;
        }
        renderProperties();
        renderSummary();
        showToast('Jumlah kamar kosong sudah diperbarui.');
      });
    });
  }

  function renderBookings() {
    const list = document.querySelector('#owner-booking-list');
    if (!list) return;
    const rows = bookingFilter === 'baru' ? getNewBookings() : bookings.filter(isActiveBooking);
    if (rows.length === 0) {
      list.innerHTML = `<div class="owner-empty-state">${bookingFilter === 'baru' ? 'Belum ada pengajuan baru.' : 'Belum ada penghuni aktif.'}</div>`;
      return;
    }

    list.innerHTML = rows.map((booking) => {
      const active = isActiveBooking(booking);
      const status = booking.paid
        ? (/DP/i.test(booking.paymentStatus || booking.status || '') ? 'DP 30% tercatat' : 'Lunas')
        : (booking.accepted ? 'Diterima · menunggu pembayaran' : 'Pengajuan baru');
      const payment = booking.paid
        ? (/DP/i.test(booking.paymentStatus || booking.status || '') ? 'DP 30% sudah lunas' : 'Lunas')
        : 'Menunggu DP 30%';
      const tenantName = booking.tenantName || booking.userName || 'Calon penghuni';
      return `
        <article class="owner-booking-card" data-booking-id="${escapeHtml(booking.id)}">
          <div class="owner-booking-head">
            <div><h3 class="owner-tenant-name">${escapeHtml(tenantName)}</h3><p class="owner-tenant-meta">${escapeHtml(booking.kosName || 'Kos')} · ${escapeHtml(booking.tenantEmail || '')}</p></div>
            <span class="owner-status-pill ${active ? 'is-active' : ''}">${status}</span>
          </div>
          <div class="owner-booking-grid">
            <div><small>Durasi sewa</small><strong>${Number(booking.months) || 1} bulan</strong></div>
            <div><small>Pembayaran</small><strong>${payment}</strong></div>
            <div><small>Tanggal masuk</small><strong>${dateLabel(booking.tanggal_masuk || booking.startDate)}</strong></div>
            <div><small>Tanggal keluar</small><strong>${dateLabel(booking.tanggal_keluar)} · ${escapeHtml(countdownLabel(booking.tanggal_keluar))}</strong></div>
          </div>
          <div class="owner-booking-actions">
            ${!booking.accepted && !booking.paid ? '<button class="owner-button owner-button-primary" type="button" data-accept-booking>Terima Sewa</button>' : ''}
            ${!booking.paid ? '<button class="owner-button owner-button-secondary" type="button" data-confirm-payment>Konfirmasi Lunas</button>' : ''}
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-accept-booking]').forEach((button) => {
      button.addEventListener('click', () => {
        const booking = bookings.find((item) => String(item.id) === button.closest('[data-booking-id]')?.dataset.bookingId);
        if (!booking) return;
        booking.accepted = true;
        booking.acceptedAt = new Date().toISOString();
        booking.status = booking.paid ? booking.status : 'Diterima • Menunggu Pembayaran DP';
        const property = properties.find((item) => item.id === booking.kosId && (!item.ownerEmail || item.ownerEmail === user.email));
        if (property && Number(property.roomsLeft) > 0) property.roomsLeft = Number(property.roomsLeft) - 1;
        const savedBookings = writeStored(BOOKINGS_KEY, bookings);
        const savedProperties = property ? writeStored(KOS_KEY, properties) : true;
        if (savedBookings && savedProperties) {
          renderAll();
          showToast('Pengajuan diterima. Silakan atur pembayaran bersama penyewa.');
        }
      });
    });

    list.querySelectorAll('[data-confirm-payment]').forEach((button) => {
      button.addEventListener('click', () => {
        const booking = bookings.find((item) => String(item.id) === button.closest('[data-booking-id]')?.dataset.bookingId);
        if (!booking) return;
        booking.paid = true;
        booking.paymentStatus = 'Lunas';
        booking.status = 'Aktif / Lunas';
        booking.accepted = true;
        booking.paymentAmount = Number(booking.total) || 0;
        booking.paidAt = new Date().toISOString();
        if (writeStored(BOOKINGS_KEY, bookings)) {
          renderAll();
          showToast('Pembayaran ditandai lunas.');
        }
      });
    });
  }

  function countdownLabel(value) {
    const days = daysUntil(value);
    if (days === null) return 'tanggal belum ada';
    if (days < 0) return 'masa sewa selesai';
    if (days === 0) return 'hari ini';
    return `sisa ${days} hari`;
  }

  function renderChat() {
    const threadList = document.querySelector('#owner-chat-list');
    const room = document.querySelector('#owner-chat-room');
    const layout = document.querySelector('.owner-chat-layout');
    if (!threadList || !room) return;

    const threads = Object.entries(chats).filter(([, messages]) => Array.isArray(messages) && messages.length > 0);
    if (threads.length === 0) {
      threadList.innerHTML = '<div class="owner-chat-empty">Belum ada obrolan.<br>Pesan calon penghuni akan muncul di sini.</div>';
      activeChatKosId = '';
      room.innerHTML = `
        <div class="owner-chat-placeholder">
          <span class="owner-chat-placeholder-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H9.5L5 19.5V16A2.5 2.5 0 0 1 4.5 13.5v-7Z" stroke="currentColor" stroke-width="1.8"/>
            </svg>
          </span>
          <strong>Pilih obrolan calon penghuni</strong>
          <small>Percakapan dari pencari kos akan muncul di sini.</small>
        </div>
      `;
      layout?.classList.remove('is-room-open');
      return;
    }

    if (!threads.some(([kosId]) => kosId === activeChatKosId)) activeChatKosId = '';
    threadList.innerHTML = threads.map(([kosId, messages]) => {
      const lastMessage = messages[messages.length - 1] || {};
      const booking = bookings.find((item) => item.kosId === kosId);
      const firstCustomerMessage = messages.find((message) => message?.sender === 'user' && message.senderName);
      const label = firstCustomerMessage?.senderName || booking?.tenantName || booking?.userName || 'Calon penghuni';
      const preview = lastMessage.type === 'kos_card' ? lastMessage.text || 'Menanyakan detail kos' : lastMessage.text || 'Pesan baru';
      return `
        <button class="owner-chat-thread ${kosId === activeChatKosId ? 'is-active' : ''}" type="button" data-chat-kos="${escapeHtml(kosId)}">
          <span class="owner-chat-avatar">${escapeHtml(getInitial(label))}</span>
          <span class="owner-chat-thread-copy"><strong>${escapeHtml(label)}</strong><small>${escapeHtml(preview)}</small></span>
        </button>
      `;
    }).join('');

    threadList.querySelectorAll('[data-chat-kos]').forEach((button) => {
      button.addEventListener('click', () => {
        activeChatKosId = button.dataset.chatKos;
        layout?.classList.add('is-room-open');
        renderChat();
      });
    });

    const selected = threads.find(([kosId]) => kosId === activeChatKosId);
    if (!selected) {
      room.innerHTML = `
        <div class="owner-chat-placeholder">
          <span class="owner-chat-placeholder-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H9.5L5 19.5V16A2.5 2.5 0 0 1 4.5 13.5v-7Z" stroke="currentColor" stroke-width="1.8"/>
            </svg>
          </span>
          <strong>Pilih obrolan calon penghuni</strong>
          <small>Klik salah satu percakapan di sebelah kiri untuk melihat isi pesan.</small>
        </div>
      `;
      layout?.classList.remove('is-room-open');
      return;
    }

    const [kosId, messages] = selected;
    const booking = bookings.find((item) => item.kosId === kosId);
    const property = properties.find((item) => item.id === kosId);
    const openingCard = messages.find((message) => message?.type === 'kos_card' && message.kos);
    const kosName = openingCard?.kos?.name || booking?.kosName || property?.name || 'Kos';
    const firstCustomerMessage = messages.find((message) => message?.sender === 'user' && message.senderName);
    const tenantName = firstCustomerMessage?.senderName || booking?.tenantName || booking?.userName || 'Calon penghuni';

    room.innerHTML = `
      <div class="owner-chat-policy-banner" role="note">Demi keamanan transaksi, dilarang membagikan nomor WA/kontak atau menawar harga di chat. Seluruh booking wajib dilakukan melalui sistem PintuKos.</div>
      <div class="owner-chat-room-head">
        <button class="owner-chat-back" type="button" aria-label="Kembali ke daftar obrolan">←</button>
        <div><strong>${escapeHtml(tenantName)}</strong><small>${escapeHtml(kosName)}</small></div>
      </div>
      <div class="owner-chat-messages" id="owner-chat-messages">
        ${messages.map(renderOwnerMessage).join('')}
      </div>
      <div class="owner-quick-replies">
        <button type="button" data-owner-quick="Kamar masih tersedia, silakan ajukan sewa lewat PintuKos ya.">Kamar masih tersedia</button>
        <button type="button" data-owner-quick="Boleh, silakan kabari jadwal survei yang cocok ya.">Boleh survei</button>
        <button type="button" data-owner-quick="Terima kasih, kalau ada yang ingin ditanyakan silakan chat lagi ya.">Terima kasih</button>
      </div>
      <div class="owner-chat-policy-warning" id="owner-chat-policy-warning" role="alert" aria-live="assertive" hidden></div>
      <form class="owner-chat-form" id="owner-chat-form"><input name="message" type="text" placeholder="Tulis balasan..." autocomplete="off" required><button type="submit" aria-label="Kirim balasan">➤</button></form>
    `;

    const messagesBox = room.querySelector('#owner-chat-messages');
    if (messagesBox) messagesBox.scrollTop = messagesBox.scrollHeight;
    room.querySelector('.owner-chat-back')?.addEventListener('click', () => {
      activeChatKosId = '';
      layout?.classList.remove('is-room-open');
      renderChat();
    });
    room.querySelectorAll('[data-owner-quick]').forEach((button) => {
      button.addEventListener('click', () => sendOwnerMessage(button.dataset.ownerQuick));
    });
    const chatForm = room.querySelector('#owner-chat-form');
    const chatInput = chatForm?.querySelector('input[name="message"]');
    chatInput?.addEventListener('input', () => {
      const warning = room.querySelector('#owner-chat-policy-warning');
      warning.hidden = true;
    });
    chatForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = event.currentTarget.querySelector('input[name="message"]');
      if (sendOwnerMessage(input.value)) input.value = '';
    });
  }

  function renderOwnerMessage(message) {
    if (!message || typeof message !== 'object') return '';
    const ownerMessage = message.sender === 'owner';
    let content = escapeHtml(message.text || '');
    if (message.type === 'kos_card' && message.kos && typeof message.kos === 'object') {
      const kos = message.kos;
      const imagePath = String(kos.image || '');
      const image = imagePath.startsWith('assets/') || /^data:image\/(?:jpeg|png|webp);base64,/i.test(imagePath)
        ? imagePath
        : 'assets/PintuuKos_2.png';
      content = `
        <article class="owner-product-card">
          <img src="${escapeHtml(image)}" alt="Foto ${escapeHtml(kos.name || 'kos')}" loading="lazy">
          <div class="owner-product-card-details">
            <span>${escapeHtml(kos.type || 'Kos')}</span>
            <strong>${escapeHtml(kos.name || 'Kos')}</strong>
            <small>${escapeHtml(kos.location || '')}</small>
            <b>${rupiah(kos.price)} / bulan</b>
          </div>
        </article>
      `;
    }
    return `<div class="owner-chat-bubble ${ownerMessage ? 'is-owner' : ''}">${content}<time>${escapeHtml(message.time || '')}</time></div>`;
  }

  function sendOwnerMessage(value) {
    const text = String(value || '').trim();
    if (!text || !activeChatKosId) return false;
    const validation = validateChatMessage(text);
    const warning = document.querySelector('#owner-chat-policy-warning');
    if (!validation.valid) {
      warning.textContent = validation.message;
      warning.hidden = false;
      return false;
    }
    warning.hidden = true;
    if (!Array.isArray(chats[activeChatKosId])) chats[activeChatKosId] = [];
    chats[activeChatKosId].push({
      sender: 'owner',
      text,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
    });
    if (writeStored(CHATS_KEY, chats)) {
      renderChat();
      return true;
    }
    return false;
  }

  function renderAll() {
    renderProperties();
    renderBookings();
    renderSummary();
    if (activeTab === 'chat') renderChat();
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== BOOKINGS_KEY && event.key !== CHATS_KEY && event.key !== null) return;
    bookings = readArray(BOOKINGS_KEY);
    chats = readObject(CHATS_KEY);
    renderAll();
  });

  document.querySelector('#owner-payment-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const paymentDetails = document.querySelector('#owner-payment-details')?.value.trim() || '';
    const ok = writeStored(`${PROFILE_KEY}${user.email || 'default'}`, {
      ownerEmail: user.email || '',
      paymentDetails,
      updatedAt: new Date().toISOString()
    });
    if (ok) {
      const feedback = document.querySelector('#owner-payment-feedback');
      if (feedback) {
        feedback.textContent = 'Data rekening berhasil disimpan di browser ini.';
        feedback.hidden = false;
      }
      showToast('Data pembayaran sudah disimpan.');
    }
  });

  try {
    const savedCollapsed = localStorage.getItem(COLLAPSED_KEY);
    if (savedCollapsed === null) {
      const legacyCollapsed = localStorage.getItem(LEGACY_COLLAPSED_KEY);
      if (legacyCollapsed !== null) localStorage.setItem(COLLAPSED_KEY, legacyCollapsed);
    }
    document.body.classList.toggle('owner-sidebar-collapsed', localStorage.getItem(COLLAPSED_KEY) === 'true');
  } catch (_) {}

  renderIdentity();
  renderAll();
  const requestedTab = new URLSearchParams(window.location.search).get('tab');
  showPanel(requestedTab || 'ringkasan');
  if (new URLSearchParams(window.location.search).get('added') === '1') {
    showToast('Kos baru berhasil ditambahkan.');
    window.history.replaceState(null, '', 'owner.html?tab=kos');
  }
})();