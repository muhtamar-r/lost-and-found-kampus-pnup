/* ============================================================
   storage.js — localStorage data layer for Lost and Found Kampus
   NOTE: localStorage is for DEMONSTRATION ONLY, not production-secure.
   ============================================================ */
(function (global) {
  'use strict';

  const KEYS = {
    users: 'lfk_users',
    session: 'lfk_session',
    items: 'lfk_items',
    reports: 'lfk_reports',       // suspicious/abuse reports on listings
    notifications: 'lfk_notifs',
    seeded: 'lfk_seeded_v1'
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn('storage read error', key, e);
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { console.warn('storage write error', key, e); }
  }
  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ---------- Users ----------
  function getUsers() { return read(KEYS.users, []); }
  function saveUsers(u) { write(KEYS.users, u); }
  function findUserByEmail(email) {
    return getUsers().find(u => u.email.toLowerCase() === String(email).toLowerCase());
  }
  function getUserById(id) { return getUsers().find(u => u.id === id); }
  function addUser(user) {
    const users = getUsers();
    users.push(user); saveUsers(users); return user;
  }
  function updateUser(id, patch) {
    const users = getUsers();
    const i = users.findIndex(u => u.id === id);
    if (i === -1) return null;
    users[i] = Object.assign({}, users[i], patch); saveUsers(users); return users[i];
  }

  // ---------- Session ----------
  function getSession() { return read(KEYS.session, null); }
  function setSession(s) { write(KEYS.session, s); }
  function clearSession() { localStorage.removeItem(KEYS.session); }

  // ---------- Items ----------
  function getItems() { return read(KEYS.items, []); }
  function saveItems(arr) { write(KEYS.items, arr); }
  function getItemById(id) { return getItems().find(i => i.id === id); }
  function addItem(item) {
    const arr = getItems(); arr.unshift(item); saveItems(arr); return item;
  }
  function updateItem(id, patch) {
    const arr = getItems();
    const i = arr.findIndex(it => it.id === id);
    if (i === -1) return null;
    arr[i] = Object.assign({}, arr[i], patch, { updatedAt: Date.now() });
    saveItems(arr); return arr[i];
  }
  function deleteItem(id) {
    const arr = getItems().filter(it => it.id !== id); saveItems(arr); return arr;
  }

  // ---------- Reports (suspicious listing reports) ----------
  function getReports() { return read(KEYS.reports, []); }
  function addReport(r) { const a = getReports(); a.unshift(r); write(KEYS.reports, a); return r; }

  // ---------- Notifications ----------
  function getNotifs(userId) {
    return read(KEYS.notifications, []).filter(n => n.userId === userId);
  }
  function addNotif(n) {
    const a = read(KEYS.notifications, []);
    a.unshift(Object.assign({ id: uid('n'), createdAt: Date.now(), read: false }, n));
    write(KEYS.notifications, a);
  }
  function markAllRead(userId) {
    const a = read(KEYS.notifications, []);
    a.forEach(n => { if (n.userId === userId) n.read = true; });
    write(KEYS.notifications, a);
  }

  // ---------- Seed demo data ----------
  function seed() {
    if (read(KEYS.seeded, false)) return;

    const now = Date.now();
    const day = 86400000;

    // Password hashing for seed (matches Auth.hash demo obfuscation)
    const hp = function (str) {
      let h = 0; for (let i = 0; i < str.length; i++) { h = (h << 5) - h + str.charCodeAt(i); h |= 0; }
      return 'h' + (h >>> 0).toString(16);
    };
    const P_ADMIN = hp('admin123');
    const P_MHS = hp('mahasiswa123');

    const users = [
      { id: 'u_admin', name: 'Admin Kampus', email: 'admin@kampus.ac.id', password: P_ADMIN, role: 'admin', faculty: 'Administrasi Kampus', phone: '081200000001', createdAt: now - 90 * day, status: 'active' },
      { id: 'u_budi', name: 'Budi Santoso', email: 'budi@kampus.ac.id', password: P_MHS, role: 'student', faculty: 'Fakultas Teknik', phone: '081234567890', createdAt: now - 40 * day, status: 'active' },
      { id: 'u_siti', name: 'Siti Nurhaliza', email: 'siti@kampus.ac.id', password: P_MHS, role: 'student', faculty: 'Fakultas Ekonomi', phone: '081234567891', createdAt: now - 30 * day, status: 'active' },
      { id: 'u_andi', name: 'Andi Wijaya', email: 'andi@kampus.ac.id', password: P_MHS, role: 'student', faculty: 'Fakultas Hukum', phone: '081234567892', createdAt: now - 20 * day, status: 'active' },
      { id: 'u_dewi', name: 'Dewi Lestari', email: 'dewi@kampus.ac.id', password: P_MHS, role: 'student', faculty: 'Fakultas Sastra', phone: '081234567893', createdAt: now - 15 * day, status: 'active' },
      { id: 'u_rahmat', name: 'Rahmat Hidayat', email: 'rahmat@kampus.ac.id', password: P_MHS, role: 'student', faculty: 'Fakultas MIPA', phone: '081234567894', createdAt: now - 10 * day, status: 'suspended' }
    ];
    saveUsers(users);

    const ph = (c, t) => `https://placehold.co/600x450/${c}/ffffff?text=${encodeURIComponent(t)}`;
    const items = [
      { id: 'it_1', type: 'lost', name: 'Dompet Kulit Coklat', category: 'Wallet and Money', description: 'Dompet kulit coklat merek lokal, berisi KTM, KTP, dan beberapa kartu ATM. Hilang di area parkir sebelah timur.', location: 'Parkiran Timur Gedung Rektorat', date: now - 2 * day, photo: ph('173B63', 'Dompet'), status: 'active', userId: 'u_budi', contact: '081234567890', additional: 'Nama di KTM: Budi Santoso', createdAt: now - 2 * day, updatedAt: now - 2 * day },
      { id: 'it_2', type: 'found', name: 'Smartphone Samsung A52', category: 'Electronics', description: 'Ditemukan HP Samsung A52 warna hitam tergeletak di kursi perpustakaan lantai 2. Layar masih baik, terkunci.', location: 'Perpustakaan Lantai 2', date: now - 1 * day, photo: ph('3B82F6', 'Samsung A52'), status: 'active', userId: 'u_siti', contact: '081234567891', additional: 'Ada stiker di bagian belakang', createdAt: now - 1 * day, updatedAt: now - 1 * day },
      { id: 'it_3', type: 'lost', name: 'Tas Ransel Hitam', category: 'Bags', description: 'Tas ransel hitam merek Eiger, berisi buku catatan dan kalkulator scientific. Hilang di gedung kuliah.', location: 'Gedung Kuliah A Ruang 204', date: now - 3 * day, photo: ph('1E293B', 'Tas Ransel'), status: 'matched', userId: 'u_andi', contact: '081234567892', additional: 'Ada gantungan kunci gajah', createdAt: now - 3 * day, updatedAt: now - 1 * day },
      { id: 'it_4', type: 'found', name: 'Buku Pemrograman Web', category: 'Books and Stationery', description: 'Buku "Pemrograman Web Lanjut" ditemukan di meja lab komputer. Ada catatan nama di halaman pertama.', location: 'Lab Komputer Lt. 3', date: now - 4 * day, photo: ph('22C55E', 'Buku'), status: 'returned', userId: 'u_dewi', contact: '081234567893', additional: '', createdAt: now - 4 * day, updatedAt: now - 1 * day },
      { id: 'it_5', type: 'lost', name: 'Kunci Motor + Gantungan', category: 'Keys and Personal Items', description: 'Kunci motor Honda Vario dengan gantungan kunci berbentuk boneka. Hilang di area kantin.', location: 'Kantin Pusat', date: now - 5 * day, photo: ph('F59E0B', 'Kunci Motor'), status: 'active', userId: 'u_budi', contact: '081234567890', additional: '', createdAt: now - 5 * day, updatedAt: now - 5 * day },
      { id: 'it_6', type: 'found', name: 'Earbuds Bluetooth Putih', category: 'Electronics', description: 'Earbuds bluetooth warna putih beserta casing-nya ditemukan di bangku taman belakang.', location: 'Taman Belakang Gedung B', date: now - 6 * day, photo: ph('64748b', 'Earbuds'), status: 'active', userId: 'u_siti', contact: '081234567891', additional: '', createdAt: now - 6 * day, updatedAt: now - 6 * day },
      { id: 'it_7', type: 'lost', name: 'Jaket Hoodie Abu-abu', category: 'Clothing and Accessories', description: 'Jaket hoodie abu-abu merek Uniqlo tertinggal di lapangan basket sore hari.', location: 'Lapangan Basket', date: now - 7 * day, photo: ph('94a3b8', 'Hoodie'), status: 'pending', userId: 'u_andi', contact: '081234567892', additional: 'Ukuran L', createdAt: now - 7 * day, updatedAt: now - 7 * day },
      { id: 'it_8', type: 'found', name: 'Kacamata Baca', category: 'Other', description: 'Kacamata baca bingkai hitam ditemukan di ruang seminar lantai 4.', location: 'Ruang Seminar Lt. 4', date: now - 8 * day, photo: ph('0f172a', 'Kacamata'), status: 'active', userId: 'u_dewi', contact: '081234567893', additional: '', createdAt: now - 8 * day, updatedAt: now - 8 * day },
      { id: 'it_9', type: 'lost', name: 'Laptop ASUS VivoBook', category: 'Electronics', description: 'Laptop ASUS VivoBook warna silver, tertinggal di ruang kuliah. Berisi tugas penting.', location: 'Gedung Kuliah C Ruang 301', date: now - 9 * day, photo: ph('334155', 'Laptop'), status: 'active', userId: 'u_dewi', contact: '081234567893', additional: 'Stiker distro di bagian belakang', createdAt: now - 9 * day, updatedAt: now - 9 * day },
      { id: 'it_10', type: 'found', name: 'Botol Minum Tumbler', category: 'Other', description: 'Botol minum tumbler stainless warna biru, tertinggal di mushola.', location: 'Mushala Gedung A', date: now - 10 * day, photo: ph('0ea5e9', 'Tumbler'), status: 'returned', userId: 'u_siti', contact: '081234567891', additional: '', createdAt: now - 10 * day, updatedAt: now - 2 * day },
      { id: 'it_11', type: 'lost', name: 'Pulpen Parker + Buku Catatan', category: 'Books and Stationery', description: 'Pulpen Parker hitam bersama buku catatan kuliah bercover biru.', location: 'Aula Utama', date: now - 11 * day, photo: ph('1d4ed8', 'Pulpen'), status: 'rejected', userId: 'u_budi', contact: '081234567890', additional: '', createdAt: now - 11 * day, updatedAt: now - 3 * day },
      { id: 'it_12', type: 'found', name: 'Powerbank 10000mAh', category: 'Electronics', description: 'Powerbank 10000mAh warna putih ditemukan di kursi angkot kampus.', location: 'Halte Angkot Kampus', date: now - 12 * day, photo: ph('cbd5e1', 'Powerbank'), status: 'active', userId: 'u_andi', contact: '081234567892', additional: '', createdAt: now - 12 * day, updatedAt: now - 12 * day }
    ];
    saveItems(items);

    write(KEYS.reports, [
      { id: uid('r'), itemId: 'it_11', reporterId: 'u_siti', reason: 'Informasi tidak lengkap, kemungkinan spam.', createdAt: now - 5 * day, status: 'reviewed' }
    ]);

    write(KEYS.notifications, [
      { id: uid('n'), userId: 'u_budi', title: 'Laporan Anda sedang diverifikasi', body: 'Laporan "Pulpen Parker" sedang ditinjau admin.', createdAt: now - 3 * day, read: false },
      { id: uid('n'), userId: 'u_budi', title: 'Status: Ditolak', body: 'Laporan "Pulpen Parker" ditolak karena informasi tidak lengkap.', createdAt: now - 3 * day, read: false }
    ]);

    write(KEYS.seeded, true);
  }

  function resetAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    seed();
  }

  global.Storage = {
    KEYS, uid, read, write,
    getUsers, saveUsers, findUserByEmail, getUserById, addUser, updateUser,
    getSession, setSession, clearSession,
    getItems, saveItems, getItemById, addItem, updateItem, deleteItem,
    getReports, addReport,
    getNotifs, addNotif, markAllRead,
    seed, resetAll
  };
})(window);
