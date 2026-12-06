(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');
  const cards = [...document.querySelectorAll('.listing-card')];
  const favoritesFilter = document.querySelector('#favorites-filter');
  const favoritesFilterLabel = document.querySelector('#favorites-filter-label');
  const favoriteCount = document.querySelector('#favorite-count');
  const resultsAnnouncement = document.querySelector('#results-announcement');
  const emptyState = document.querySelector('#empty-state');
  const dialog = document.querySelector('#detail-dialog');
  const dialogBookBtn = document.querySelector('#dialog-book-btn');
  const loginDialog = document.querySelector('#login-dialog');
  const loginEyebrow = document.querySelector('#login-eyebrow');
  const loginDialogTitle = document.querySelector('#login-dialog-title');
  const loginSubtitle = document.querySelector('#login-subtitle');
  const loginRoleInput = document.querySelector('#login-role-input');
  const authModeInput = document.querySelector('#auth-mode-input');
  const registerNameField = document.querySelector('#register-name-field');
  const registerNameInput = document.querySelector('#register-name');
  const authEmailLabel = document.querySelector('#auth-email-label');
  const authEmailInput = document.querySelector('#auth-email');
  const authPasswordInput = document.querySelector('#auth-password');
  const loginForgotLink = document.querySelector('#login-forgot-link');
  const togglePasswordBtn = document.querySelector('#toggle-password');
  const loginSubmitBtn = document.querySelector('#login-submit-btn');
  const googleBtnText = document.querySelector('#google-btn-text');
  const loginFeedback = document.querySelector('#login-feedback');
  const loginSwitchHint = document.querySelector('#login-switch-hint');
  const roleTabs = [...document.querySelectorAll('[data-role-tab]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FAVORITES_KEY = 'pintukos_favorites';
  const USER_KEY = 'pintukos_user';

  let favorites = new Set();
  let showFavoritesOnly = false;
  let isVerticalScrolling = false;
  let verticalScrollTimer = null;
  let currentRole = 'Pencari Kos';
  let currentAuthMode = 'login';
  let selectedKosIdForAuth = '';
  const carouselControllers = [];

  root.classList.add('js-ready');

  try {
    const savedFavorites = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) || '[]');
    if (Array.isArray(savedFavorites)) favorites = new Set(savedFavorites.filter((id) => typeof id === 'string'));
  } catch (_) {}

  function saveFavorites() {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
    } catch (_) {}
  }

  function syncFavoriteButtons() {
    cards.forEach((card) => {
      const button = card.querySelector('.favorite-button');
      const isFavorite = favorites.has(card.dataset.id);
      button.setAttribute('aria-pressed', String(isFavorite));
      button.setAttribute('aria-label', `${isFavorite ? 'Hapus' : 'Simpan'} ${card.dataset.name} ${isFavorite ? 'dari' : 'ke'} favorit`);
      button.querySelector('span').textContent = isFavorite ? '♥' : '♡';
    });
    favoriteCount.textContent = String(favorites.size);
  }

  function applyFilters() {
    let visibleCount = 0;

    cards.forEach((card) => {
      const visible = !showFavoritesOnly || favorites.has(card.dataset.id);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    emptyState.hidden = visibleCount > 0;
    const resultLabel = showFavoritesOnly ? 'favorit' : 'pilihan';
    resultsAnnouncement.textContent = visibleCount === 0
      ? 'Belum ada kos favorit yang disimpan.'
      : `${visibleCount} ${resultLabel} ditampilkan.`;

    carouselControllers.forEach((ctrl) => ctrl.refresh());
  }

  function syncFavoritesFilter() {
    favoritesFilter.setAttribute('aria-pressed', String(showFavoritesOnly));
    favoritesFilterLabel.textContent = showFavoritesOnly ? 'Tampilkan semua kos' : 'Tampilkan favorit';
  }

  function scrollToSection(target, updateHash) {
    if (!target) return;
    const offset = header.getBoundingClientRect().height + 14;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    if (updateHash && target.id) {
      try {
        window.history.replaceState(null, '', `#${target.id}`);
      } catch (_) {}
    }
  }

  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Buka menu navigasi');
    navigation.classList.remove('is-open');
  }

  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Buka menu navigasi' : 'Tutup menu navigasi');
    navigation.classList.toggle('is-open', !expanded);
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      if (loginDialog.open) loginDialog.close();
      closeMenu();
      scrollToSection(target, true);
    });
  });

  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
    isVerticalScrolling = true;
    window.clearTimeout(verticalScrollTimer);
    verticalScrollTimer = window.setTimeout(() => {
      isVerticalScrolling = false;
    }, 180);
  }, { passive: true });

  favoritesFilter.addEventListener('click', () => {
    showFavoritesOnly = !showFavoritesOnly;
    syncFavoritesFilter();
    applyFilters();
  });

  const showAllKosBtn = document.querySelector('#show-all-kos');
  if (showAllKosBtn) {
    showAllKosBtn.addEventListener('click', () => {
      showFavoritesOnly = false;
      syncFavoritesFilter();
      applyFilters();
    });
  }

  cards.forEach((card) => {
    card.querySelector('.favorite-button').addEventListener('click', () => {
      if (favorites.has(card.dataset.id)) favorites.delete(card.dataset.id);
      else favorites.add(card.dataset.id);
      saveFavorites();
      syncFavoriteButtons();
      applyFilters();
    });

    card.querySelector('.detail-button').addEventListener('click', () => {
      const image = card.querySelector('.listing-photo img');
      const dialogImage = document.querySelector('#dialog-image');
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      document.querySelector('#dialog-title').textContent = card.dataset.name;
      document.querySelector('#dialog-location').textContent = card.dataset.location;
      document.querySelector('#dialog-rating').textContent = card.dataset.rating;
      document.querySelector('#dialog-description').textContent = card.dataset.room;
      const dialogPrice = document.querySelector('#dialog-price');
      const priceValue = document.createElement('strong');
      priceValue.textContent = formatPrice(Number(card.dataset.price));
      dialogPrice.replaceChildren(priceValue, document.createTextNode(' / bulan'));
      const amenityList = document.querySelector('#dialog-amenities');
      amenityList.replaceChildren(...card.dataset.amenities.split('|').map((amenity) => {
        const item = document.createElement('li');
        item.textContent = amenity;
        return item;
      }));
      if (dialogBookBtn) {
        dialogBookBtn.dataset.kosId = card.dataset.id;
        dialogBookBtn.dataset.kosName = card.dataset.name;
      }
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  }

  function closeDetailDialog() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  document.querySelector('#detail-dialog .dialog-close').addEventListener('click', closeDetailDialog);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDetailDialog();
  });

  if (dialogBookBtn) {
    dialogBookBtn.addEventListener('click', () => {
      selectedKosIdForAuth = dialogBookBtn.dataset.kosId || '';
      const kosName = dialogBookBtn.dataset.kosName || '';
      closeDetailDialog();
      renderAuthDialog('Pencari Kos', 'login', kosName);
      if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
      else loginDialog.setAttribute('open', '');
    });
  }

  const authContentConfig = {
    login: {
      'Pencari Kos': {
        eyebrow: 'Akun Pencari Kos',
        title: 'Masuk sebagai Pencari Kos',
        subtitle: 'Masuk dengan email dan kata sandi untuk mengajukan sewa atau chat pemilik kos.',
        buttonText: 'Masuk sebagai Pencari Kos',
        googleText: 'Lanjutkan dengan Google',
        hintPrefix: 'Belum punya akun pencari kos?',
        hintAction: 'Daftar sekarang'
      },
      'Pemilik Kos': {
        eyebrow: 'Portal Pemilik Kos',
        title: 'Masuk sebagai Pemilik Kos',
        subtitle: 'Kelola kamar, perbarui harga, dan balas pesan calon penghuni.',
        buttonText: 'Masuk sebagai Pemilik Kos',
        googleText: 'Lanjutkan dengan Google',
        hintPrefix: 'Belum punya akun pemilik kos?',
        hintAction: 'Daftar sekarang'
      }
    },
    register: {
      'Pencari Kos': {
        eyebrow: 'Daftar Pencari Kos',
        title: 'Buat Akun Pencari Kos',
        subtitle: 'Daftar gratis untuk menyimpan wishlist dan mengajukan sewa kos.',
        buttonText: 'Daftar Sekarang',
        googleText: 'Daftar dengan Google',
        hintPrefix: 'Sudah punya akun pencari kos?',
        hintAction: 'Masuk sekarang'
      },
      'Pemilik Kos': {
        eyebrow: 'Daftar Pemilik Kos',
        title: 'Buat Akun Pemilik Kos',
        subtitle: 'Daftarkan properti kosmu agar mudah ditemukan calon penghuni.',
        buttonText: 'Daftar Pemilik Kos',
        googleText: 'Daftar dengan Google',
        hintPrefix: 'Sudah punya akun pemilik kos?',
        hintAction: 'Masuk sekarang'
      }
    }
  };

  function renderAuthDialog(roleName = currentRole, mode = currentAuthMode, kosName = '') {
    currentRole = authContentConfig[mode][roleName] ? roleName : 'Pencari Kos';
    currentAuthMode = mode === 'register' ? 'register' : 'login';

    const isRegister = currentAuthMode === 'register';
    const config = authContentConfig[currentAuthMode][currentRole];

    loginRoleInput.value = currentRole;
    authModeInput.value = currentAuthMode;

    loginEyebrow.textContent = config.eyebrow;
    loginDialogTitle.textContent = config.title;

    if (kosName && currentRole === 'Pencari Kos') {
      loginSubtitle.textContent = isRegister
        ? `Daftar dulu untuk melanjutkan pengajuan sewa ${kosName}.`
        : `Masuk dulu untuk melanjutkan pengajuan sewa ${kosName}.`;
    } else {
      loginSubtitle.textContent = config.subtitle;
    }

    registerNameField.hidden = !isRegister;
    registerNameInput.required = isRegister;

    authPasswordInput.placeholder = isRegister ? 'Buat kata sandi (min. 8 karakter)' : 'Masukkan kata sandi';
    authPasswordInput.autocomplete = isRegister ? 'new-password' : 'current-password';
    if (isRegister) authPasswordInput.setAttribute('minlength', '8');
    else authPasswordInput.removeAttribute('minlength');

    loginForgotLink.hidden = isRegister;
    loginSubmitBtn.textContent = config.buttonText;
    googleBtnText.textContent = config.googleText;
    loginSwitchHint.innerHTML = `${config.hintPrefix} <button class="login-inline-link" type="button" id="auth-mode-toggle">${config.hintAction}</button>`;

    roleTabs.forEach((tab) => {
      const isSelected = tab.dataset.roleTab === currentRole;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    loginFeedback.hidden = true;
    loginFeedback.textContent = '';
  }

  function closeLoginDialog() {
    selectedKosIdForAuth = '';
    if (typeof loginDialog.close === 'function') loginDialog.close();
    else loginDialog.removeAttribute('open');
  }

  roleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderAuthDialog(tab.dataset.roleTab, currentAuthMode);
      if (currentAuthMode === 'register') registerNameInput.focus();
      else authEmailInput.focus();
    });
  });

  loginSwitchHint.addEventListener('click', (event) => {
    if (event.target && event.target.id === 'auth-mode-toggle') {
      const nextMode = currentAuthMode === 'login' ? 'register' : 'login';
      renderAuthDialog(currentRole, nextMode);
      if (nextMode === 'register') registerNameInput.focus();
      else authEmailInput.focus();
    }
  });

  document.querySelectorAll('[data-login-role]').forEach((button) => {
    button.addEventListener('click', () => {
      closeMenu();
      selectedKosIdForAuth = '';
      renderAuthDialog(button.dataset.loginRole, button.dataset.loginMode === 'register' ? 'register' : 'login');
      if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
      else loginDialog.setAttribute('open', '');
    });
  });

  document.querySelector('.login-dialog-close').addEventListener('click', closeLoginDialog);

  loginDialog.addEventListener('click', (event) => {
    if (event.target === loginDialog) closeLoginDialog();
  });

  togglePasswordBtn.addEventListener('click', () => {
    const isHidden = authPasswordInput.type === 'password';
    authPasswordInput.type = isHidden ? 'text' : 'password';
    togglePasswordBtn.textContent = isHidden ? 'Sembunyi' : 'Lihat';
    togglePasswordBtn.setAttribute('aria-pressed', String(isHidden));
  });

  loginForgotLink.addEventListener('click', (event) => {
    event.preventDefault();
    loginFeedback.textContent = `Tautan reset kata sandi untuk ${currentRole} siap dikirim ke email.`;
    loginFeedback.hidden = false;
  });

  document.querySelector('#auth-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const role = loginRoleInput.value;
    const mode = authModeInput.value;
    const email = authEmailInput.value.trim();
    const fullName = mode === 'register'
      ? registerNameInput.value.trim()
      : email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    if (role === 'Pencari Kos') {
      try {
        window.localStorage.setItem(USER_KEY, JSON.stringify({ name: fullName || 'Pencari Kos', email, role }));
      } catch (_) {}
      const targetUrl = selectedKosIdForAuth
        ? `dashboard.html?kos=${encodeURIComponent(selectedKosIdForAuth)}`
        : 'dashboard.html';
      window.location.href = targetUrl;
      return;
    }

    loginFeedback.textContent = mode === 'register'
      ? `Pendaftaran Pemilik Kos atas nama ${fullName} (${email}) siap diproses.`
      : `Login Pemilik Kos (${email}) berhasil diverifikasi.`;
    loginFeedback.hidden = false;
  });

  document.querySelector('#google-login-btn').addEventListener('click', () => {
    if (currentRole === 'Pencari Kos') {
      try {
        window.localStorage.setItem(USER_KEY, JSON.stringify({ name: 'Satriaji', email: 'satriaji@email.com', role: 'Pencari Kos' }));
      } catch (_) {}
      const targetUrl = selectedKosIdForAuth
        ? `dashboard.html?kos=${encodeURIComponent(selectedKosIdForAuth)}`
        : 'dashboard.html';
      window.location.href = targetUrl;
      return;
    }
    loginFeedback.textContent = 'Mengarahkan ke autentikasi Google Pemilik Kos...';
    loginFeedback.hidden = false;
  });

  function initMobileCarousel(carousel) {
    const id = carousel.dataset.carousel;
    const dotsContainer = document.querySelector(`[data-dots-for="${id}"]`);
    if (!dotsContainer) return null;

    let activeIndex = 0;
    let isInView = false;
    let isTouching = false;
    let slideInterval = null;
    let resumeTimeout = null;
    let scrollSyncRaf = null;

    function getVisibleItems() {
      return [...carousel.children].filter((item) => !item.hidden);
    }

    function getTargetScrollLeft(item) {
      const rawLeft = item.offsetLeft - (carousel.clientWidth - item.offsetWidth) / 2;
      const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth);
      return Math.max(0, Math.min(maxScroll, rawLeft));
    }

    function updateDotsState() {
      const dots = [...dotsContainer.children];
      dots.forEach((dot, idx) => {
        const isActive = idx === activeIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    }

    function syncActiveFromScroll() {
      const items = getVisibleItems();
      if (items.length === 0) return;

      const viewportCenter = carousel.scrollLeft + carousel.clientWidth / 2;
      let closestIndex = 0;
      let minDistance = Infinity;

      items.forEach((item, idx) => {
        const itemCenter = item.offsetLeft + item.offsetWidth / 2;
        const distance = Math.abs(itemCenter - viewportCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = idx;
        }
      });

      if (closestIndex !== activeIndex) {
        activeIndex = closestIndex;
        updateDotsState();
      }
    }

    function goToSlide(index, smooth = true) {
      const items = getVisibleItems();
      if (items.length === 0) return;

      activeIndex = ((index % items.length) + items.length) % items.length;
      carousel.scrollTo({
        left: getTargetScrollLeft(items[activeIndex]),
        behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto'
      });
      updateDotsState();
    }

    function stopAutoSlide() {
      if (slideInterval) {
        window.clearInterval(slideInterval);
        slideInterval = null;
      }
    }

    function startAutoSlide() {
      stopAutoSlide();
      if (reducedMotion.matches || window.innerWidth >= 640 || !isInView || isTouching) return;

      const items = getVisibleItems();
      if (items.length <= 1) return;

      slideInterval = window.setInterval(() => {
        if (window.innerWidth >= 640 || !isInView || isTouching || isVerticalScrolling || document.hidden) return;
        const currentItems = getVisibleItems();
        if (currentItems.length <= 1) return;
        goToSlide((activeIndex + 1) % currentItems.length, true);
      }, 3500);
    }

    function handleTouchStart() {
      isTouching = true;
      stopAutoSlide();
      if (resumeTimeout) {
        window.clearTimeout(resumeTimeout);
        resumeTimeout = null;
      }
    }

    function handleTouchEnd() {
      if (!isTouching) return;
      isTouching = false;
      if (resumeTimeout) window.clearTimeout(resumeTimeout);
      resumeTimeout = window.setTimeout(() => startAutoSlide(), 4000);
    }

    function buildDots() {
      const items = getVisibleItems();
      dotsContainer.replaceChildren();
      dotsContainer.hidden = items.length <= 1;

      items.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Slide ${idx + 1} dari ${items.length}`);
        dot.addEventListener('click', () => {
          handleTouchStart();
          goToSlide(idx, true);
          handleTouchEnd();
        });
        dotsContainer.appendChild(dot);
      });

      if (activeIndex >= items.length) activeIndex = 0;
      updateDotsState();
    }

    function refresh() {
      buildDots();
      if (window.innerWidth < 640) {
        carousel.scrollTo({ left: 0, behavior: 'auto' });
        activeIndex = 0;
        updateDotsState();
        startAutoSlide();
      } else {
        stopAutoSlide();
      }
    }

    carousel.addEventListener('scroll', () => {
      if (window.innerWidth >= 640) return;
      if (scrollSyncRaf) window.cancelAnimationFrame(scrollSyncRaf);
      scrollSyncRaf = window.requestAnimationFrame(syncActiveFromScroll);
    }, { passive: true });

    carousel.addEventListener('touchstart', handleTouchStart, { passive: true });
    carousel.addEventListener('pointerdown', handleTouchStart, { passive: true });
    carousel.addEventListener('touchend', handleTouchEnd, { passive: true });
    carousel.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    carousel.addEventListener('pointerup', handleTouchEnd, { passive: true });
    carousel.addEventListener('pointercancel', handleTouchEnd, { passive: true });

    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isInView = entry.isIntersecting && entry.intersectionRatio >= 0.6;
          if (isInView) startAutoSlide();
          else stopAutoSlide();
        });
      }, { threshold: 0.6 });
      visibilityObserver.observe(carousel);
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 640) stopAutoSlide();
      else startAutoSlide();
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoSlide();
      else startAutoSlide();
    });

    buildDots();
    return { refresh };
  }

  document.querySelectorAll('.mobile-carousel').forEach((carousel) => {
    const controller = initMobileCarousel(carousel);
    if (controller) carouselControllers.push(controller);
  });

  const hero = document.querySelector('.hero');
  hero.classList.add('is-visible');
  const revealItems = document.querySelectorAll('.reveal:not(.hero)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  }

  syncFavoriteButtons();
  syncFavoritesFilter();
  applyFilters();
})();