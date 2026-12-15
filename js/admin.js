/* ============================================================
   admin.js — Admin dashboard (separate page admin.html)
   ============================================================ */
(function (global) {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = Items.escapeHTML;
  const fmtDate = Items.fmtDate;

  let currentView = 'overview';

  function guard() {
    Storage.seed();
    if (!Auth.isAdmin()) {
      document.body.innerHTML = `<div class="state" style="margin-top:80px;"><div class="ico">🔒</div><h3>Akses Ditolak</h3><p>Halaman ini khusus admin. Silakan login sebagai admin.</p><a class="btn btn-primary mt-16" href="login.html">Login Admin</a></div>`;
      return false;
    }
    return true;
  }

  function renderLayout() {
    document.body.innerHTML = `
      <header class="site-header"><div class="container header-inner">
        <a class="brand" href="admin.html"><img src="assets/logo.png" alt="Logo" onerror="this.style.display='none'"><span class="brand-text">Admin · Lost and Found Kampus</span></a>
        <nav class="main-nav" id="adminNav">
          <a href="#" data-view="overview">Ringkasan</a>
          <a href="#" data-view="lost">Barang Hilang</a>
          <a href="#" data-view="found">Barang Ditemukan</a>
          <a href="#" data-view="users">Pengguna</a>
          <a href="#" data-view="reports">Laporan Listing</a>
          <a href="#" data-view="returned">Dikembalikan</a>
        </nav>
        <div class="header-actions">
          <a class="btn btn-outline btn-sm" href="index.html">← Ke Situs</a>
          <div class="user-chip" id="adminChip"></div>
          <button class="btn btn-outline btn-sm" id="aLogout">Keluar</button>
        </div>
      </div></header>
      <main class="container" style="padding:32px 0 60px;"><div id="adminMain"></div></main>`;
    const u = Auth.currentUser();
    $('#adminChip').innerHTML = `<span class="avatar">${Items.initials(u ? u.name : 'A')}</span><span>${u ? u.name : 'Admin'}</span>`;
    $('#aLogout').addEventListener('click', () => Auth.logout());
    $$('#adminNav a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); currentView = a.dataset.view; render(); }));
  }

  function navActive() { $$('#adminNav a').forEach(a => a.classList.toggle('active', a.dataset.view === currentView)); }

  function summaryCards(items, users) {
    const lost = items.filter(i => i.type === 'lost').length;
    const found = items.filter(i => i.type === 'found').length;
    const pending = items.filter(i => i.status === 'pending').length;
    const returned = items.filter(i => i.status === 'returned').length;
    const students = users.filter(u => u.role === 'student').length;
    return `
      <div class="dash-cards">
        <div class="stat-card"><div class="ico">👥</div><div class="n">${students}</div><div class="l">Total Pengguna</div></div>
        <div class="stat-card"><div class="ico">🔍</div><div class="n">${lost}</div><div class="l">Barang Hilang</div></div>
        <div class="stat-card"><div class="ico">📦</div><div class="n">${found}</div><div class="l">Barang Ditemukan</div></div>
        <div class="stat-card"><div class="ico">⏳</div><div class="n">${pending}</div><div class="l">Pending Verifikasi</div></div>
        <div class="stat-card"><div class="ico">✅</div><div class="n">${returned}</div><div class="l">Berhasil Dikembalikan</div></div>
      </div>`;
  }

  function barChart(data, color) {
    const max = Math.max(...data.map(d => d.value), 1);
    return `<div class="bar-chart">${data.map(d => `
      <div class="bar-row"><span>${esc(d.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${(d.value / max * 100)}%;background:${color || 'var(--accent)'}"></div></div><span style="text-align:right">${d.value}</span></div>
    `).join('')}</div>`;
  }

  function donut(data) {
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    const colors = ['#3B82F6', '#22C55E', '#F59E0B', '#ef4444', '#8b5cf6', '#06b6d4', '#64748b'];
    let acc = 0; const r = 60, c = 2 * Math.PI * r;
    const segs = data.map((d, i) => {
      const frac = d.value / total; const dash = frac * c;
      const seg = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="22" stroke-dasharray="${dash} ${c - dash}" stroke-dashoffset="${-acc}"></circle>`;
      acc += dash; return seg;
    }).join('');
    return `<div class="donut"><svg viewBox="0 0 160 160">${segs}<circle cx="80" cy="80" r="44" fill="#fff"/></svg>
      <div class="donut-legend">${data.map((d, i) => `<div class="li"><span class="sw" style="background:${colors[i % colors.length]}"></span> ${esc(d.label)} (${d.value})</div>`).join('')}</div></div>`;
  }

  function monthlyChart(items) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const now = new Date();
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.getFullYear() + '-' + d.getMonth();
      const val = items.filter(it => { const id = new Date(it.createdAt); return id.getFullYear() + '-' + id.getMonth() === key; }).length;
      buckets.push({ label: months[d.getMonth()], value: val });
    }
    const max = Math.max(...buckets.map(b => b.value), 1);
    return `<div class="bar-chart" style="grid-template-columns:1fr;">${buckets.map(b => `
      <div class="bar-row"><span>${b.label}</span><div class="bar-track" style="height:80px;display:flex;align-items:flex-end;"><div class="bar-fill" style="height:${(b.value / max * 100)}%;width:60%;margin:0 auto;background:var(--primary)"></div></div><span style="text-align:right">${b.value}</span></div>
    `).join('')}</div>`;
  }

  function render() {
    navActive();
    const main = $('#adminMain');
    const items = Storage.getItems();
    const users = Storage.getUsers();
    const u = Auth.currentUser();
    main.classList.remove('page-view'); void main.offsetWidth; main.classList.add('page-view');

    if (currentView === 'overview') {
      const byCat = Items.CATEGORIES.map(c => ({ label: c, value: items.filter(i => i.category === c).length })).filter(d => d.value > 0);
      const typeSplit = [
        { label: 'Hilang', value: items.filter(i => i.type === 'lost').length },
        { label: 'Ditemukan', value: items.filter(i => i.type === 'found').length }
      ];
      main.innerHTML = `
        <div class="dash-head"><h1>Ringkasan Dashboard</h1><span class="muted">Selamat datang, ${esc(u.name)}</span></div>
        ${summaryCards(items, users)}
        <div class="chart-grid mt-16">
          <div class="chart-box"><h3>Laporan 6 Bulan Terakhir</h3>${monthlyChart(items)}</div>
          <div class="chart-box"><h3>Tipe Laporan</h3>${donut(typeSplit)}</div>
        </div>
        <div class="chart-grid mt-16">
          <div class="chart-box"><h3>Barang Hilang per Kategori</h3>${barChart(byCat.map(b => ({ label: b.label.split(' ')[0], value: b.value })), 'var(--danger)')}</div>
          <div class="chart-box"><h3>Distribusi Kategori</h3>${donut(byCat)}</div>
        </div>`;
    }
    else if (currentView === 'lost' || currentView === 'found') {
      const type = currentView;
      const list = items.filter(i => i.type === type);
      main.innerHTML = `
        <div class="dash-head"><h1>Manajemen ${type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan'}</h1></div>
        <div class="panel">
          <h2>Daftar Laporan (${list.length})</h2>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Barang</th><th>Kategori</th><th>Lokasi</th><th>Tanggal</th><th>Pelapor</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>${list.map(it => itemRow(it, users)).join('') || `<tr><td colspan="7"><div class="state"><h3>Tidak ada data</h3></div></td></tr>`}</tbody>
            </table>
          </div>
        </div>`;
      bindRowActions();
    }
    else if (currentView === 'users') {
      main.innerHTML = `
        <div class="dash-head"><h1>Manajemen Pengguna</h1>
          <input class="input" id="userSearch" placeholder="Cari nama atau email..." style="max-width:280px;"></div>
        <div class="panel"><div class="table-wrap"><table class="data" id="userTable">
          <thead><tr><th>Nama</th><th>Email</th><th>Fakultas</th><th>Telepon</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${users.map(userRow).join('')}</tbody>
        </table></div></div>`;
      $('#userSearch').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        $('#userTable tbody').innerHTML = users.filter(u => (u.name + u.email + (u.faculty || '')).toLowerCase().includes(q)).map(userRow).join('');
        bindUserActions();
      });
      bindUserActions();
    }
    else if (currentView === 'reports') {
      const reports = Storage.getReports();
      main.innerHTML = `
        <div class="dash-head"><h1>Laporan Listing Mencurigakan</h1></div>
        <div class="panel"><h2>Daftar Laporan (${reports.length})</h2>
          ${reports.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Barang</th><th>Alasan</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${reports.map(r => {
            const it = Storage.getItemById(r.itemId);
            return `<tr><td>${it ? esc(it.name) : '(dihapus)'}</td><td>${esc(r.reason)}</td><td>${fmtDate(r.createdAt)}</td><td><span class="badge ${r.status === 'pending' ? 'pending' : 'active'}">${r.status}</span></td>
              <td><div class="row-actions"><button class="btn btn-outline btn-sm" data-ract="resolve" data-id="${r.id}">Selesai</button>${it ? `<button class="btn btn-danger btn-sm" data-ract="delitem" data-id="${r.id}" data-item="${r.itemId}">Hapus Listing</button>` : ''}</div></td></tr>`;
          }).join('')}</tbody></table></div>` : `<div class="state"><div class="ico">✅</div><h3>Tidak ada laporan</h3></div>`}
        </div>`;
      $$('[data-ract]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.id;
        const reps = Storage.getReports();
        if (b.dataset.ract === 'resolve') {
          const r = reps.find(x => x.id === id); r.status = 'reviewed';
          Storage.write(Storage.KEYS.reports, reps); Toast.show('Laporan ditandai selesai.', 'success'); render();
        } else if (b.dataset.ract === 'delitem') {
          Storage.deleteItem(b.dataset.item);
          Storage.write(Storage.KEYS.reports, reps.filter(x => x.id !== id));
          Toast.show('Listing dihapus.', 'success'); render();
        }
      }));
    }
    else if (currentView === 'returned') {
      const list = items.filter(i => i.status === 'returned');
      main.innerHTML = `
        <div class="dash-head"><h1>Barang Berhasil Dikembalikan</h1></div>
        <div class="panel"><h2>Daftar (${list.length})</h2>
          ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Barang</th><th>Tipe</th><th>Kategori</th><th>Lokasi</th><th>Tanggal</th></tr></thead>
          <tbody>${list.map(it => `<tr><td><div class="cell-item"><img src="${it.photo}" onerror="this.src='${Items.placeholderImg(it.name)}'"><span>${esc(it.name)}</span></div></td><td><span class="badge ${it.type}">${it.type === 'lost' ? 'Hilang' : 'Ditemukan'}</span></td><td>${esc(it.category)}</td><td>${esc(it.location)}</td><td>${fmtDate(it.date)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="state"><div class="ico">📦</div><h3>Belum ada barang dikembalikan</h3></div>`}
        </div>`;
    }
  }

  function itemRow(it, users) {
    const reporter = users.find(u => u.id === it.userId);
    return `<tr data-id="${it.id}">
      <td><div class="cell-item"><img src="${it.photo}" onerror="this.src='${Items.placeholderImg(it.name)}'"><span>${esc(it.name)}</span></div></td>
      <td>${esc(it.category)}</td><td>${esc(it.location)}</td><td>${fmtDate(it.date)}</td>
      <td>${reporter ? esc(reporter.name) : '-'}</td>
      <td><span class="badge ${it.status}">${Items.STATUS_LABEL[it.status] || it.status}</span></td>
      <td><div class="row-actions">
        ${it.status === 'pending' ? `<button class="btn btn-success btn-sm" data-act="approve">Setujui</button><button class="btn btn-danger btn-sm" data-act="reject">Tolak</button>` : ''}
        ${it.status !== 'returned' ? `<button class="btn btn-outline btn-sm" data-act="return">Dikembalikan</button>` : ''}
        <button class="btn btn-outline btn-sm" data-act="edit">Edit</button>
        <button class="btn btn-danger btn-sm" data-act="del">Hapus</button>
      </div></td></tr>`;
  }

  function userRow(u) {
    if (u.role === 'admin') return `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.faculty || '-')}</td><td>${esc(u.phone || '-')}</td><td><span class="badge solid-navy">Admin</span></td><td>-</td><td>-</td></tr>`;
    return `<tr data-id="${u.id}">
      <td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.faculty || '-')}</td><td>${esc(u.phone || '-')}</td>
      <td><span class="badge">Mahasiswa</span></td>
      <td><span class="badge ${u.status === 'active' ? 'returned' : 'rejected'}">${u.status === 'active' ? 'Aktif' : 'Dinonaktifkan'}</span></td>
      <td><div class="row-actions">
        ${u.status === 'active' ? `<button class="btn btn-warning btn-sm" data-uact="suspend">Nonaktifkan</button>` : `<button class="btn btn-success btn-sm" data-uact="activate">Aktifkan</button>`}
        <button class="btn btn-danger btn-sm" data-uact="del">Hapus</button>
      </div></td></tr>`;
  }

  function bindRowActions() {
    $$('#adminMain [data-act]').forEach(b => b.addEventListener('click', () => {
      const tr = b.closest('tr'); const id = tr.dataset.id; const item = Storage.getItemById(id);
      if (b.dataset.act === 'approve') { Storage.updateItem(id, { status: 'active' }); notify(item, 'Laporan disetujui', `"${item.name}" telah diverifikasi dan tampil publik.`); Toast.show('Laporan disetujui.', 'success'); render(); }
      else if (b.dataset.act === 'reject') { Storage.updateItem(id, { status: 'rejected' }); notify(item, 'Laporan ditolak', `"${item.name}" ditolak admin.`); Toast.show('Laporan ditolak.', 'warning'); render(); }
      else if (b.dataset.act === 'return') { Storage.updateItem(id, { status: 'returned' }); notify(item, 'Barang dikembalikan', `"${item.name}" berhasil dikembalikan.`); Toast.show('Ditandai berhasil dikembalikan.', 'success'); render(); }
      else if (b.dataset.act === 'del') { confirmDel(id); }
      else if (b.dataset.act === 'edit') { openEdit(id); }
    }));
  }
  function bindUserActions() {
    $$('#adminMain [data-uact]').forEach(b => b.addEventListener('click', () => {
      const tr = b.closest('tr'); const id = tr.dataset.id; const u = Storage.getUserById(id);
      if (b.dataset.uact === 'suspend') { Storage.updateUser(id, { status: 'suspended' }); Toast.show('Pengguna dinonaktifkan.', 'warning'); render(); }
      else if (b.dataset.uact === 'activate') { Storage.updateUser(id, { status: 'active' }); Toast.show('Pengguna diaktifkan.', 'success'); render(); }
      else if (b.dataset.uact === 'del') { if (confirm('Hapus pengguna ini?')) { Storage.updateUser(id, { status: 'deleted' }); Storage.getUsers(); const arr = Storage.getUsers().filter(x => x.id !== id); Storage.saveUsers(arr); Toast.show('Pengguna dihapus.', 'success'); render(); } }
    }));
  }
  function notify(item, title, body) { if (item) Storage.addNotif({ userId: item.userId, title, body }); }

  function confirmDel(id) {
    const it = Storage.getItemById(id);
    Modal.open(`<div class="modal-head"><h3>Hapus Laporan?</h3><button class="modal-close" onclick="Modal.close()">×</button></div>
      <div class="modal-body"><p>Hapus <strong>"${esc(it.name)}"</strong>? Tindakan ini permanen.</p></div>
      <div class="modal-foot"><button class="btn btn-outline" onclick="Modal.close()">Batal</button><button class="btn btn-danger" id="cd">Hapus</button></div>`);
    $('#cd').addEventListener('click', () => { Storage.deleteItem(id); Modal.close(); Toast.show('Laporan dihapus.', 'success'); render(); });
  }
  function openEdit(id) {
    const it = Storage.getItemById(id);
    Modal.open(`<div class="modal-head"><h3>Edit Laporan</h3><button class="modal-close" onclick="Modal.close()">×</button></div>
      <div class="modal-body">
        <div class="field"><label>Nama</label><input class="input" id="eName" value="${esc(it.name)}"></div>
        <div class="field"><label>Kategori</label><select class="select" id="eCat">${Items.CATEGORIES.map(c => `<option ${it.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label>Lokasi</label><input class="input" id="eLoc" value="${esc(it.location)}"></div>
        <div class="field"><label>Status</label><select class="select" id="eStatus">${Items.STATUSES.map(s => `<option value="${s}" ${it.status === s ? 'selected' : ''}>${Items.STATUS_LABEL[s]}</option>`).join('')}</select></div>
        <div class="field"><label>Deskripsi</label><textarea class="textarea" id="eDesc" rows="3">${esc(it.description)}</textarea></div>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" onclick="Modal.close()">Batal</button><button class="btn btn-primary" id="eSave">Simpan</button></div>`);
    $('#eSave').addEventListener('click', () => {
      Storage.updateItem(id, { name: $('#eName').value, category: $('#eCat').value, location: $('#eLoc').value, status: $('#eStatus').value, description: $('#eDesc').value });
      Modal.close(); Toast.show('Laporan diperbarui.', 'success'); render();
    });
  }

  function init() {
    if (!guard()) return;
    renderLayout();
    render();
  }

  global.Admin = { init };
  document.addEventListener('DOMContentLoaded', init);
})(window);
