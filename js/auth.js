/* Role-based auth gate for the static demo.
   Only the University Registrar Office and the Department Control may edit
   data. Faculty members and students are read-only.
   NOTE: a static site cannot truly secure data — roles control the UI and
   editing logic here; real deployments must enforce this on a server.
   Passwords are only compared as SHA-256 hashes, never in plain text. */
(function (root) {
  'use strict';

  var ACCOUNTS = {
    registrar: { role: 'registrar', name: 'University Registrar Office', hash: 'e62d4aac050d801ca012d4bf47071efa53beccbe78bbc73593a0cdfe6da8d8b7' },
    control: { role: 'control', name: 'Department Control', department: 'Computer & Telecommunication', hash: 'bd59999f93ef666864a74346c03aed3bfa0f30a65cd3b1ee1e3a02fb1b85cba1' },
    faculty: { role: 'faculty', name: 'Dr. Mona El-Sayed', department: 'Computer & Telecommunication', facultyId: 'fac-seed-1', hash: '27041f5856c7387a997252694afb048d1aa939228ffcdbd6285b979b8da20e7a' },
    student: { role: 'student', name: 'Student Viewer', hash: '703b0a3d6ad75b649a28adde7d83c6251da457549263bc7ff45ec709b0a8448b' }
  };
  var HASH_PREFIX = 'student-system-hash-';
  var SESSION_KEY = 'student-system-session';
  var REMEMBER_KEY = 'student-system-remember';
  var AUDIT_KEY = 'student-system-audit';

  function storage(kind) {
    try { return kind === 'local' ? root.localStorage : root.sessionStorage; }
    catch (e) { return null; }
  }

  function hashPassword(password) {
    var text = String(password == null ? '' : password);
    if (root.crypto && root.crypto.subtle && root.TextEncoder) {
      return root.crypto.subtle.digest('SHA-256', new root.TextEncoder().encode(text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        });
    }
    return Promise.resolve(require('crypto').createHash('sha256').update(text).digest('hex'));
  }

  function storedHash(user) {
    var ls = storage('local');
    return (ls && ls.getItem(HASH_PREFIX + user)) || ACCOUNTS[user].hash;
  }

  function login(username, password, remember) {
    var user = String(username || '').trim().toLowerCase();
    if (!ACCOUNTS[user]) return Promise.resolve({ ok: false, error: 'invalidCredentials' });
    return hashPassword(password).then(function (hash) {
      if (hash !== storedHash(user)) return { ok: false, error: 'invalidCredentials' };
      var a = ACCOUNTS[user];
      var session = { user: user, role: a.role, name: a.name, department: a.department || null, facultyId: a.facultyId || null, at: Date.now() };
      var raw = JSON.stringify(session);
      var ss = storage('session'); if (ss) ss.setItem(SESSION_KEY, raw);
      var ls = storage('local');
      if (ls) { if (remember) ls.setItem(REMEMBER_KEY, raw); else ls.removeItem(REMEMBER_KEY); }
      audit('login', user + ' signed in');
      return { ok: true, session: session };
    });
  }

  function session() {
    var ss = storage('session'), ls = storage('local');
    var raw = (ss && ss.getItem(SESSION_KEY)) || (ls && ls.getItem(REMEMBER_KEY));
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function logout() {
    var s = session();
    var ss = storage('session'), ls = storage('local');
    if (ss) ss.removeItem(SESSION_KEY);
    if (ls) ls.removeItem(REMEMBER_KEY);
    if (s) audit('logout', s.user + ' signed out', s);
  }

  /* Permission matrix.
     registrar: everything. control: edit students/grades/attendance in own
     department only. faculty/student: read-only. */
  function can(action, target) {
    var s = session();
    if (!s) return false;
    if (s.role === 'registrar') return true;
    if (s.role === 'control') {
      if (action === 'editStudent' || action === 'deleteStudent' || action === 'editGrades' || action === 'editAttendance') {
        return !!target && target.department === s.department;
      }
      if (action === 'addStudent') return true; // department forced to own in UI
      return false;
    }
    return false;
  }

  function audit(action, detail, asSession) {
    var s = asSession || session();
    var ls = storage('local'); if (!ls) return;
    var log = [];
    try { log = JSON.parse(ls.getItem(AUDIT_KEY) || '[]'); } catch (e) {}
    log.unshift({ at: new Date().toISOString(), user: s ? s.user : '—', role: s ? s.role : '—', action: action, detail: detail || '' });
    ls.setItem(AUDIT_KEY, JSON.stringify(log.slice(0, 200)));
  }

  function auditLog() {
    var ls = storage('local'); if (!ls) return [];
    try { return JSON.parse(ls.getItem(AUDIT_KEY) || '[]'); } catch (e) { return []; }
  }

  function changePassword(currentPassword, newPassword) {
    var s = session();
    if (!s) return Promise.resolve({ ok: false, error: 'notLoggedIn' });
    if (!newPassword || String(newPassword).length < 8) return Promise.resolve({ ok: false, error: 'passwordTooShort' });
    return hashPassword(currentPassword).then(function (hash) {
      if (hash !== storedHash(s.user)) return { ok: false, error: 'wrongCurrentPassword' };
      return hashPassword(newPassword).then(function (newHash) {
        var ls = storage('local');
        if (ls) ls.setItem(HASH_PREFIX + s.user, newHash);
        audit('changePassword', s.user + ' changed password');
        return { ok: true };
      });
    });
  }

  var Auth = {
    ACCOUNTS: ACCOUNTS, hashPassword: hashPassword, login: login, logout: logout,
    session: session, isLoggedIn: function () { return !!session(); },
    can: can, audit: audit, auditLog: auditLog, changePassword: changePassword
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Auth;
  root.Auth = Auth;
})(typeof window !== 'undefined' ? window : globalThis);
