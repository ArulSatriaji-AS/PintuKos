(() => {
  'use strict';

  const USER_KEY = 'pintukos_user';
  const KOS_KEY = 'pintukos_kos_list';
  const user = readStoredUser();
  if (!user || user.role !== 'Pemilik Kos') {
    window.location.replace(user?.role === 'Admin' ? 'admin.html' : 'index.html');
    return;
  }

  const form = document.querySelector('#add-kos-form');
  const mediaInput = document.querySelector('#kos-media-input');
  const mediaPreview = document.querySelector('#media-preview');
  const dropzone = document.querySelector('#media-dropzone');
  const publishButton = document.querySelector('#publish-kos-button');
  const addressEditorWrap = document.querySelector('#address-editor-wrap');
  const gpsCoordBadge = document.querySelector('#gps-coord-badge');
  const gpsCoordText = document.querySelector('#gps-coord-text');
  const gpsMapsLink = document.querySelector('#gps-maps-link');
  const manualFallbackRow = document.querySelector('#manual-fallback-row');
  const selectedAmenities = new Set();
  let pendingMedia = [];
  let locationCoordinates = null;
  let toastTimer;

  function readStoredUser() {
    try {
      const current = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      return current && typeof current === 'object' ? current : null;
    } catch (error) {
      console.error('Sesi pengguna tidak dapat dibaca.', error);
      return null;
    }
  }

  function showToast(message) {
    const toast = document.querySelector('#add-kos-toast');
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3500);
  }

  function readProperties() {
    try {
      const value = JSON.parse(localStorage.getItem(KOS_KEY) || '[]');
      if (!Array.isArray(value)) throw new Error('Daftar kos tidak berbentuk daftar.');
      return value;
    } catch (error) {
      console.error('Daftar kos tidak dapat dibaca.', error);
      showToast('Daftar kos tidak dapat dibaca. Periksa penyimpanan browser lalu muat ulang halaman.');
      return null;
    }
  }

  function formatPriceInput(input) {
    const digits = input.value.replace(/\D/g, '');
    input.value = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : '';
  }

  function formatRupiah(value) {
    return `Rp${new Intl.NumberFormat('id-ID').format(Number(value) || 0)}`;
  }

  function openAddressEditor({ focusInput = false } = {}) {
    addressEditorWrap.hidden = false;
    manualFallbackRow.hidden = true;
    if (focusInput) {
      document.querySelector('#kos-address').focus();
    }
  }

  function updatePreview() {
    const name = document.querySelector('#kos-name').value.trim();
    const address = document.querySelector('#kos-address').value.trim();
    const landmark = document.querySelector('#kos-landmark').value.trim();
    const price = Number(document.querySelector('#kos-price').value.replace(/\D/g, '')) || 0;
    const type = form.querySelector('input[name="type"]:checked')?.value || 'Campur';
    const location = [landmark, address].filter(Boolean).join(' · ');
    const amenities = [...selectedAmenities].slice(0, 3);

    document.querySelector('#preview-name').textContent = name || 'Nama kos Anda';
    document.querySelector('#preview-type').textContent = type;
    document.querySelector('#preview-location span').textContent = location || 'Lokasi kos akan tampil di sini';
    document.querySelector('#preview-price').innerHTML = `${formatRupiah(price)}<span> / bulan</span>`;
    const amenityPreview = document.querySelector('#preview-amenities');
    amenityPreview.replaceChildren(...(amenities.length ? amenities : ['Fasilitas utama tampil di sini']).map((amenity) => {
      const chip = document.createElement('span');
      chip.textContent = amenity;
      return chip;
    }));

    const cover = pendingMedia.find((item) => item.type === 'image');
    const previewImage = document.querySelector('#preview-image');
    previewImage.src = cover ? cover.src : 'assets/PintuuKos_2.png';
    previewImage.alt = cover ? 'Sampul kos yang dipilih' : 'Contoh sampul kos';
    document.querySelector('#preview-image-label').textContent = cover ? 'Foto sampul' : 'Sampul kos';
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('File tidak dapat dibaca.'));
      reader.readAsDataURL(file);
    });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const scale = Math.min(1, 800 / image.naturalWidth);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Foto tidak dapat diproses di perangkat ini.'));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.75));
        } catch (error) {
          reject(error);
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Foto tidak dapat dibuka.'));
      };
      image.src = objectUrl;
    });
  }

  function renderMediaPreview() {
    mediaPreview.replaceChildren(...pendingMedia.map((media, index) => {
      const item = document.createElement('div');
      item.className = 'add-kos-media-item';
      if (media.type === 'video') {
        const video = document.createElement('video');
        video.src = media.src;
        video.controls = true;
        video.muted = true;
        video.playsInline = true;
        item.append(video);
      } else {
        const image = document.createElement('img');
        image.src = media.src;
        image.alt = `Pratinjau foto kos ${index + 1}`;
        item.append(image);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'add-kos-media-remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Hapus media ${index + 1}`);
      remove.addEventListener('click', () => {
        pendingMedia.splice(index, 1);
        renderMediaPreview();
        updatePreview();
      });
      item.append(remove);
      return item;
    }));
    document.querySelector('#media-feedback').textContent = pendingMedia.length
      ? `${pendingMedia.length} media ditambahkan. Foto sampul diambil dari foto pertama yang dipilih.`
      : '';
  }

  async function addSelectedMedia(files) {
    for (const file of files) {
      if (pendingMedia.length >= 10) {
        showToast('Maksimal 10 gambar atau video dapat ditambahkan.');
        break;
      }
      try {
        if (file.type.startsWith('image/')) {
          pendingMedia.push({ type: 'image', src: await compressImage(file) });
        } else if (file.type.startsWith('video/')) {
          if (file.size > 3 * 1024 * 1024) {
            showToast(`${file.name} lebih dari 3 MB, jadi tidak ditambahkan.`);
            continue;
          }
          pendingMedia.push({ type: 'video', src: await readFileAsDataUrl(file) });
        } else {
          showToast(`${file.name} bukan file foto atau video yang didukung.`);
          continue;
        }
        renderMediaPreview();
        updatePreview();
      } catch (error) {
        console.error('Media kos tidak dapat diproses.', error);
        showToast(error.message || `Media ${file.name} tidak dapat diproses.`);
      }
    }
  }

  function addAmenity(name) {
    const amenity = name.trim();
    if (!amenity || [...selectedAmenities].some((item) => item.toLowerCase() === amenity.toLowerCase())) return;
    selectedAmenities.add(amenity);
    renderCustomAmenities();
    updatePreview();
  }

  function renderCustomAmenities() {
    const container = document.querySelector('#custom-amenities');
    const standardNames = [...document.querySelectorAll('[data-amenity]')].map((button) => button.dataset.amenity);
    container.replaceChildren(...[...selectedAmenities]
      .filter((amenity) => !standardNames.includes(amenity))
      .map((amenity) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'add-kos-chip add-kos-custom-chip';
        chip.setAttribute('aria-label', `Hapus fasilitas ${amenity}`);
        const label = document.createElement('span');
        label.textContent = amenity;
        const remove = document.createElement('span');
        remove.setAttribute('aria-hidden', 'true');
        remove.textContent = '×';
        chip.append(label, remove);
        chip.addEventListener('click', () => {
          selectedAmenities.delete(amenity);
          renderCustomAmenities();
          updatePreview();
        });
        return chip;
      }));
  }

  function formatReverseAddress(address) {
    const parts = [
      address.road || address.pedestrian || address.footway || address.path,
      address.village || address.suburb || address.neighbourhood || address.hamlet,
      address.city_district || address.district,
      address.city || address.town || address.municipality || address.county || address.state_district
    ].filter(Boolean);
    return [...new Set(parts)].join(', ');
  }

  function trackLocation() {
    const button = document.querySelector('#track-location');
    const feedback = document.querySelector('#location-feedback');
    if (!navigator.geolocation) {
      feedback.textContent = 'GPS tidak tersedia pada perangkat ini. Silakan isi alamat secara manual.';
      openAddressEditor({ focusInput: true });
      return;
    }
    button.disabled = true;
    button.querySelector('span').textContent = 'Mencari titik...';
    feedback.textContent = 'Meminta izin lokasi perangkat...';

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude: lat, longitude: lng } = position.coords;
      const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
      locationCoordinates = { lat, lng, mapsUrl };

      gpsCoordText.textContent = `Titik GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      gpsMapsLink.href = mapsUrl;
      gpsCoordBadge.hidden = false;

      let resolvedAddress = '';
      try {
        if (navigator.onLine) {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          if (response.ok) {
            const result = await response.json();
            resolvedAddress = formatReverseAddress(result.address || {});
          }
        }
      } catch (_) {}

      const addressInput = document.querySelector('#kos-address');
      addressInput.value = resolvedAddress || `Titik Lokasi (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      openAddressEditor({ focusInput: true });
      feedback.textContent = resolvedAddress
        ? 'Titik GPS berhasil diambil. Silakan periksa atau edit alamat di bawah.'
        : 'Titik GPS terkunci. Lengkapi detail nama jalan/nomor rumah pada kolom di bawah.';
      updatePreview();

      button.disabled = false;
      button.querySelector('span').textContent = 'Perbarui Titik GPS';
    }, (error) => {
      const messages = {
        1: 'Izin lokasi ditolak. Izinkan akses lokasi di browser atau ketik alamat secara manual.',
        2: 'Lokasi perangkat tidak ditemukan. Silakan ketik alamat secara manual.',
        3: 'Pencarian lokasi terlalu lama. Silakan coba lagi atau ketik alamat manual.'
      };
      feedback.textContent = messages[error.code] || 'Lokasi tidak dapat diakses. Silakan ketik alamat manual.';
      openAddressEditor({ focusInput: true });
      button.disabled = false;
      button.querySelector('span').textContent = 'Ambil Titik GPS';
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }

  function saveProperty(event) {
    event.preventDefault();
    const feedback = document.querySelector('#form-feedback');
    feedback.hidden = true;

    const addressInput = document.querySelector('#kos-address');
    if (addressEditorWrap.hidden && !addressInput.value.trim()) {
      feedback.textContent = 'Silakan tekan tombol "Ambil Titik GPS" terlebih dahulu untuk menentukan lokasi kos.';
      feedback.hidden = false;
      document.querySelector('#track-location').focus();
      return;
    }

    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const address = String(formData.get('address') || '').trim();
    const landmark = String(formData.get('landmark') || '').trim();
    const price = Number(String(formData.get('price') || '').replace(/\D/g, ''));
    const rooms = Number(formData.get('rooms'));

    if (!name || !address || !Number.isSafeInteger(price) || price < 50000
      || !Number.isInteger(rooms) || rooms < 1 || rooms > 500) {
      feedback.textContent = 'Periksa nama dan alamat kos. Harga minimal Rp50.000 dan jumlah kamar harus antara 1 sampai 500.';
      feedback.hidden = false;
      return;
    }

    const properties = readProperties();
    if (!properties) {
      feedback.textContent = 'Daftar kos belum dapat dimuat. Data tidak disimpan; silakan muat ulang halaman.';
      feedback.hidden = false;
      return;
    }

    const firstImage = pendingMedia.find((item) => item.type === 'image');
    const property = {
      id: `kos-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      type: String(formData.get('type') || 'Campur'),
      address,
      location: address,
      landmark,
      price,
      totalRooms: rooms,
      roomsLeft: rooms,
      image: firstImage ? firstImage.src : '',
      media: pendingMedia.map((item) => ({ ...item })),
      amenities: [...selectedAmenities],
      room: String(formData.get('description') || '').trim() || 'Informasi kamar belum ditambahkan.',
      rules: String(formData.get('rules') || '').split(/\r?\n/).map((rule) => rule.trim()).filter(Boolean),
      ...(locationCoordinates || {}),
      ownerEmail: user.email || '',
      owner: user.name || 'Pemilik Kos',
      status: 'Menunggu Verifikasi',
      verified: false,
      createdAt: new Date().toISOString()
    };

    publishButton.disabled = true;
    try {
      localStorage.setItem(KOS_KEY, JSON.stringify([property, ...properties]));
      window.location.assign('owner.html?tab=kos&added=1');
    } catch (error) {
      console.error('Kos baru tidak dapat disimpan.', error);
      feedback.textContent = error.name === 'QuotaExceededError'
        ? 'Penyimpanan browser penuh. Kurangi ukuran atau jumlah foto dan video, lalu coba lagi.'
        : 'Kos belum tersimpan. Periksa penyimpanan browser lalu coba lagi.';
      feedback.hidden = false;
      publishButton.disabled = false;
    }
  }

  document.querySelector('#pick-media-button').addEventListener('click', () => mediaInput.click());
  mediaInput.addEventListener('change', async () => {
    const files = [...mediaInput.files];
    mediaInput.value = '';
    await addSelectedMedia(files);
  });
  dropzone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropzone.classList.add('is-dragging');
  });
  dropzone.addEventListener('dragleave', (event) => {
    if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('is-dragging');
  });
  dropzone.addEventListener('drop', async (event) => {
    event.preventDefault();
    dropzone.classList.remove('is-dragging');
    await addSelectedMedia([...event.dataTransfer.files]);
  });
  document.querySelectorAll('[data-amenity]').forEach((button) => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const amenity = button.dataset.amenity;
      if (selectedAmenities.has(amenity)) selectedAmenities.delete(amenity);
      else selectedAmenities.add(amenity);
      const selected = selectedAmenities.has(amenity);
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
      button.lastElementChild.textContent = selected ? '✓' : '+';
      renderCustomAmenities();
      updatePreview();
    });
  });
  document.querySelector('#add-amenity-button').addEventListener('click', () => {
    const input = document.querySelector('#custom-amenity-input');
    addAmenity(input.value);
    input.value = '';
  });
  document.querySelector('#custom-amenity-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      document.querySelector('#add-amenity-button').click();
    }
  });
  document.querySelector('#kos-price').addEventListener('input', (event) => {
    formatPriceInput(event.currentTarget);
    updatePreview();
  });
  document.querySelector('#track-location').addEventListener('click', trackLocation);
  document.querySelector('#manual-address-toggle').addEventListener('click', () => {
    openAddressEditor({ focusInput: true });
  });
  form.addEventListener('input', updatePreview);
  form.addEventListener('change', updatePreview);
  form.addEventListener('submit', saveProperty);

  updatePreview();
})();