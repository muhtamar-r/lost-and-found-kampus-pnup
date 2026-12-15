/* ============================================================
   items.js — item domain logic: CRUD, search, filter, render
   ============================================================ */
(function (global) {
  'use strict';

  const CATEGORIES = [
    'Electronics', 'Wallet and Money', 'Bags', 'Books and Stationery',
    'Clothing and Accessories', 'Keys and Personal Items', 'Other'
  ];
  const STATUSES = ['pending', 'active', 'matched', 'returned', 'rejected'];
  const STATUS_LABEL = {
    pending: 'Pending Verifikasi', active: 'Aktif', matched: 'Cocok',
    returned: 'Dikembalikan', rejected: 'Ditolak'
  };

  function fmtDate(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtRelative(ts) {
    const diff = Date.now() - ts; const day = 86400000;
    if (diff < 3600000) return Math.max(1, Math.floor(diff / 60000)) + ' menit lalu';
    if (diff < day) return Math.floor(diff / 3600000) + ' jam lalu';
    if (diff < 7 * day) return Math.floor(diff / day) + ' hari lalu';
    return fmtDate(ts);
  }
  function catLabel(c) { return c; }
  function initials(name) { return (name || '?').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase(); }
  function placeholderImg(text, bg) {
    return `https://placehold.co/600x450/${bg || '173B63'}/ffffff?text=${encodeURIComponent(text || 'Item')}`;
  }

  function create(data) {
    const item = {
      id: Storage.uid('it'),
      type: data.type,
      name: data.name.trim(),
      category: data.category,
      description: (data.description || '').trim(),
      location: (data.location || '').trim(),
      date: data.date ? new Date(data.date).getTime() : Date.now(),
      photo: data.photo || placeholderImg(data.name, '3B82F6'),
      status: data.status || 'pending',
      userId: data.userId,
      contact: (data.contact || '').trim(),
      additional: (data.additional || '').trim(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    Storage.addItem(item);
    // notify on creation handled by caller
    return item;
  }

  function search(opts) {
    opts = opts || {};
    let items = Storage.getItems();
    if (opts.type) items = items.filter(i => i.type === opts.type);
    if (opts.status && opts.status !== 'all') items = items.filter(i => i.status === opts.status);
    if (opts.category && opts.category !== 'all') items = items.filter(i => i.category === opts.category);
    if (opts.q) {
      const q = opts.q.toLowerCase();
      items = items.filter(i =>
        (i.name + ' ' + i.description + ' ' + i.location + ' ' + i.category).toLowerCase().includes(q));
    }
    if (opts.location) {
      const l = opts.location.toLowerCase();
      items = items.filter(i => i.location.toLowerCase().includes(l));
    }
    if (opts.from) items = items.filter(i => i.date >= new Date(opts.from).getTime());
    if (opts.to) items = items.filter(i => i.date <= new Date(opts.to).getTime() + 86400000);
    if (opts.userId) items = items.filter(i => i.userId === opts.userId);
    // sort newest first
    items.sort((a, b) => b.createdAt - a.createdAt);
    return items;
  }

  function reporterOf(item) { return Storage.getUserById(item.userId); }

  // ---------- Render: card ----------
  function cardHTML(item) {
    const reporter = reporterOf(item);
    return `
      <article class="item-card" data-id="${item.id}">
        <div class="img-wrap">
          <img src="${item.photo}" alt="${escapeHTML(item.name)}" loading="lazy" onerror="this.src='${placeholderImg(item.name)}'">
          <span class="badge ${item.type}">${item.type === 'lost' ? 'Hilang' : 'Ditemukan'}</span>
        </div>
        <div class="body">
          <span class="cat">${escapeHTML(item.category)}</span>
          <h3>${escapeHTML(item.name)}</h3>
          <div class="meta">
            <div>📍 ${escapeHTML(item.location || '-')}</div>
            <div>🗓️ ${fmtDate(item.date)} · ${escapeHTML(reporter ? reporter.name.split(' ')[0] : 'Anonim')}</div>
          </div>
          <span class="badge ${item.status}" style="align-self:flex-start;margin-top:4px;">${STATUS_LABEL[item.status] || item.status}</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-outline btn-sm btn-block view-btn" data-id="${item.id}">Lihat Detail</button>
        </div>
      </article>`;
  }

  function skeletonHTML(n) {
    n = n || 4;
    let out = '';
    for (let i = 0; i < n; i++) {
      out += `<div class="skeleton-card"><div class="sk img"></div><div class="sk line"></div><div class="sk line s"></div><div class="sk line"></div></div>`;
    }
    return out;
  }
  function emptyHTML(msg, sub) {
    return `<div class="state">
      <div class="ico">🔍</div>
      <h3>${escapeHTML(msg || 'Tidak ada barang ditemukan')}</h3>
      <p>${escapeHTML(sub || 'Coba ubah kata kunci atau filter pencarian Anda.')}</p>
    </div>`;
  }

  function renderGrid(container, items, opts) {
    opts = opts || {};
    if (!container) return;
    if (opts.loading) { container.innerHTML = `<div class="skeleton-grid">${skeletonHTML(6)}</div>`; return; }
    if (!items.length) { container.innerHTML = emptyHTML(opts.emptyMsg, opts.emptySub); return; }
    container.innerHTML = `<div class="item-grid">${items.map(cardHTML).join('')}</div>`;
    container.querySelectorAll('.item-card').forEach(c => {
      c.addEventListener('click', () => App.navigate('/item/' + c.dataset.id));
    });
  }

  function escapeHTML(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // ---------- Form helpers ----------
  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  async function handleImageInput(input, previewEl) {
    const file = input.files && input.files[0];
    if (!file) return null;
    if (!file.type.startsWith('image/')) { Toast.show('File harus berupa gambar.', 'error'); return null; }
    if (file.size > 2.5 * 1024 * 1024) { Toast.show('Ukuran gambar maksimal 2.5MB.', 'error'); return null; }
    const data = await readFileAsDataURL(file);
    if (previewEl) { previewEl.src = data; previewEl.style.display = 'block'; }
    return data;
  }

  // ---------- Validation ----------
  function validateReport(data) {
    const e = {};
    if (!data.name || data.name.trim().length < 3) e.name = 'Nama barang minimal 3 karakter.';
    if (!data.category) e.category = 'Pilih kategori.';
    if (!data.description || data.description.trim().length < 10) e.description = 'Deskripsi minimal 10 karakter.';
    if (!data.location || data.location.trim().length < 3) e.location = 'Lokasi minimal 3 karakter.';
    if (!data.date) e.date = 'Tanggal wajib diisi.';
    if (!data.contact || data.contact.trim().length < 6) e.contact = 'Kontak wajib diisi.';
    if (Object.keys(e).length) return { ok: false, errors: e };
    return { ok: true };
  }

  global.Items = {
    CATEGORIES, STATUSES, STATUS_LABEL,
    fmtDate, fmtRelative, catLabel, initials, placeholderImg, escapeHTML,
    create, search, reporterOf, cardHTML, skeletonHTML, emptyHTML, renderGrid,
    handleImageInput, validateReport
  };
})(window);
