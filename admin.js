(() => {
  'use strict';

  const USER_KEY = 'pintukos_user';
  const USERS_KEY = 'pintukos_users';
  const KOS_KEY = 'pintukos_kos_list';
  const BOOKINGS_KEY = 'pintukos_bookings';
  const ADMIN_CHATS_KEY = 'pintukos_admin_chats';
  const COLLAPSED_KEY = 'pintukos_sidebar_collapsed';
  const user = readCurrentUser();

  if (!user || user.role !== 'Admin') {
    window.location.replace('index.html');
    return;
  }

  let users = readArray(USERS_KEY);
  let kosList = readArray(KOS_KEY);
  let bookings = readArray(BOOKINGS_KEY);
  let adminChats = readObject(ADMIN_CHATS_KEY);
  let activeChatEmail = null;
  let toastTimer;

  const activeEmail = String(user.email || '').toLowerCase();
  if (!users.some((account) => String(account.email || '').toLowerCase() === activeEmail)) {
    users.push({
      name: user.name || 'Admin PintuKos',
      email: activeEmail,
      role: 'Admin',
      provider: user.provider || 'local'
    });
    writeJson(USERS_KEY, users);
  }

  const titles = {
    ringkasan: 'Ringkasan',
    kos: 'Kelola Kos',
    pengguna: 'Pengguna',
    chat: 'Chat Bantuan',
    transaksi: 'Transaksi',
    akun: 'Akun'
  };

  function readCurrentUser() {
    try {
      const current = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      return current && typeof current === 'object' ? current : null;
    } catch (_) {
      return null;
    }
  }

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value)
        ? value.filter((item) => item && typeof item === 'object')
        : [];
    } catch (_) {
      return [];
    }
  }

  function readObject(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (_) {
      return {};
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      showToast('Perubahan tidak tersimpan. Periksa ruang penyimpanan browser.');
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  function showToast(message) {
    const toast = document.querySelector('#admin-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function formatPrice(value) {
    return `Rp${new Intl.NumberFormat('id-ID').format(Number(value) || 0)}`;
  }

  function nowTimeLabel() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function dateLabel(value) {
    if (!value) return 'Belum diatur';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return escapeHtml(value);
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }

  function kosStatus(kos) {
    if (kos.verified === true || /disetujui|terverifikasi|approved/i.test(kos.status || kos.verificationStatus || '')) {
      return 'Disetujui';
    }
    return kos.status || kos.verificationStatus || 'Menunggu Verifikasi';
  }

  function isApproved(kos) {
    return kosStatus(kos) === 'Disetujui';
  }

  function renderSummary() {
    const roleCount = (role) => users.filter((item) => item.role === role).length;
    document.querySelector('#admin-stat-seekers').textContent = roleCount('Pencari Kos');
    document.querySelector('#admin-stat-owners').textContent = roleCount('Pemilik Kos');
    document.querySelector('#admin-stat-kos').textContent = kosList.length;
    document.querySelector('#admin-stat-bookings').textContent = bookings.length;
    const pending = kosList.filter((kos) => !isApproved(kos));
    const list = document.querySelector('#admin-pending-list');
    list.innerHTML = pending.length
      ? pending.map((kos) => kosCard(kos, true)).join('')
      : '<div class="admin-empty">Tidak ada kos yang menunggu verifikasi.</div>';
  }

  function kosCard(kos, compact) {
    const status = kosStatus(kos);
    return `
      <article class="admin-list-card" data-kos-id="${escapeHtml(kos.id)}">
        <div class="admin-list-main">
          <h3>${escapeHtml(kos.name || 'Kos tanpa nama')}</h3>
          <p>${escapeHtml(kos.address || kos.location || 'Alamat belum tersedia')} · ${escapeHtml(kos.ownerEmail || 'Pemilik belum tercatat')}</p>
          <div class="admin-list-meta">
            <span>${formatPrice(kos.price)} / bulan</span>
            <span>·</span>
            <span>${Number(kos.totalRooms || kos.roomsLeft || kos.rooms) || 0} kamar</span>
            <span class="admin-status ${isApproved(kos) ? 'is-approved' : 'is-pending'}">${escapeHtml(status)}</span>
          </div>
        </div>
        <div class="admin-card-actions">
          ${isApproved(kos) ? '' : `<button class="admin-button" type="button" data-approve-kos>${compact ? 'Verifikasi' : 'Setujui / Verifikasi'}</button>`}
          <button class="admin-button admin-button-secondary" type="button" data-delete-kos>Hapus</button>
        </div>
      </article>
    `;
  }

  function renderKos() {
    const filter = document.querySelector('#admin-kos-filter').value;
    const visible = kosList.filter((kos) => filter === 'semua' || (filter === 'disetujui' ? isApproved(kos) : !isApproved(kos)));
    document.querySelector('#admin-kos-list').innerHTML = visible.length
      ? visible.map((kos) => kosCard(kos, false)).join('')
      : '<div class="admin-empty">Belum ada kos pada status ini.</div>';
  }

  function renderUsers() {
    const filter = document.querySelector('#admin-user-filter').value;
    const visible = users.filter((account) => filter === 'semua' || account.role === filter);
    document.querySelector('#admin-user-list').innerHTML = visible.length ? visible.map((account) => {
      const active = String(account.email || '').toLowerCase() === activeEmail;
      return `
        <article class="admin-list-card" data-user-email="${escapeHtml(account.email)}">
          <div class="admin-list-main">
            <h3>${escapeHtml(account.name || 'Pengguna')}</h3>
            <p>${escapeHtml(account.email || 'Email tidak tersedia')}</p>
            <div class="admin-list-meta">
              <span class="admin-status is-muted">${escapeHtml(account.role || 'Peran belum diatur')}</span>
              ${active ? '<span>Akun aktif</span>' : ''}
            </div>
          </div>
          <div class="admin-card-actions">
            ${active ? '' : `<button class="admin-button admin-button-secondary" type="button" data-chat-user="${escapeHtml(account.email)}">Chat</button>`}
            <button class="admin-button admin-button-secondary" type="button" data-delete-user ${active ? 'disabled title="Akun yang sedang digunakan tidak dapat dihapus"' : ''}>Hapus Akun</button>
          </div>
        </article>`;
    }).join('') : '<div class="admin-empty">Belum ada akun untuk filter ini.</div>';
  }

  function updateChatBadge() {
    const threads = Object.values(adminChats).filter((item) => item && typeof item === 'object');
    const unreadTotal = threads.reduce((sum, item) => sum + (Number(item.unreadByAdmin) || 0), 0);
    const badgeEl = document.querySelector('#admin-chat-badge');
    if (badgeEl) badgeEl.textContent = String(unreadTotal || threads.length);
  }

  function renderChatList() {
    const threads = Object.values(adminChats).filter((item) => item && typeof item === 'object');
    document.querySelector('#admin-chat-total').textContent = `${threads.length} obrolan`;
    updateChatBadge();

    const listEl = document.querySelector('#admin-chat-list');
    if (!threads.length) {
      listEl.innerHTML = '<div class="admin-empty">Belum ada pesan masuk dari pencari kos atau pemilik kos. Klik <strong>+ Mulai Chat</strong> untuk menghubungi pengguna.</div>';
      return;
    }

    listEl.innerHTML = threads.map((thread) => {
      const email = String(thread.userEmail || '').toLowerCase();
      const isSelected = email === activeChatEmail;
      const messages = Array.isArray(thread.messages) ? thread.messages : [];
      const lastMsg = messages[messages.length - 1];
      const initial = (thread.userName || 'U').trim().charAt(0).toUpperCase();
      return `
        <button class="admin-chat-item ${isSelected ? 'is-active' : ''}" type="button" data-open-chat="${escapeHtml(email)}">
          <span class="admin-chat-avatar">${escapeHtml(initial)}</span>
          <span class="admin-chat-item-body">
            <span class="admin-chat-item-top">
              <strong>${escapeHtml(thread.userName || email)}</strong>
              <span class="admin-status is-muted">${escapeHtml(thread.userRole || 'Pengguna')}</span>
            </span>
            <p class="admin-chat-item-preview">${escapeHtml(lastMsg ? lastMsg.text : 'Belum ada isi pesan.')}</p>
          </span>
          ${thread.unreadByAdmin ? '<span class="admin-chat-unread-dot" aria-label="Pesan baru"></span>' : ''}
        </button>
      `;
    }).join('');
  }

  function renderActiveChatRoom() {
    const shell = document.querySelector('#admin-chat-shell');
    const placeholder = document.querySelector('#admin-chat-placeholder');
    const room = document.querySelector('#admin-chat-room');

    if (!activeChatEmail || !adminChats[activeChatEmail]) {
      shell.classList.remove('is-chat-open');
      placeholder.hidden = false;
      room.hidden = true;
      return;
    }

    const thread = adminChats[activeChatEmail];
    if (thread.unreadByAdmin) {
      thread.unreadByAdmin = 0;
      writeJson(ADMIN_CHATS_KEY, adminChats);
      renderChatList();
    }

    shell.classList.add('is-chat-open');
    placeholder.hidden = true;
    room.hidden = false;

    const initial = (thread.userName || 'U').trim().charAt(0).toUpperCase();
    document.querySelector('#admin-chat-avatar').textContent = initial;
    document.querySelector('#admin-chat-user-name').textContent = thread.userName || thread.userEmail;
    document.querySelector('#admin-chat-user-meta').textContent = `${thread.userRole || 'Pengguna'} · ${thread.userEmail}`;

    const messages = Array.isArray(thread.messages) ? thread.messages : [];
    const box = document.querySelector('#admin-chat-messages');
    box.innerHTML = messages.length
      ? messages.map((m) => `
          <div class="admin-bubble ${m.sender === 'admin' ? 'is-admin' : 'is-user'}">
            <span>${escapeHtml(m.text)}</span>
            <time>${escapeHtml(m.time || '')}</time>
          </div>
        `).join('')
      : '<div class="admin-empty">Mulai percakapan dengan mengirim pesan di bawah.</div>';
    box.scrollTop = box.scrollHeight;
  }

  function openOrCreateChat(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return;
    const foundUser = users.find((u) => String(u.email || '').toLowerCase() === normalized);
    if (!adminChats[normalized]) {
      adminChats[normalized] = {
        userEmail: normalized,
        userName: foundUser?.name || normalized.split('@')[0],
        userRole: foundUser?.role || 'Pengguna',
        unreadByAdmin: 0,
        messages: []
      };
      writeJson(ADMIN_CHATS_KEY, adminChats);
    }
    activeChatEmail = normalized;
    showPanel('chat');
    renderChatList();
    renderActiveChatRoom();
  }

  function sendAdminMessage(text) {
    const clean = String(text || '').trim();
    if (!clean || !activeChatEmail || !adminChats[activeChatEmail]) return;
    adminChats[activeChatEmail].messages.push({
      sender: 'admin',
      text: clean,
      time: nowTimeLabel()
    });
    adminChats[activeChatEmail].unreadByUser = (Number(adminChats[activeChatEmail].unreadByUser) || 0) + 1;
    writeJson(ADMIN_CHATS_KEY, adminChats);
    renderChatList();
    renderActiveChatRoom();
  }

  function paymentLabel(booking) {
    const paymentStatus = String(booking.paymentStatus || booking.status || '');
    if (/lunas/i.test(paymentStatus) && !/dp/i.test(paymentStatus)) return 'Lunas';
    if (/dp/i.test(paymentStatus) || (booking.paid && /dp/i.test(booking.status || ''))) return 'DP 30%';
    if (booking.paid) return 'Lunas';
    return 'Menunggu DP 30%';
  }

  function renderBookings() {
    const list = document.querySelector('#admin-booking-list');
    list.innerHTML = bookings.length ? bookings.map((booking) => {
      const payment = paymentLabel(booking);
      return `
        <article class="admin-list-card">
          <div class="admin-list-main">
            <h3>${escapeHtml(booking.kosName || 'Kos')} · ${escapeHtml(booking.tenantName || booking.userName || 'Penyewa')}</h3>
            <p>${escapeHtml(booking.tenantEmail || '')} · Booking ${escapeHtml(booking.id || '-')}</p>
            <div class="admin-list-meta">
              <span class="admin-status ${payment === 'Lunas' ? 'is-paid' : payment === 'DP 30%' ? 'is-approved' : 'is-pending'}">${payment}</span>
              <span>Masuk: ${dateLabel(booking.tanggal_masuk || booking.startDate)}</span>
              <span>Keluar: ${dateLabel(booking.tanggal_keluar)}</span>
              <span>Total: ${formatPrice(booking.total)}</span>
            </div>
          </div>
        </article>`;
    }).join('') : '<div class="admin-empty">Belum ada transaksi booking.</div>';
  }

  function renderIdentity() {
    const name = user.name || 'Admin PintuKos';
    const initial = name.trim().charAt(0).toUpperCase() || 'A';
    const mobileAvatar = document.querySelector('#admin-mobile-avatar');
    if (mobileAvatar) mobileAvatar.textContent = initial;
    document.querySelector('#admin-sidebar-name').textContent = name;
    document.querySelector('#admin-sidebar-initial').textContent = initial;
    document.querySelector('#admin-profile-name').textContent = name;
    document.querySelector('#admin-profile-email').textContent = user.email || '-';
    document.querySelector('#admin-profile-initial').textContent = initial;
  }

  function showPanel(tab) {
    const target = Object.prototype.hasOwnProperty.call(titles, tab) ? tab : 'ringkasan';
    document.querySelectorAll('[data-admin-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.adminPanel !== target;
    });
    document.querySelectorAll('[data-admin-tab]').forEach((button) => {
      const active = button.dataset.adminTab === target;
      button.classList.toggle('is-active', active);
    });
    document.querySelector('#admin-page-title').textContent = titles[target];
    if (target === 'kos') renderKos();
    if (target === 'pengguna') renderUsers();
    if (target === 'chat') {
      renderChatList();
      renderActiveChatRoom();
    }
    if (target === 'transaksi') renderBookings();
  }

  function refresh() {
    users = readArray(USERS_KEY);
    kosList = readArray(KOS_KEY);
    bookings = readArray(BOOKINGS_KEY);
    adminChats = readObject(ADMIN_CHATS_KEY);
    renderSummary();
    renderKos();
    renderUsers();
    renderChatList();
    renderBookings();
  }

  function logoutAdmin() {
    try {
      localStorage.removeItem(USER_KEY);
      window.location.href = 'index.html';
    } catch (_) {
      showToast('Tidak bisa keluar. Coba muat ulang halaman.');
    }
  }

  function handleKosAction(event) {
    const card = event.target.closest('[data-kos-id]');
    if (!card) return;
    const kos = kosList.find((item) => String(item.id) === card.dataset.kosId);
    if (!kos) return;
    if (event.target.closest('[data-approve-kos]')) {
      kos.status = 'Disetujui';
      kos.verified = true;
      if (writeJson(KOS_KEY, kosList)) {
        refresh();
        showToast('Kos berhasil diverifikasi.');
      }
    } else if (event.target.closest('[data-delete-kos]') && window.confirm(`Hapus ${kos.name || 'kos ini'}?`)) {
      kosList = kosList.filter((item) => String(item.id) !== card.dataset.kosId);
      if (writeJson(KOS_KEY, kosList)) {
        refresh();
        showToast('Data kos berhasil dihapus.');
      }
    }
  }

  // Binding langsung pada setiap tombol tab di Sidebar Desktop & Bottom Navbar HP
  document.querySelectorAll('[data-admin-tab]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const targetTab = button.dataset.adminTab;
      if (targetTab === 'chat') activeChatEmail = null;
      showPanel(targetTab);
    });
  });

  document.querySelector('#admin-mobile-avatar')?.addEventListener('click', () => showPanel('akun'));
  document.querySelector('#admin-sidebar-account')?.addEventListener('click', () => showPanel('akun'));
  document.querySelector('#admin-sidebar-logout')?.addEventListener('click', logoutAdmin);
  document.querySelector('#admin-logout')?.addEventListener('click', logoutAdmin);

  document.querySelector('#admin-kos-filter').addEventListener('change', renderKos);
  document.querySelector('#admin-user-filter').addEventListener('change', renderUsers);
  document.querySelector('#admin-kos-list').addEventListener('click', handleKosAction);
  document.querySelector('#admin-pending-list').addEventListener('click', handleKosAction);

  document.querySelector('#admin-user-list').addEventListener('click', (event) => {
    const chatBtn = event.target.closest('[data-chat-user]');
    if (chatBtn) {
      openOrCreateChat(chatBtn.dataset.chatUser);
      return;
    }
    const button = event.target.closest('[data-delete-user]');
    const card = event.target.closest('[data-user-email]');
    if (!button || button.disabled || !card || !window.confirm(`Hapus akun ${card.dataset.userEmail}?`)) return;
    users = users.filter((account) => String(account.email || '').toLowerCase() !== card.dataset.userEmail.toLowerCase());
    if (writeJson(USERS_KEY, users)) {
      refresh();
      showToast('Akun berhasil dihapus.');
    }
  });

  // Event Chat Admin
  document.querySelector('#admin-chat-list').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-open-chat]');
    if (!btn) return;
    activeChatEmail = btn.dataset.openChat;
    renderChatList();
    renderActiveChatRoom();
  });

  document.querySelector('#admin-chat-back').addEventListener('click', () => {
    activeChatEmail = null;
    renderChatList();
    renderActiveChatRoom();
  });

  document.querySelector('#admin-chat-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.querySelector('#admin-chat-input');
    sendAdminMessage(input.value);
    input.value = '';
  });

  document.querySelectorAll('[data-admin-quick-reply]').forEach((btn) => {
    btn.addEventListener('click', () => sendAdminMessage(btn.dataset.adminQuickReply));
  });

  const newChatDialog = document.querySelector('#admin-new-chat-dialog');
  document.querySelector('#admin-new-chat-btn').addEventListener('click', () => {
    const nonAdmins = users.filter((u) => u.role !== 'Admin');
    if (!nonAdmins.length) {
      showToast('Belum ada akun Pencari Kos atau Pemilik Kos yang terdaftar.');
      return;
    }
    const select = document.querySelector('#admin-new-chat-select');
    select.innerHTML = nonAdmins.map((u) => `<option value="${escapeHtml(u.email)}">${escapeHtml(u.name || u.email)} (${escapeHtml(u.role)})</option>`).join('');
    if (typeof newChatDialog.showModal === 'function') newChatDialog.showModal();
    else newChatDialog.setAttribute('open', '');
  });

  document.querySelector('#admin-new-chat-close').addEventListener('click', () => {
    if (typeof newChatDialog.close === 'function') newChatDialog.close();
    else newChatDialog.removeAttribute('open');
  });

  document.querySelector('#admin-new-chat-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const selectedEmail = document.querySelector('#admin-new-chat-select').value;
    if (typeof newChatDialog.close === 'function') newChatDialog.close();
    else newChatDialog.removeAttribute('open');
    openOrCreateChat(selectedEmail);
  });

  // Sidebar Collapse Toggle
  function syncSidebarState(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    const toggle = document.querySelector('#admin-sidebar-toggle');
    const brand = document.querySelector('#admin-sidebar-brand');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', collapsed ? 'Buka sidebar' : 'Ciutkan sidebar');
    brand.title = collapsed ? 'Buka Sidebar' : 'PintuKos';
    brand.setAttribute('aria-label', collapsed ? 'Buka Sidebar' : 'PintuKos');
  }

  document.querySelector('#admin-sidebar-toggle').addEventListener('click', () => {
    const collapsed = !document.body.classList.contains('sidebar-collapsed');
    syncSidebarState(collapsed);
    try { localStorage.setItem(COLLAPSED_KEY, String(collapsed)); } catch (_) {}
  });

  document.querySelector('#admin-sidebar-brand').addEventListener('click', (event) => {
    if (!document.body.classList.contains('sidebar-collapsed')) return;
    event.preventDefault();
    syncSidebarState(false);
    try { localStorage.setItem(COLLAPSED_KEY, 'false'); } catch (_) {}
  });

  // Sinkronkan real-time jika ada perubahan data dari tab lain
  window.addEventListener('storage', (event) => {
    if ([USERS_KEY, KOS_KEY, BOOKINGS_KEY, ADMIN_CHATS_KEY].includes(event.key)) {
      refresh();
      if (activeChatEmail) renderActiveChatRoom();
    }
  });

  try {
    syncSidebarState(localStorage.getItem(COLLAPSED_KEY) === 'true');
  } catch (_) {}

  renderIdentity();
  refresh();
  showPanel('ringkasan');
})();