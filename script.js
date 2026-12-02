(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');
  const searchForm = document.querySelector('#search-form');
  const searchInput = document.querySelector('#kos-search');
  const cards = [...document.querySelectorAll('.listing-card')];
  const favoritesFilter = document.querySelector('#favorites-filter');
  const favoritesFilterLabel = document.querySelector('#favorites-filter-label');
  const favoriteCount = document.querySelector('#favorite-count');
  const resultsAnnouncement = document.querySelector('#results-announcement');
  const emptyState = document.querySelector('#empty-state');
  const dialog = document.querySelector('#detail-dialog');
  const loginDialog = document.querySelector('#login-dialog');
  const loginRole = document.querySelector('#login-role');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'pintukos-demo-favorites';
  let favorites = new Set();
  let showFavoritesOnly = false;

  root.classList.add('js-ready');

  try {
    const savedFavorites = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(savedFavorites)) favorites = new Set(savedFavorites.filter((name) => typeof name === 'string'));
  } catch (_) {
    // The catalog remains fully usable when local storage is unavailable.
  }

  function saveFavorites() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    } catch (_) {
      // Favorites still work for this page session when storage is unavailable.
    }
  }

  function syncFavoriteButtons() {
    cards.forEach((card) => {
      const button = card.querySelector('.favorite-button');
      const isFavorite = favorites.has(card.dataset.name);
      button.setAttribute('aria-pressed', String(isFavorite));
      button.setAttribute('aria-label', `${isFavorite ? 'Hapus' : 'Simpan'} ${card.dataset.name} ${isFavorite ? 'dari' : 'ke'} favorit`);
      button.querySelector('span').textContent = isFavorite ? '♥' : '♡';
    });
    favoriteCount.textContent = String(favorites.size);
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLocaleLowerCase('id-ID');
    let visibleCount = 0;

    cards.forEach((card) => {
      const searchableText = `${card.dataset.name} ${card.dataset.location}`.toLocaleLowerCase('id-ID');
      const matchesQuery = !query || searchableText.includes(query);
      const matchesFavorites = !showFavoritesOnly || favorites.has(card.dataset.name);
      const visible = matchesQuery && matchesFavorites;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    emptyState.hidden = visibleCount > 0;
    const resultLabel = showFavoritesOnly ? 'favorit' : 'pilihan';
    resultsAnnouncement.textContent = visibleCount === 0
      ? 'Tidak ada kos yang cocok. Coba kata kunci lain atau lihat semua pilihan.'
      : `${visibleCount} ${resultLabel} ditampilkan.`;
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
      } catch (_) {
        // Scrolling still works in file:// contexts where history updates may be restricted.
      }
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
  }, { passive: true });

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    showFavoritesOnly = false;
    syncFavoritesFilter();
    applyFilters();
    scrollToSection(document.querySelector('#rekomendasi'), true);
  });

  searchInput.addEventListener('input', applyFilters);

  favoritesFilter.addEventListener('click', () => {
    showFavoritesOnly = !showFavoritesOnly;
    syncFavoritesFilter();
    applyFilters();
  });

  document.querySelector('#reset-search').addEventListener('click', () => {
    searchInput.value = '';
    showFavoritesOnly = false;
    syncFavoritesFilter();
    applyFilters();
    searchInput.focus();
  });

  cards.forEach((card) => {
    card.querySelector('.favorite-button').addEventListener('click', () => {
      if (favorites.has(card.dataset.name)) favorites.delete(card.dataset.name);
      else favorites.add(card.dataset.name);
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
      document.querySelector('#dialog-location').textContent = card.querySelector('.listing-location').textContent.trim();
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
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  }

  document.querySelector('#detail-dialog .dialog-close').addEventListener('click', () => {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  });

  document.querySelectorAll('[data-login-role]').forEach((button) => {
    button.addEventListener('click', () => {
      closeMenu();
      loginRole.textContent = button.dataset.loginRole;
      if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
      else loginDialog.setAttribute('open', '');
    });
  });

  document.querySelector('.login-dialog-close').addEventListener('click', () => {
    if (typeof loginDialog.close === 'function') loginDialog.close();
    else loginDialog.removeAttribute('open');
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
    }, { threshold: 0.12, rootMargin: '0px 800px 0px 800px' });
    revealItems.forEach((item) => observer.observe(item));
  }

  syncFavoriteButtons();
  syncFavoritesFilter();
  applyFilters();
})();