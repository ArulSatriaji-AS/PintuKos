(() => {
  'use strict';

  const USER_KEY = 'pintukos_user';
  const USERS_KEY = 'pintukos_users';
  const KOS_KEY = 'pintukos_kos_list';
  const BOOKINGS_KEY = 'pintukos_bookings';
  const COLLAPSED_KEY = 'pintukos_sidebar_collapsed';
  const user = readCurrentUser();

  if (!user || user.role !== 'Admin') {
    window.location.replace('index.html');
    return;
  }

  let users = readArray(USERS_KEY);
  let kosList = readArray(KOS_KEY);
  let bookings = readArray(BOOKINGS_KEY);
  let toastTimer;
  const activeEmail = String(user.email || '').toLowerCase();
  if (!users.some((account) => String(account.email || '').toLowerCase() === activeEmail)) {
    users.push({ name: user.name || 'Admin PintuKos', email: activeEmail, role: 'Admin', provider: user.provider || 'local' });
    writeArray(USERS_KEY, users);
  }

  const titles = {
    ringkasan: 'Ringkasan',
    kos: 'Kelola Kos',
    pengguna: 'Pengguna',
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
      if (Array.isArray(value)) return value;
      showToast(`Data ${key} formatnya tidak sesuai.`);
    } catch (_) {
      showToast(`Data ${key} tidak bisa dibaca dari penyimpanan browser.`);
    }
    return [];
  }

  function writeArray(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      showToast('Perubahan tidak tersimpan. Periksa ruang penyimpanan browser lalu coba lagi.');
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function showToast(message) {
    const toast = document.querySelector('#admin-toast');
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function formatPrice(value) {
    return `Rp${new Intl.NumberFormat('id-ID').format(Number(value) || 0)}`;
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
    list.innerHTML = pending.length ? pending.map((kos) => kosCard(kos, true)).join('')
      : '<div class="admin-empty">Tidak ada kos yang menunggu verifikasi.</div>';
  }

  function kosCard(kos, compact) {
    const status = kosStatus(kos);
    return `
      <article class="admin-list-card" data-kos-id="${escapeHtml(kos.id)}">
        <div class="admin-list-main">
          <h3>${escapeHtml(kos.name || 'Kos tanpa nama')}</h3>
          <p>${escapeHtml(kos.address || kos.location || 'Alamat belum tersedia')} · ${escapeHtml(kos.ownerEmail || 'Pemilik belum tercatat')}</p>
          <div class="admin-list-meta"><span>${formatPrice(kos.price)} / bulan</span><span>·</span><span>${Number(kos.totalRooms || kos.rooms) || 0} kamar</span><span class="admin-status ${isApproved(kos) ? 'is-approved' : 'is-pending'}">${escapeHtml(status)}</span></div>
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
      const active = String(account.email || '').toLowerCase() === String(user.email || '').toLowerCase();
      return `
        <article class="admin-list-card" data-user-email="${escapeHtml(account.email)}">
          <div class="admin-list-main"><h3>${escapeHtml(account.name || 'Pengguna')}</h3><p>${escapeHtml(account.email || 'Email tidak tersedia')}</p><div class="admin-list-meta"><span class="admin-status is-muted">${escapeHtml(account.role || 'Peran belum diatur')}</span>${active ? '<span>Akun aktif</span>' : ''}</div></div>
          <div class="admin-card-actions"><button class="admin-button admin-button-secondary" type="button" data-delete-user ${active ? 'disabled title="Akun yang sedang digunakan tidak dapat dihapus"' : ''}>Hapus Akun</button></div>
        </article>`;
    }).join('') : '<div class="admin-empty">Belum ada akun untuk filter ini.</div>';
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
    document.querySelector('#admin-sidebar-name').textContent = name;
    document.querySelector('#admin-sidebar-initial').textContent = initial;
    document.querySelector('#admin-profile-name').textContent = name;
    document.querySelector('#admin-profile-email').textContent = user.email || '-';
    document.querySelector('#admin-profile-initial').textContent = initial;
  }

  function showPanel(tab) {
    const target = Object.prototype.hasOwnProperty.call(titles, tab) ? tab : 'ringkasan';
    document.querySelectorAll('[data-admin-panel]').forEach((panel) => { panel.hidden = panel.dataset.adminPanel !== target; });
    document.querySelectorAll('[data-admin-tab]').forEach((button) => {
      const active = button.dataset.adminTab === target;
      button.classList.toggle('is-active', active);
      if (button.hasAttribute('aria-selected')) button.setAttribute('aria-selected', String(active));
    });
    document.querySelector('#admin-page-title').textContent = titles[target];
    if (target === 'kos') renderKos();
    if (target === 'pengguna') renderUsers();
    if (target === 'transaksi') renderBookings();
  }

  function refresh() {
    users = readArray(USERS_KEY);
    kosList = readArray(KOS_KEY);
    bookings = readArray(BOOKINGS_KEY);
    renderSummary();
    renderKos();
    renderUsers();
    renderBookings();
  }

  function handleKosAction(event) {
    const card = event.target.closest('[data-kos-id]');
    if (!card) return;
    const kos = kosList.find((item) => String(item.id) === card.dataset.kosId);
    if (!kos) return;
    if (event.target.closest('[data-approve-kos]')) {
      kos.status = 'Disetujui';
      kos.verified = true;
      if (writeArray(KOS_KEY, kosList)) {
        refresh();
        showToast('Kos berhasil diverifikasi.');
      }
    } else if (event.target.closest('[data-delete-kos]') && window.confirm(`Hapus ${kos.name || 'kos ini'}?`)) {
      kosList = kosList.filter((item) => String(item.id) !== card.dataset.kosId);
      if (writeArray(KOS_KEY, kosList)) {
        refresh();
        showToast('Data kos berhasil dihapus.');
      }
    }
  }

  document.querySelectorAll('[data-admin-tab]').forEach((button) => button.addEventListener('click', () => showPanel(button.dataset.adminTab)));
  document.querySelector('#admin-kos-filter').addEventListener('change', renderKos);
  document.querySelector('#admin-user-filter').addEventListener('change', renderUsers);

  document.querySelector('#admin-kos-list').addEventListener('click', handleKosAction);
  document.querySelector('#admin-pending-list').addEventListener('click', handleKosAction);

  document.querySelector('#admin-user-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-delete-user]');
    const card = event.target.closest('[data-user-email]');
    if (!button || button.disabled || !card || !window.confirm(`Hapus akun ${card.dataset.userEmail}?`)) return;
    users = users.filter((account) => String(account.email || '').toLowerCase() !== card.dataset.userEmail.toLowerCase());
    if (writeArray(USERS_KEY, users)) {
      refresh();
      showToast('Akun berhasil dihapus dari daftar lokal.');
    }
  });

  document.querySelector('#admin-sidebar-toggle').addEventListener('click', (event) => {
    const collapsed = document.body.classList.toggle('sidebar-collapsed');
    event.currentTarget.setAttribute('aria-expanded', String(!collapsed));
    event.currentTarget.setAttribute('aria-label', collapsed ? 'Buka sidebar' : 'Ciutkan sidebar');
    try { localStorage.setItem(COLLAPSED_KEY, String(collapsed)); } catch (_) {}
  });
  document.querySelector('#admin-sidebar-brand').addEventListener('click', (event) => {
    if (!document.body.classList.contains('sidebar-collapsed')) return;
    event.preventDefault();
    document.body.classList.remove('sidebar-collapsed');
    document.querySelector('#admin-sidebar-toggle').setAttribute('aria-expanded', 'true');
    try { localStorage.setItem(COLLAPSED_KEY, 'false'); } catch (_) {}
  });
  document.querySelector('#admin-logout').addEventListener('click', () => {
    try {
      localStorage.removeItem(USER_KEY);
      window.location.href = 'index.html';
    } catch (_) {
      showToast('Tidak bisa keluar. Coba muat ulang halaman.');
    }
  });

  try {
    const collapsed = localStorage.getItem(COLLAPSED_KEY) === 'true';
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    const toggle = document.querySelector('#admin-sidebar-toggle');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', collapsed ? 'Buka sidebar' : 'Ciutkan sidebar');
    const brand = document.querySelector('#admin-sidebar-brand');
    brand.title = collapsed ? 'Buka Sidebar' : 'PintuKos';
    brand.setAttribute('aria-label', collapsed ? 'Buka Sidebar' : 'PintuKos');
  } catch (_) {}
  renderIdentity();
  refresh();
  showPanel('ringkasan');
})();
