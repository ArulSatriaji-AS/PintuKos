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
  let isVerticalScrolling = false;
  let verticalScrollTimer = null;
  const carouselControllers = [];

  root.classList.add('js-ready');

  try {
    const savedFavorites = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(savedFavorites)) favorites = new Set(savedFavorites.filter((name) => typeof name === 'string'));
  } catch (_) {
    // Katalog tetap berjalan normal jika localStorage tidak tersedia.
  }

  function saveFavorites() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    } catch (_) {
      // Favorit tetap berfungsi pada sesi halaman saat ini.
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
      } catch (_) {
        // Tetap berjalan pada konteks file://.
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
    isVerticalScrolling = true;
    window.clearTimeout(verticalScrollTimer);
    verticalScrollTimer = window.setTimeout(() => {
      isVerticalScrolling = false;
    }, 180);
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

  /* Smart Auto-Slide Carousel (Anti-Jump) untuk HP (< 640px) */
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
      const targetScrollLeft = getTargetScrollLeft(items[activeIndex]);
      carousel.scrollTo({
        left: targetScrollLeft,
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
      resumeTimeout = window.setTimeout(() => {
        startAutoSlide();
      }, 4000);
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