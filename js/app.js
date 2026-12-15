/* ============================================================
   app.js — Public SPA: router, pages, components, interactions
   ============================================================ */
(function (global) {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = Items.escapeHTML;
  const fmtDate = Items.fmtDate;

  /* ---------------- Toast ---------------- */
  const Toast = {
    wrap: null,
    ensure() {
      if (!this.wrap) { this.wrap = document.createElement('div'); this.wrap.className = 'toast-wrap'; document.body.appendChild(this.wrap); }
    },
    show(msg, type, ms) {
      this.ensure();
      const t = document.createElement('div');
      t.className = 'toast ' + (type || 'info');
      const icons = { success: '✅', error: '⛔', warning: '⚠️', info: 'ℹ️' };
      t.innerHTML = `<span class="t-ico">${icons[type] || icons.info}</span><span>${esc(msg)}</span>`;
      this.wrap.appendChild(t);
      setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms || 3200);
    }
  };
  global.Toast = Toast;

  /* ---------------- Modal ---------------- */
  const Modal = {
    overlay: null,
    open(html) {
      if (!this.overlay) {
        this.overlay = document.createElement('div');
        this.overlay.className = 'modal-overlay';
        document.body.appendChild(this.overlay);
        this.overlay.addEventListener('click', e => { if (e.target === this.overlay) this.close(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
      }
      this.overlay.innerHTML = `<div class="modal">${html}</div>`;
      requestAnimationFrame(() => this.overlay.classList.add('open'));
      document.body.style.overflow = 'hidden';
    },
    close() {
      if (!this.overlay) return;
      this.overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  };
  global.Modal = Modal;

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    const els = $$('.reveal');
    if (!els.length || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(e => io.observe(e));
  }

  /* ---------------- Header & nav ---------------- */
  function renderHeader() {
    const head = document.querySelector('.site-header');
    if (!head) return;
    head.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="#/" data-link>
          <img src="assets/logo.png" alt="Lost and Found Kampus" onerror="this.style.display='none'">
          <span class="brand-text">Lost and Found Kampus<small>Temukan kembali barang Anda</small></span>
        </a>
        <nav class="main-nav" id="mainNav">
          <a href="#/" data-link>Beranda</a>
          <a href="#/lost" data-link>Barang Hilang</a>
          <a href="#/found" data-link>Barang Ditemukan</a>
          <a href="#/about" data-link>Tentang Kami</a>
          <a href="#/dashboard" data-link>Dashboard</a>
        </nav>
        <div class="header-actions" id="authArea"></div>
        <button class="menu-toggle" id="menuToggle" aria-label="Menu"><span></span><span></span><span></span></button>
      </div>`;
    $('#menuToggle').addEventListener('click', () => $('#mainNav').classList.toggle('open'));
    Auth.renderAuthArea($('#authArea'));
    $$('#mainNav a').forEach(a => a.addEventListener('click', () => $('#mainNav').classList.remove('open')));
  }

  function renderFooter() {
    const f = document.querySelector('.site-footer');
    if (!f) return;
    f.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="brand" href="#/" data-link style="margin-bottom:14px;">
              <img src="assets/logo.png" alt="Logo" onerror="this.style.display='none'">
              <span class="brand-text">Lost and Found Kampus<small>Platform resmi kampus</small></span>
            </a>
            <p style="font-size:.9rem;margin-top:14px;max-width:320px;">Platform terpusat untuk melaporkan dan menemukan kembali barang hilang di lingkungan kampus. Cepat, mudah, dan terorganisir.</p>
            <div class="social">
              <a href="#" aria-label="Instagram" onclick="return false">📸</a>
              <a href="#" aria-label="Twitter" onclick="return false">🐦</a>
              <a href="#" aria-label="Email" onclick="return false">✉️</a>
              <a href="#" aria-label="WhatsApp" onclick="return false">💬</a>
            </div>
          </div>
          <div>
            <h4>Navigasi</h4>
            <a href="#/" data-link>Beranda</a>
            <a href="#/lost" data-link>Barang Hilang</a>
            <a href="#/found" data-link>Barang Ditemukan</a>
            <a href="#/about" data-link>Tentang Kami</a>
          </div>
          <div>
            <h4>Akun</h4>
            <a href="login.html">Masuk</a>
            <a href="register.html">Daftar</a>
            <a href="#/dashboard" data-link>Dashboard Siswa</a>
            <a href="admin.html">Dashboard Admin</a>
          </div>
          <div>
            <h4>Kontak</h4>
            <a href="mailto:lostfound@kampus.ac.id">lostfound@kampus.ac.id</a>
            <a href="tel:+62211234567">+62 21 1234 567</a>
            <span style="display:block;padding:4px 0;font-size:.9rem;">Unit Kemahasiswaan<br>Gedung Rektorat Lt. 1</span>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Lost and Found Kampus. Dibuat untuk tujuan demonstrasi proyek kampus.</span>
          <span>Privasi · Syarat &amp; Ketentuan · Bantuan</span>
        </div>
      </div>`;
  }

  /* ---------------- Components ---------------- */
  function itemCard(item) { return Items.cardHTML(item); }

  function searchBoxHTML(opts) {
    opts = opts || {};
    return `
      <div class="search-wrap">
        <div class="search-row">
          <div class="search-field search-icon-input">
            <label for="sq">Cari Barang</label>
            <input class="input" id="sq" placeholder="Cari barang yang hilang, misalnya dompet, HP, laptop..." value="${esc(opts.q || '')}">
          </div>
          <div class="search-field">
            <label for="sc">Kategori</label>
            <select class="select" id="sc">
              <option value="all">Semua Kategori</option>
              ${Items.CATEGORIES.map(c => `<option value="${c}" ${opts.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="search-field">
            <label for="sl">Lokasi</label>
            <input class="input" id="sl" placeholder="Mis. Perpustakaan" value="${esc(opts.location || '')}">
          </div>
          <div class="search-field">
            <label for="ss">Status</label>
            <select class="select" id="ss">
              <option value="all">Semua</option>
              <option value="lost" ${opts.type === 'lost' ? 'selected' : ''}>Hilang</option>
              <option value="found" ${opts.type === 'found' ? 'selected' : ''}>Ditemukan</option>
            </select>
          </div>
          <div class="search-field btn-field">
            <button class="btn btn-primary" id="sBtn">Cari</button>
          </div>
        </div>
      </div>`;
  }

  function bindSearch(container, onSearch) {
    const get = () => ({
      q: $('#sq', container).value.trim(),
      category: $('#sc', container).value,
      location: $('#sl', container).value.trim(),
      type: $('#ss', container).value
    });
    $('#sBtn', container).addEventListener('click', () => onSearch(get()));
    ['sq', 'sl'].forEach(id => $('#' + id, container).addEventListener('keydown', e => { if (e.key === 'Enter') onSearch(get()); }));
  }

  function statsBand() {
    const items = Storage.getItems();
    const lost = items.filter(i => i.type === 'lost').length;
    const found = items.filter(i => i.type === 'found').length;
    const returned = items.filter(i => i.status === 'returned').length;
    const students = Storage.getUsers().filter(u => u.role === 'student').length;
    return `
      <div class="stats-band">
        <div class="stat-card reveal"><div class="ico">🔍</div><div class="n" data-count="${lost}">0</div><div class="l">Barang Hilang</div></div>
        <div class="stat-card reveal"><div class="ico">📦</div><div class="n" data-count="${found}">0</div><div class="l">Barang Ditemukan</div></div>
        <div class="stat-card reveal"><div class="ico">✅</div><div class="n" data-count="${returned}">0</div><div class="l">Berhasil Dikembalikan</div></div>
        <div class="stat-card reveal"><div class="ico">🎓</div><div class="n" data-count="${students}">0</div><div class="l">Mahasiswa Terdaftar</div></div>
      </div>
      <p class="demo-note">* Statistik demo menggunakan data sampel, belum terhubung ke database resmi.</p>`;
  }

  function animateCounts() {
    $$('.stat-card .n[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const dur = 900; const start = performance.now();
      function step(t) {
        const p = Math.min(1, (t - start) / dur);
        el.textContent = Math.floor(p * target).toLocaleString('id-ID');
        if (p < 1) requestAnimationFrame(step); else el.textContent = target.toLocaleString('id-ID');
      }
      requestAnimationFrame(step);
    });
  }

  /* ---------------- Pages ---------------- */
  const pages = {};

  pages.home = function () {
    const items = Storage.getItems();
    const recentLost = items.filter(i => i.type === 'lost' && i.status !== 'rejected').slice(0, 4);
    const recentFound = items.filter(i => i.type === 'found' && i.status !== 'rejected').slice(0, 4);
    return `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="hero-eyebrow">🎓 Platform Lost &amp; Found Kampus</span>
            <h1>Barang Hilang?<br><span class="hl">Temukan Kembali</span> di Sini!</h1>
            <p class="lead">Platform Lost and Found Kampus membantu mahasiswa menemukan barang yang hilang dan mengembalikan barang yang ditemukan dengan lebih mudah, cepat, dan praktis.</p>
            <div class="hero-cta">
              <button class="btn btn-primary" onclick="App.navigate('/lost')">🔍 Cari Barang</button>
              <button class="btn btn-navy" onclick="App.navigate('/report')">📝 Laporkan Barang</button>
            </div>
            <div class="hero-stats">
              <div class="stat"><div class="n">${items.filter(i => i.type === 'lost').length}+</div><div class="l">Laporan Hilang</div></div>
              <div class="stat"><div class="n">${items.filter(i => i.type === 'found').length}+</div><div class="l">Barang Ditemukan</div></div>
              <div class="stat"><div class="n">${items.filter(i => i.status === 'returned').length}+</div><div class="l">Dikembalikan</div></div>
            </div>
          </div>
          <div class="hero-preview">
            <div class="preview-top"><i></i><i></i><i></i></div>
            <div class="preview-cards">
              <div class="preview-card"><div class="ph">👛</div><div class="ln"></div><div class="ln s"></div><span class="tag">Hilang</span></div>
              <div class="preview-card"><div class="ph">📱</div><div class="ln"></div><div class="ln s"></div><span class="tag">Ditemukan</span></div>
              <div class="preview-card"><div class="ph">🎒</div><div class="ln"></div><div class="ln s"></div><span class="tag">Hilang</span></div>
              <div class="preview-card"><div class="ph">🔑</div><div class="ln"></div><div class="ln s"></div><span class="tag">Ditemukan</span></div>
            </div>
          </div>
        </div>
      </section>

      <div class="container">
        <div class="search-wrap" id="homeSearch"></div>
      </div>

      <section class="section">
        <div class="container">
          <div class="section-head between">
            <div>
              <span class="eyebrow">Barang Hilang</span>
              <h2>Baru Saja Dilaporkan Hilang</h2>
            </div>
            <a href="#/lost" data-link class="btn btn-outline">Lihat Semua Barang Hilang →</a>
          </div>
          <div id="homeLost"></div>
        </div>
      </section>

      <section class="section alt">
        <div class="container">
          <div class="section-head between">
            <div>
              <span class="eyebrow">Barang Ditemukan</span>
              <h2>Barang yang Ditemukan Mahasiswa</h2>
            </div>
            <a href="#/found" data-link class="btn btn-outline">Lihat Semua Barang Ditemukan →</a>
          </div>
          <div id="homeFound"></div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Cara Kerja</span>
            <h2>Tiga Langkah Mudah</h2>
            <p>Mengembalikan atau menemukan barang tidak pernah semudah ini.</p>
          </div>
          <div class="steps">
            <div class="step reveal"><span class="num">1</span><h3>Laporkan atau Cari Barang</h3><p>Mahasiswa dapat melaporkan barang hilang atau mencari barang yang sudah ditemukan orang lain.</p></div>
            <div class="step reveal"><span class="num">2</span><h3>Temukan Informasi</h3><p>Lihat foto, deskripsi, kategori, dan lokasi untuk mengenali barang yang Anda cari.</p></div>
            <div class="step reveal"><span class="num">3</span><h3>Hubungi &amp; Ambil Barang</h3><p>Hubungi pelapor melalui platform dan atur pengembalian barang dengan aman.</p></div>
          </div>
        </div>
      </section>

      <section class="section alt">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Fitur Unggulan</span>
            <h2>Kenapa Memilih Lost and Found Kampus?</h2>
          </div>
          <div class="bento">
            <div class="feature-card reveal"><div class="icon">📝</div><h3>Pelaporan Mudah</h3><p>Form pelaporan sederhana dengan upload foto dan kategori terstruktur.</p></div>
            <div class="feature-card reveal"><div class="icon">🔎</div><h3>Pencarian Cerdas</h3><p>Cari berdasarkan nama, kata kunci, lokasi, kategori, dan tanggal.</p></div>
            <div class="feature-card reveal"><div class="icon">📋</div><h3>Info Barang Detail</h3><p>Foto, deskripsi lengkap, lokasi, dan tanggal kejadian dalam satu halaman.</p></div>
            <div class="feature-card reveal"><div class="icon">🤝</div><h3> Kontak Langsung</h3><p>Hubungi penemu barang melalui mekanisme kontak yang terlindungi.</p></div>
            <div class="feature-card reveal"><div class="icon">🔄</div><h3>Status Pengembalian</h3><p>Pantau status barang hingga berhasil dikembalikan ke pemiliknya.</p></div>
            <div class="feature-card reveal"><div class="icon">🎓</div><h3>Antarmuka Ramah Siswa</h3><p>Desain modern, ringan, dan mudah digunakan oleh seluruh warga kampus.</p></div>
            <div class="feature-card reveal"><div class="icon">📱</div><h3>Responsif di Semua Perangkat</h3><p>Tampil optimal di ponsel, tablet, dan desktop.</p></div>
            <div class="feature-card reveal"><div class="icon">🔒</div><h3>Privasi Terjaga</h3><p>Detail sensitif tidak dipublikasikan secara terbuka.</p></div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Statistik Platform</span>
            <h2>Dampak Lost and Found Kampus</h2>
            <p>Data demonstrasi untuk menggambarkan potensi platform.</p>
          </div>
          ${statsBand()}
        </div>
      </section>

      <section class="section alt">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Testimoni</span>
            <h2>Apa Kata Mahasiswa</h2>
            <p>Testimoni berikut adalah konten demonstrasi, bukan ulasan pengguna nyata.</p>
          </div>
          <div class="testi-grid">
            <div class="testi reveal">
              <div class="stars">★★★★★</div>
              <p>"Saya menemukan dompet saya dalam dua hari berkat platform ini. Prosesnya cepat dan kontak pelapornya mudah!"</p>
              <div class="who"><span class="avatar">BS</span><div><b>Budi Santoso</b><span>Teknik Informatika '22</span></div></div>
            </div>
            <div class="testi reveal">
              <div class="stars">★★★★★</div>
              <p>"Antarmukanya bersih dan mudah dipahami. Saya bisa melaporkan HP yang saya temukan dalam hitungan menit."</p>
              <div class="who"><span class="avatar">SN</span><div><b>Siti Nurhaliza</b><span>Manajemen '21</span></div></div>
            </div>
            <div class="testi reveal">
              <div class="stars">★★★★☆</div>
              <p>"Filter pencarian berdasarkan lokasi sangat membantu. Saya langsung tahu barang mana yang relevan untuk dicek."</p>
              <div class="who"><span class="avatar">AW</span><div><b>Andi Wijaya</b><span>Hukum '23</span></div></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="cta-band">
            <div>
              <h2>Barang Anda Hilang atau Ditemukan?</h2>
              <p>Mulai sekarang. Laporkan atau cari barang hanya dalam beberapa menit.</p>
            </div>
            <div class="flex">
              <button class="btn btn-primary" onclick="App.navigate('/report')">Laporkan Barang</button>
              <button class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,.4)" onclick="App.navigate('/lost')">Cari Barang</button>
            </div>
          </div>
        </div>
      </section>`;
  };

  pages.listing = function (type) {
    return `
      <section class="page-hero">
        <div class="container">
          <div class="breadcrumb"><a href="#/" data-link>Beranda</a> / ${type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan'}</div>
          <h1>${type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan'}</h1>
          <p>${type === 'lost' ? 'Daftar barang yang dilaporkan hilang oleh mahasiswa.' : 'Daftar barang yang ditemukan dan menunggu pemiliknya.'}</p>
        </div>
      </section>
      <section class="section" style="padding-top:30px;">
        <div class="container">
          <div id="listingSearch"></div>
          <div class="toolbar">
            <div class="filter-pills" id="catPills"></div>
            <div class="flex" style="gap:8px;">
              <label class="muted" style="font-size:.85rem;">Urutkan:</label>
              <select class="select" id="sortBy" style="width:auto;padding:7px 10px;">
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
              </select>
            </div>
          </div>
          <div id="listingGrid"></div>
        </div>
      </section>`;
  };

  pages.detail = function (id) {
    const item = Storage.getItemById(id);
    if (!item) {
      return `<section class="section"><div class="container"><div class="state"><div class="ico">🚫</div><h3>Barang tidak ditemukan</h3><p>Item mungkin telah dihapus atau tidak tersedia.</p><a class="btn btn-primary mt-16" href="#/" data-link>Kembali ke Beranda</a></div></div></section>`;
    }
    const reporter = Items.reporterOf(item);
    const rName = reporter ? reporter.name : 'Pelapor Anonim';
    const rInitials = Items.initials(rName);
    const typeBadge = item.type === 'lost' ? 'Hilang' : 'Ditemukan';
    const contactBtnLabel = item.type === 'lost' ? 'Hubungi Pelapor (Saya Menemukan)' : 'Hubungi Penemu (Saya Pemilik)';

    return `
      <section class="page-hero">
        <div class="container">
          <div class="breadcrumb"><a href="#/" data-link>Beranda</a> / <a href="#/${item.type}" data-link>${item.type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan'}</a> / Detail</div>
        </div>
      </section>
      <section class="section" style="padding-top:30px;">
        <div class="container">
          <div class="detail-grid">
            <div class="detail-photo"><img src="${item.photo}" alt="${esc(item.name)}" onerror="this.src='${Items.placeholderImg(item.name)}'"></div>
            <div class="detail-info">
              <div class="meta-row">
                <span class="badge ${item.type}">${typeBadge}</span>
                <span class="badge ${item.status}">${Items.STATUS_LABEL[item.status] || item.status}</span>
                <span class="badge">${esc(item.category)}</span>
              </div>
              <h1>${esc(item.name)}</h1>
              <p class="muted">Dilaporkan ${fmtDate(item.createdAt)} · ${Items.fmtRelative(item.createdAt)}</p>
              <dl>
                <dt>Kategori</dt><dd>${esc(item.category)}</dd>
                <dt>Lokasi</dt><dd>📍 ${esc(item.location || '-')}</dd>
                <dt>${item.type === 'lost' ? 'Tanggal Hilang' : 'Tanggal Ditemukan'}</dt><dd>${fmtDate(item.date)}</dd>
                <dt>Status</dt><dd>${Items.STATUS_LABEL[item.status] || item.status}</dd>
              </dl>
              <div class="desc">
                <strong>Deskripsi:</strong>
                <p class="mt-12">${esc(item.description || '-')}</p>
                ${item.additional ? `<p class="mt-12 muted"><strong>Info Tambahan:</strong> ${esc(item.additional)}</p>` : ''}
              </div>
              <div class="reporter-card">
                <span class="avatar">${rInitials}</span>
                <div>
                  <div style="font-weight:600;">${esc(rName)}</div>
                  <div class="muted" style="font-size:.82rem;">${reporter && reporter.faculty ? esc(reporter.faculty) : 'Anggota Kampus'}</div>
                </div>
              </div>
              <p class="muted mt-12" style="font-size:.82rem;">🔒 Untuk keamanan, detail verifikasi tambahan hanya dibagikan kepada yang mengklaim kepemilikan.</p>
              <div class="detail-actions">
                <button class="btn btn-primary" onclick="App.openContact('${item.id}')">📞 ${contactBtnLabel}</button>
                <button class="btn btn-outline" onclick="App.openReportListing('${item.id}')">🚩 Laporkan Listing Mencurigakan</button>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  };

  pages.report = function () {
    return `
      <section class="page-hero">
        <div class="container">
          <div class="breadcrumb"><a href="#/" data-link>Beranda</a> / Laporkan Barang</div>
          <h1>Laporkan Barang</h1>
          <p>Pilih jenis laporan: barang yang hilang atau barang yang Anda temukan.</p>
        </div>
      </section>
      <section class="section" style="padding-top:30px;">
        <div class="container" style="max-width:760px;">
          <div class="filter-pills mb-16" style="justify-content:center;">
            <button class="pill active" data-rtype="lost">🔍 Barang Hilang</button>
            <button class="pill" data-rtype="found">📦 Barang Ditemukan</button>
          </div>
          <div class="panel">
            <form id="reportForm" novalidate>
              <input type="hidden" id="rType" value="lost">
              <div class="form-grid">
                <div class="field">
                  <label>Nama Barang *</label>
                  <input class="input" id="rName" placeholder="Contoh: Dompet kulit coklat">
                  <div class="field-error">Wajib diisi.</div>
                </div>
                <div class="field">
                  <label>Kategori *</label>
                  <select class="select" id="rCat">
                    <option value="">Pilih kategori...</option>
                    ${Items.CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
                  </select>
                  <div class="field-error">Wajib diisi.</div>
                </div>
                <div class="field">
                  <label>${'Lokasi'} ${'Terakhir Diketahui / Ditemukan'} *</label>
                  <input class="input" id="rLoc" placeholder="Contoh: Perpustakaan Lt. 2">
                  <div class="field-error">Wajib diisi.</div>
                </div>
                <div class="field">
                  <label>Tanggal *</label>
                  <input type="date" class="input" id="rDate">
                  <div class="field-error">Wajib diisi.</div>
                </div>
                <div class="field full">
                  <label>Foto Barang</label>
                  <div class="dropzone" id="rDrop">
                    <img class="preview" id="rPreview" style="display:none;">
                    <div class="dz-icon">🖼️</div>
                    <p><strong>Klik untuk unggah</strong> atau seret gambar ke sini</p>
                    <div class="dz-hint">JPG/PNG, maksimal 2.5MB. Foto opsional namun sangat disarankan.</div>
                    <input type="file" id="rPhoto" accept="image/*" hidden>
                  </div>
                </div>
                <div class="field full">
                  <label>Deskripsi Barang *</label>
                  <textarea class="textarea" id="rDesc" rows="4" placeholder="Jelaskan ciri-ciri barang: warna, merek, isi, kondisi, dll."></textarea>
                  <div class="field-error">Wajib diisi, minimal 10 karakter.</div>
                </div>
                <div class="field full">
                  <label>Informasi Tambahan</label>
                  <textarea class="textarea" id="rAdd" rows="2" placeholder="Gantungan kunci, stiker, dll. (opsional)"></textarea>
                </div>
                <div class="field">
                  <label>Kontak (No. HP/Email) *</label>
                  <input class="input" id="rContact" placeholder="08xxxxxxxxxx">
                  <div class="field-error">Wajib diisi.</div>
                </div>
                <div class="field">
                  <label>Nama Pelapor</label>
                  <input class="input" id="rReporter" placeholder="Nama Anda">
                </div>
              </div>
              <div class="between mt-16">
                <p class="muted" style="font-size:.8rem;">* Wajib diisi. Status awal: Pending Verifikasi.</p>
                <div class="flex">
                  <button type="button" class="btn btn-outline" onclick="App.navigate('/')">Batal</button>
                  <button type="submit" class="btn btn-primary" id="rSubmit">Kirim Laporan</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>`;
  };

  pages.about = function () {
    return `
      <section class="page-hero">
        <div class="container">
          <div class="breadcrumb"><a href="#/" data-link>Beranda</a> / Tentang Kami</div>
          <h1>Tentang Lost and Found Kampus</h1>
          <p>Satu platform terpusat untuk seluruh kebutuhan barang hilang &amp; ditemukan di kampus.</p>
        </div>
      </section>
      <section class="section">
        <div class="container" style="max-width:820px;">
          <p class="lead" style="font-size:1.1rem;color:var(--text);">Lost and Found Kampus adalah platform digital yang dirancang untuk membantu mahasiswa, staf, dan dosen menemukan kembali barang yang hilang di lingkungan universitas. Dengan sistem terpusat, pelaporan dan pencarian menjadi lebih cepat, aman, dan terorganisir.</p>
          <h2 class="mt-24">Visi Kami</h2>
          <p class="mt-12">Menciptakan lingkungan kampus yang saling membantu, di mana setiap barang hilang memiliki peluang besar untuk kembali ke pemiliknya melalui kepedulian warga kampus dan teknologi yang mudah diakses.</p>
          <h2 class="mt-24">Misi Kami</h2>
          <ul style="list-style:disc;padding-left:22px;margin-top:12px;display:grid;gap:8px;">
            <li>Menyediakan platform pelaporan barang hilang dan ditemukan yang mudah digunakan.</li>
            <li>Mempermudah pencarian dengan filter kategori, lokasi, dan tanggal.</li>
            <li>Menjaga privasi pengguna melalui mekanisme kontak yang terlindungi.</li>
            <li>Mendorong budaya kejujuran dan gotong-royong di lingkungan kampus.</li>
          </ul>
          <h2 class="mt-24">Cara Kerja Platform</h2>
          <p class="mt-12">Mahasiswa melaporkan barang hilang atau menemukan, lalu pengguna lain dapat mencari dan menghubungi pelapor melalui platform. Admin kampus memverifikasi setiap laporan untuk menjaga kualitas informasi. Setelah barang kembali, status diperbarui menjadi "Berhasil Dikembalikan".</p>
          <div class="cta-band mt-24">
            <div><h2>Siap memulai?</h2><p>Bergabunglah dan bantu warga kampus menemukan barang mereka.</p></div>
            <a class="btn btn-primary" href="register.html">Daftar Sekarang</a>
          </div>
        </div>
      </section>`;
  };

  pages.dashboard = function () {
    if (!Auth.requireAuth()) return '';
    const u = Auth.currentUser();
    if (u.role === 'admin') { location.href = 'admin.html'; return ''; }
    const myItems = Storage.getItems().filter(i => i.userId === u.id);
    const lost = myItems.filter(i => i.type === 'lost');
    const found = myItems.filter(i => i.type === 'found');
    const returned = myItems.filter(i => i.status === 'returned');
    const notifs = Storage.getNotifs(u.id);
    return `
      <section class="page-hero">
        <div class="container">
          <div class="breadcrumb"><a href="#/" data-link>Beranda</a> / Dashboard</div>
          <h1>Halo, ${esc(u.name.split(' ')[0])}! 👋</h1>
          <p>Kelola laporan barang hilang dan ditemukan Anda di sini.</p>
        </div>
      </section>
      <div class="container">
        <div class="dash-layout">
          <aside class="dash-side">
            <nav class="dash-nav" id="dashNav">
              <a href="#/dashboard/overview" class="active" data-dash="overview"><span class="em">📊</span> Ringkasan</a>
              <a href="#/dashboard/lost" data-dash="lost"><span class="em">🔍</span> Laporan Hilang Saya</a>
              <a href="#/dashboard/found" data-dash="found"><span class="em">📦</span> Laporan Ditemukan Saya</a>
              <a href="#/dashboard/returned" data-dash="returned"><span class="em">✅</span> Berhasil Dikembalikan</a>
              <a href="#/dashboard/notif" data-dash="notif"><span class="em">🔔</span> Notifikasi${notifs.filter(n=>!n.read).length ? ` <span class="badge" style="background:var(--danger);color:#fff;margin-left:auto;">${notifs.filter(n=>!n.read).length}</span>` : ''}</a>
              <a href="#/dashboard/profile" data-dash="profile"><span class="em">⚙️</span> Profil Saya</a>
              <a href="javascript:Auth.logout()"><span class="em">🚪</span> Keluar</a>
            </nav>
          </aside>
          <main class="dash-main" id="dashMain">
            <div class="dash-head">
              <h1 id="dashTitle">Ringkasan Aktivitas</h1>
              <a class="btn btn-primary" href="#/report" data-link>+ Laporkan Barang</a>
            </div>
            <div class="dash-cards" id="dashCards"></div>
            <div id="dashContent"></div>
          </main>
        </div>
      </div>`;
  };

  /* ---------------- Page controllers (post-render) ---------------- */
  const controllers = {};

  controllers.home = function () {
    const sh = $('#homeSearch'); if (sh) {
      sh.innerHTML = searchBoxHTML();
      bindSearch(sh, (q) => {
        const params = new URLSearchParams();
        if (q.q) params.set('q', q.q);
        if (q.category !== 'all') params.set('cat', q.category);
        if (q.location) params.set('loc', q.location);
        if (q.type !== 'all') params.set('type', q.type);
        location.hash = '/search?' + params.toString();
      });
    }
    const hl = $('#homeLost');
    if (hl) Items.renderGrid(hl, Storage.getItems().filter(i => i.type === 'lost' && i.status !== 'rejected').slice(0, 4), { emptyMsg: 'Belum ada laporan hilang' });
    const hf = $('#homeFound');
    if (hf) Items.renderGrid(hf, Storage.getItems().filter(i => i.type === 'found' && i.status !== 'rejected').slice(0, 4), { emptyMsg: 'Belum ada laporan ditemukan' });
    animateCounts();
    initReveal();
  };

  controllers.listing = function (type, query) {
    const sh = $('#listingSearch');
    const initial = query || {};
    sh.innerHTML = searchBoxHTML({ q: initial.q, category: initial.cat, location: initial.loc, type: initial.type || type });
    bindSearch(sh, (q) => renderListing(type, q));

    // category pills
    const pills = $('#catPills');
    pills.innerHTML = `<button class="pill active" data-cat="all">Semua</button>` +
      Items.CATEGORIES.map(c => `<button class="pill" data-cat="${c}">${c}</button>`).join('');
    let activeCat = 'all';
    pills.addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      pills.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      b.classList.add('active'); activeCat = b.dataset.cat; renderListing(type, currentFilters());
    });

    $('#sortBy').addEventListener('change', () => renderListing(type, currentFilters()));

    function currentFilters() {
      return {
        q: $('#sq').value.trim(), category: activeCat,
        location: $('#sl').value.trim(), type: $('#ss').value
      };
    }
    function renderListing(t, f) {
      const grid = $('#listingGrid');
      Items.renderGrid(grid, [], { loading: true });
      setTimeout(() => {
        let items = Items.search(Object.assign({ type: t }, f));
        const sort = $('#sortBy').value;
        if (sort === 'oldest') items = items.slice().reverse();
        Items.renderGrid(grid, items, { emptyMsg: 'Tidak ada barang ditemukan', emptySub: 'Coba ubah kata kunci atau filter.' });
      }, 350);
    }
    renderListing(type, currentFilters());
  };

  controllers.detail = function () { initReveal(); };

  controllers.report = function () {
    const form = $('#reportForm'); if (!form) return;
    let photoData = null;
    const pills = $$('.pill[data-rtype]');
    pills.forEach(p => p.addEventListener('click', () => {
      pills.forEach(x => x.classList.remove('active')); p.classList.add('active');
      $('#rType').value = p.dataset.rtype;
    }));
    const drop = $('#rDrop'), fileInput = $('#rPhoto'), preview = $('#rPreview');
    drop.addEventListener('click', () => fileInput.click());
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
    drop.addEventListener('drop', async e => {
      e.preventDefault(); drop.classList.remove('drag');
      if (e.dataTransfer.files[0]) { fileInput.files = e.dataTransfer.files; fileInput.dispatchEvent(new Event('change')); }
    });
    fileInput.addEventListener('change', async () => {
      photoData = await Items.handleImageInput(fileInput, preview);
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const u = Auth.currentUser();
      const data = {
        type: $('#rType').value,
        name: $('#rName').value, category: $('#rCat').value,
        location: $('#rLoc').value, date: $('#rDate').value,
        description: $('#rDesc').value, additional: $('#rAdd').value,
        contact: $('#rContact').value, photo: photoData
      };
      const v = Items.validateReport(data);
      // clear errors
      $$('.field').forEach(f => f.classList.remove('error'));
      if (!v.ok) {
        Object.keys(v.errors).forEach(k => {
          const map = { name: 'rName', category: 'rCat', location: 'rLoc', date: 'rDate', description: 'rDesc', contact: 'rContact' };
          const id = map[k]; if (id) $('#' + id).closest('.field').classList.add('error');
        });
        Toast.show('Periksa kembali isian form Anda.', 'error'); return;
      }
      const btn = $('#rSubmit'); btn.disabled = true; btn.textContent = 'Mengirim...';
      setTimeout(() => {
        const user = Auth.currentUser();
        const item = Items.create(Object.assign({}, data, {
          userId: user ? user.id : 'guest',
          status: 'pending'
        }));
        // Auto-approve demo (admin verify step simulated): set active after short delay
        setTimeout(() => Storage.updateItem(item.id, { status: 'active' }), 1500);
        if (user) Storage.addNotif({ userId: user.id, title: 'Laporan terkirim', body: `"${item.name}" sedang diverifikasi admin.` });
        Toast.show('Laporan berhasil dikirim! Status: Pending Verifikasi.', 'success');
        setTimeout(() => App.navigate('/item/' + item.id), 900);
      }, 600);
    });
  };

  controllers.dashboard = function (sub) {
    const u = Auth.currentUser(); if (!u) return;
    sub = sub || 'overview';
    $$('#dashNav a[data-dash]').forEach(a => a.classList.toggle('active', a.dataset.dash === sub));
    const myItems = Storage.getItems().filter(i => i.userId === u.id);
    const lost = myItems.filter(i => i.type === 'lost');
    const found = myItems.filter(i => i.type === 'found');
    const returned = myItems.filter(i => i.status === 'returned');
    const pending = myItems.filter(i => i.status === 'pending');

    $('#dashTitle').textContent = ({
      overview: 'Ringkasan Aktivitas', lost: 'Laporan Hilang Saya', found: 'Laporan Ditemukan Saya',
      returned: 'Berhasil Dikembalikan', notif: 'Notifikasi', profile: 'Profil Saya'
    })[sub];

    $('#dashCards').innerHTML = `
      <div class="stat-card"><div class="ico">🔍</div><div class="n">${lost.length}</div><div class="l">Hilang Saya</div></div>
      <div class="stat-card"><div class="ico">📦</div><div class="n">${found.length}</div><div class="l">Ditemukan Saya</div></div>
      <div class="stat-card"><div class="ico">⏳</div><div class="n">${pending.length}</div><div class="l">Pending</div></div>
      <div class="stat-card"><div class="ico">✅</div><div class="n">${returned.length}</div><div class="l">Dikembalikan</div></div>`;

    const content = $('#dashContent');
    if (sub === 'overview') {
      content.innerHTML = `<div class="panel"><h2>Aktivitas Terbaru</h2><div id="ovGrid"></div></div>`;
      Items.renderGrid($('#ovGrid'), myItems.slice(0, 6), { emptyMsg: 'Belum ada laporan', emptySub: 'Mulai laporkan barang Anda sekarang.' });
    } else if (sub === 'lost' || sub === 'found' || sub === 'returned') {
      const list = sub === 'lost' ? lost : sub === 'found' ? found : returned;
      content.innerHTML = `<div class="panel"><h2>${sub === 'lost' ? 'Barang Hilang' : sub === 'found' ? 'Barang Ditemukan' : 'Berhasil Dikembalikan'} <span class="muted" style="font-size:.85rem;">(${list.length})</span></h2><div id="subGrid"></div></div>`;
      Items.renderGrid($('#subGrid'), list, { emptyMsg: 'Belum ada data' });
      bindItemActions($('#subGrid'), u);
    } else if (sub === 'notif') {
      const notifs = Storage.getNotifs(u.id);
      Storage.markAllRead(u.id);
      content.innerHTML = `<div class="panel"><h2>Notifikasi Terbaru</h2>${notifs.length ? notifs.map(n => `
        <div style="padding:14px;border-bottom:1px solid var(--border);">
          <div style="font-weight:600;">${esc(n.title)}</div>
          <div class="muted" style="font-size:.88rem;">${esc(n.body)}</div>
          <div class="muted" style="font-size:.75rem;margin-top:4px;">${Items.fmtRelative(n.createdAt)}</div>
        </div>`).join('') : '<div class="state"><div class="ico">🔔</div><h3>Tidak ada notifikasi</h3></div>'}</div>`;
    } else if (sub === 'profile') {
      content.innerHTML = `<div class="panel"><h2>Profil Saya</h2>
        <div class="form-grid">
          <div class="field"><label>Nama Lengkap</label><input class="input" id="pName" value="${esc(u.name)}"></div>
          <div class="field"><label>Email</label><input class="input" value="${esc(u.email)}" disabled></div>
          <div class="field"><label>Fakultas</label><input class="input" id="pFaculty" value="${esc(u.faculty || '')}"></div>
          <div class="field"><label>No. Telepon</label><input class="input" id="pPhone" value="${esc(u.phone || '')}"></div>
        </div>
        <button class="btn btn-primary mt-16" id="pSave">Simpan Perubahan</button>
      </div>`;
      $('#pSave').addEventListener('click', () => {
        Storage.updateUser(u.id, { name: $('#pName').value, faculty: $('#pFaculty').value, phone: $('#pPhone').value });
        Toast.show('Profil diperbarui.', 'success');
        Auth.renderAuthArea($('#authArea'));
      });
    }

    // re-render dash nav badge after marking read
    if (sub === 'notif') { /* nav already updated */ }
  };

  function bindItemActions(container, user) {
    container.querySelectorAll('.item-card').forEach(c => {
      const id = c.dataset.id;
      const item = Storage.getItemById(id);
      const actions = c.querySelector('.card-actions');
      if (!item || item.userId !== user.id) return;
      actions.innerHTML = `
        <button class="btn btn-outline btn-sm" data-act="view">Lihat</button>
        <button class="btn btn-outline btn-sm" data-act="edit">Edit</button>
        <button class="btn btn-danger btn-sm" data-act="del">Hapus</button>`;
      actions.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
        const act = b.dataset.act;
        if (act === 'view') App.navigate('/item/' + id);
        else if (act === 'edit') openEditModal(id);
        else if (act === 'del') openDeleteModal(id);
      });
      c.querySelector('.img-wrap').removeEventListener;
    });
  }

  function openEditModal(id) {
    const item = Storage.getItemById(id);
    if (!item) return;
    Modal.open(`
      <div class="modal-head"><h3>Edit Laporan</h3><button class="modal-close" onclick="Modal.close()">×</button></div>
      <div class="modal-body">
        <div class="field"><label>Nama Barang</label><input class="input" id="eName" value="${esc(item.name)}"></div>
        <div class="field"><label>Lokasi</label><input class="input" id="eLoc" value="${esc(item.location)}"></div>
        <div class="field"><label>Deskripsi</label><textarea class="textarea" id="eDesc" rows="3">${esc(item.description)}</textarea></div>
        <div class="field"><label>Status</label><select class="select" id="eStatus">${Items.STATUSES.map(s => `<option value="${s}" ${item.status === s ? 'selected' : ''}>${Items.STATUS_LABEL[s]}</option>`).join('')}</select></div>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" onclick="Modal.close()">Batal</button><button class="btn btn-primary" id="eSave">Simpan</button></div>`);
    $('#eSave').addEventListener('click', () => {
      Storage.updateItem(id, { name: $('#eName').value, location: $('#eLoc').value, description: $('#eDesc').value, status: $('#eStatus').value });
      Modal.close(); Toast.show('Laporan diperbarui.', 'success');
      App.rerender();
    });
  }
  function openDeleteModal(id) {
    const item = Storage.getItemById(id);
    Modal.open(`
      <div class="modal-head"><h3>Hapus Laporan?</h3><button class="modal-close" onclick="Modal.close()">×</button></div>
      <div class="modal-body"><p>Anda yakin ingin menghapus laporan <strong>"${esc(item.name)}"</strong>? Tindakan ini tidak dapat dibatalkan.</p></div>
      <div class="modal-foot"><button class="btn btn-outline" onclick="Modal.close()">Batal</button><button class="btn btn-danger" id="dConfirm">Hapus</button></div>`);
    $('#dConfirm').addEventListener('click', () => {
      Storage.deleteItem(id); Modal.close(); Toast.show('Laporan dihapus.', 'success'); App.rerender();
    });
  }

  /* ---------------- Contact & report listing ---------------- */
  function openContact(id) {
    if (!Auth.requireAuth()) return;
    const item = Storage.getItemById(id); if (!item) return;
    const reporter = Items.reporterOf(item);
    Modal.open(`
      <div class="modal-head"><h3>Hubungi Pelapor</h3><button class="modal-close" onclick="Modal.close()">×</button></div>
      <div class="modal-body">
        <p>Anda akan menghubungi pelapor untuk barang <strong>"${esc(item.name)}"</strong>.</p>
        <div class="reporter-card mt-16"><span class="avatar">${Items.initials(reporter ? reporter.name : '?')}</span><div><div style="font-weight:600;">${esc(reporter ? reporter.name : 'Pelapor')}</div><div class="muted" style="font-size:.82rem;">${esc(reporter ? reporter.faculty : '')}</div></div></div>
        <div class="field mt-16"><label>Kontak Pelapor</label><input class="input" value="${esc(item.contact)}" readonly></div>
        <div class="field"><label>Pesan Singkat</label><textarea class="textarea" rows="3" placeholder="Halo, saya merasa barang ini milik saya..." id="cMsg"></textarea></div>
        <p class="muted" style="font-size:.8rem;">🔒 Untuk keamanan, jangan bagikan detail verifikasi sensitif sebelum bertemu langsung. Pilih lokasi publik untuk pengembalian.</p>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" onclick="Modal.close()">Tutup</button><button class="btn btn-primary" id="cSend">Kirim Pesan</button></div>`);
    $('#cSend').addEventListener('click', () => {
      const msg = $('#cMsg').value.trim();
      if (!msg) { Toast.show('Tulis pesan terlebih dahulu.', 'warning'); return; }
      Storage.addNotif({ userId: item.userId, title: 'Pesan baru untuk laporan Anda', body: msg.slice(0, 120) });
      Modal.close(); Toast.show('Pesan terkirim ke pelapor. Pantau notifikasi Anda.', 'success');
    });
  }

  function openReportListing(id) {
    const item = Storage.getItemById(id); if (!item) return;
    Modal.open(`
      <div class="modal-head"><h3>Laporkan Listing Mencurigakan</h3><button class="modal-close" onclick="Modal.close()">×</button></div>
      <div class="modal-body">
        <p>Laporkan listing <strong>"${esc(item.name)}"</strong> jika mencurigakan, tidak pantas, atau menyalahgunakan platform.</p>
        <div class="field mt-16"><label>Alasan Laporan</label><textarea class="textarea" rows="3" id="rReason" placeholder="Jelaskan alasan laporan Anda..."></textarea></div>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" onclick="Modal.close()">Batal</button><button class="btn btn-danger" id="rConfirm">Kirim Laporan</button></div>`);
    $('#rConfirm').addEventListener('click', () => {
      const reason = $('#rReason').value.trim();
      if (!reason) { Toast.show('Isi alasan laporan.', 'warning'); return; }
      Storage.addReport({ itemId: id, reporterId: Auth.currentUser() ? Auth.currentUser().id : 'guest', reason, status: 'pending' });
      Modal.close(); Toast.show('Laporan terkirim ke admin. Terima kasih.', 'success');
    });
  }

  /* ---------------- Router ---------------- */
  function parseHash() {
    let h = location.hash.replace(/^#\/?/, '');
    const [path, queryStr] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    const query = {};
    if (queryStr) queryStr.split('&').forEach(p => { const [k, v] = p.split('='); query[k] = decodeURIComponent(v || ''); });
    return { parts, query };
  }

  function render() {
    const { parts, query } = parseHash();
    const view = $('#view');
    let route = parts[0] || 'home';
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (route === 'lost') { view.innerHTML = pages.listing('lost'); controllers.listing('lost', query); }
    else if (route === 'found') { view.innerHTML = pages.listing('found'); controllers.listing('found', query); }
    else if (route === 'search') {
      const type = query.type === 'found' ? 'found' : query.type === 'lost' ? 'lost' : (query.type || 'lost');
      view.innerHTML = pages.listing(type === 'all' ? 'lost' : type);
      controllers.listing(type === 'all' ? 'lost' : type, query);
    }
    else if (route === 'item' && parts[1]) { view.innerHTML = pages.detail(parts[1]); controllers.detail(); }
    else if (route === 'report') { view.innerHTML = pages.report(); controllers.report(); }
    else if (route === 'about') { view.innerHTML = pages.about(); initReveal(); }
    else if (route === 'dashboard') { view.innerHTML = pages.dashboard(); if (Auth.isLoggedIn()) controllers.dashboard(parts[1] || 'overview'); }
    else { view.innerHTML = pages.home(); controllers.home(); }

    $$('#mainNav a').forEach(a => {
      const href = a.getAttribute('href').replace('#/', '');
      a.classList.toggle('active', (route === (href || 'home')) || (route === '' && href === ''));
    });
    view.classList.remove('page-view'); void view.offsetWidth; view.classList.add('page-view');
  }

  const App = {
    navigate(path) { if (location.hash !== '#' + path) location.hash = path; else render(); },
    rerender() { render(); },
    openContact, openReportListing,
    init() {
      // Only run SPA on pages that have the #view container + site header.
      if (!$('#view')) return;
      Storage.seed();
      renderHeader();
      renderFooter();
      window.addEventListener('hashchange', render);
      render();
    }
  };
  global.App = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})(window);
