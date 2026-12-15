/* ============================================================
   auth.js — authentication (DEMO, localStorage only, NOT secure)
   ============================================================ */
(function (global) {
  'use strict';

  const SESSION_KEY = Storage.KEYS.session;

  function hash(str) {
    // NOT a real hash — demo obfuscation only. Never use in production.
    let h = 0; for (let i = 0; i < str.length; i++) { h = (h << 5) - h + str.charCodeAt(i); h |= 0; }
    return 'h' + (h >>> 0).toString(16);
  }

  function isLoggedIn() { return !!Storage.getSession(); }
  function currentUser() {
    const s = Storage.getSession(); if (!s) return null;
    return Storage.getUserById(s.userId) || null;
  }
  function isAdmin() { const u = currentUser(); return u && u.role === 'admin'; }

  function requireAuth() {
    if (!isLoggedIn()) {
      Toast.show('Silakan login terlebih dahulu.', 'warning');
      const next = encodeURIComponent(location.pathname.split('/').pop() + location.hash);
      setTimeout(() => location.href = 'login.html?next=' + next, 700);
      return false;
    }
    return true;
  }
  function requireAdmin() {
    if (!isAdmin()) {
      Toast.show('Akses ditolak. Halaman ini khusus admin.', 'error');
      setTimeout(() => location.href = 'login.html', 800);
      return false;
    }
    return true;
  }

  function register({ name, email, password, confirm, faculty, phone }) {
    const errors = {};
    if (!name || name.trim().length < 3) errors.name = 'Nama minimal 3 karakter.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Format email tidak valid.';
    if (Storage.findUserByEmail(email)) errors.email = 'Email sudah terdaftar.';
    if (password.length < 6) errors.password = 'Password minimal 6 karakter.';
    if (password !== confirm) errors.confirm = 'Konfirmasi password tidak cocok.';
    if (!faculty) errors.faculty = 'Fakultas wajib diisi.';
    if (!phone || phone.length < 8) errors.phone = 'Nomor telepon tidak valid.';
    if (Object.keys(errors).length) return { ok: false, errors };

    const user = {
      id: Storage.uid('u'), name: name.trim(), email: email.trim().toLowerCase(),
      password: hash(password), role: 'student', faculty: faculty.trim(),
      phone: phone.trim(), createdAt: Date.now(), status: 'active'
    };
    Storage.addUser(user);
    Storage.setSession({ userId: user.id, role: user.role, at: Date.now() });
    return { ok: true, user };
  }

  function login(email, password) {
    const errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Format email tidak valid.';
    if (!password) errors.password = 'Password wajib diisi.';
    if (Object.keys(errors).length) return { ok: false, errors };

    const user = Storage.findUserByEmail(email);
    if (!user || user.password !== hash(password)) {
      return { ok: false, errors: { form: 'Email atau password salah.' } };
    }
    if (user.status === 'suspended') {
      return { ok: false, errors: { form: 'Akun Anda dinonaktifkan. Hubungi admin.' } };
    }
    Storage.setSession({ userId: user.id, role: user.role, at: Date.now() });
    return { ok: true, user };
  }

  function logout() {
    Storage.clearSession();
    location.href = 'index.html';
  }

  // Render header auth area based on session
  function renderAuthArea(el) {
    if (!el) return;
    const u = currentUser();
    if (u) {
      const initials = u.name.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
      el.innerHTML = `
        <a class="user-chip" href="${u.role === 'admin' ? 'admin.html' : 'index.html#/dashboard'}">
          <span class="avatar">${initials}</span>
          <span>${u.name.split(' ')[0]}</span>
        </a>
        <button class="btn btn-outline btn-sm" id="logoutBtn">Keluar</button>`;
      document.getElementById('logoutBtn').addEventListener('click', logout);
    } else {
      el.innerHTML = `
        <a class="btn btn-outline btn-sm desktop-only" href="login.html">Masuk</a>
        <a class="btn btn-primary btn-sm" href="#/report">Laporkan Barang</a>`;
    }
  }

  global.Auth = { hash, isLoggedIn, currentUser, isAdmin, requireAuth, requireAdmin, register, login, logout, renderAuthArea };
})(window);
