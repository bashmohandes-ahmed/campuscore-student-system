// app.js — UI wiring: dashboard, table, modals, CSV, print, language toggle.
(function () {
  'use strict';
  var t = I18n.t;
  var store = Store.createStore(window.localStorage);
  var facultyStore = Faculty.createFacultyStore(window.localStorage);
  var editingFacultyId = null;
  function me(){ return Auth.session(); }
  function deny(){ toast('You do not have permission to edit this data. Only the Registrar Office and Department Control may edit.'); }
  var state = { q: '', faculty: '', status: '', sortBy: 'name', dir: 1, page: 1, pageSize: 8 };
  var editingId = null, detailsId = null;

  var $ = function (id) { return document.getElementById(id); };
  function esc(v) {
    return String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toast(msg) {
    var el = $('toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toast._timer); toast._timer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  var FIELDS = [
    { key: 'name', type: 'text' }, { key: 'studentId', type: 'text' },
    { key: 'faculty', type: 'text' }, { key: 'department', type: 'text' },
    { key: 'level', type: 'number', min: 1, max: 6 }, { key: 'semester', type: 'number', min: 1, max: 12 },
    { key: 'gpa', type: 'number', step: '0.01', min: 0, max: 4 }, { key: 'email', type: 'email' },
    { key: 'phone', type: 'tel' }, { key: 'address', type: 'text' },
    { key: 'enrollmentDate', type: 'date' },
    { key: 'status', type: 'select', options: ['active', 'suspended', 'graduated'] }
  ];
  var COLUMNS = ['name', 'studentId', 'faculty', 'department', 'level', 'gpa', 'status'];

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    $('langToggle').textContent = I18n.getLang() === 'ar' ? 'English' : 'العربية';
    document.title = t('appTitle');
  }

  function renderDashboard() {
    var s = store.stats();
    var cards = [
      [s.total, t('totalStudents'), '#2563eb'], [s.byStatus.active, t('active'), '#16a34a'],
      [s.byStatus.suspended, t('suspended'), '#f59e0b'], [s.byStatus.graduated, t('graduated'), '#7c3aed'],
      [s.avgGpa.toFixed(2), t('avgGpa'), '#0891b2']
    ];
    $('statCards').innerHTML = cards.map(function (c) {
      return '<div class="stat-card" style="border-top-color:' + c[2] + '"><div class="num">' + c[0] +
        '</div><div class="lbl">' + esc(c[1]) + '</div></div>';
    }).join('');
    Charts.barChart($('facultyChart'), Object.keys(s.byFaculty).map(function (k) { return { label: k, value: s.byFaculty[k] }; }));
    Charts.doughnutChart($('statusChart'), [
      { label: t('active'), value: s.byStatus.active },
      { label: t('suspended'), value: s.byStatus.suspended },
      { label: t('graduated'), value: s.byStatus.graduated }
    ]);
    $('topList').innerHTML = s.top.map(function (st) {
      return '<li>' + esc(st.name) + ' — <b>' + Number(st.gpa || 0).toFixed(2) + '</b> (' + esc(st.faculty) + ')</li>';
    }).join('');
  }

  function renderFilters() {
    var ff = $('facultyFilter'), current = state.faculty;
    ff.innerHTML = '<option value="">' + esc(t('allFaculties')) + '</option>' +
      store.faculties().map(function (f) { return '<option' + (f === current ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('');
    $('statusFilter').innerHTML = '<option value="">' + esc(t('allStatuses')) + '</option>' +
      ['active', 'suspended', 'graduated'].map(function (s) {
        return '<option value="' + s + '"' + (s === state.status ? ' selected' : '') + '>' + esc(t(s)) + '</option>';
      }).join('');
  }

  function renderTable() {
    $('tableHead').innerHTML = COLUMNS.map(function (c) {
      var arrow = state.sortBy === c ? (state.dir === 1 ? ' ▲' : ' ▼') : '';
      return '<th data-sort="' + c + '">' + esc(t(c)) + arrow + '</th>';
    }).join('') + '<th>' + esc(t('actions')) + '</th>';

    var result = store.query(state);
    state.page = result.page;
    $('emptyMsg').hidden = result.total > 0;
    $('tableBody').innerHTML = result.rows.map(function (s) {
      return '<tr><td><b>' + esc(s.name) + '</b></td><td>' + esc(s.studentId) + '</td><td>' + esc(s.faculty) +
        '</td><td>' + esc(s.department) + '</td><td>' + esc(s.level) + '</td><td>' + Number(s.gpa || 0).toFixed(2) +
        '</td><td><span class="badge ' + esc(s.status) + '">' + esc(t(s.status)) + '</span></td>' +
        '<td><button class="btn small" data-view="' + s.id + '">' + esc(t('view')) + '</button> ' +
        (Auth.can('editStudent', s) ? '<button class="btn small" data-edit="' + s.id + '">' + esc(t('edit')) + '</button> ' : '') +
        (Auth.can('deleteStudent', s) ? '<button class="btn small danger" data-del="' + s.id + '">' + esc(t('delete')) + '</button>' : '') +
        '</td></tr>';
    }).join('');
    $('pageInfo').textContent = t('page') + ' ' + result.page + ' ' + t('of') + ' ' + result.pages + ' (' + result.total + ')';
    $('prevPage').disabled = result.page <= 1;
    $('nextPage').disabled = result.page >= result.pages;
  }

  function renderFaculty() {
    var canEdit = Auth.can('editFaculty');
    $('addFacultyBtn').hidden = !canEdit;
    $('facultyGrid').innerHTML = facultyStore.all().map(function (m) {
      var mine = me() && me().facultyId === m.id;
      return '<article class="faculty-card"><h3>' + esc(m.name) + (mine ? ' <span class="role-badge faculty">You</span>' : '') + '</h3>' +
        '<div class="title">' + esc(m.title) + ' · ' + esc(m.department) + '</div><dl>' +
        '<dt>Email</dt><dd>' + esc(m.email) + '</dd><dt>Phone</dt><dd>' + esc(m.phone) + '</dd>' +
        '<dt>Office</dt><dd>' + esc(m.office) + '</dd><dt>Courses</dt><dd>' + esc(m.courses) + '</dd>' +
        '<dt>Office hours</dt><dd>' + esc(m.officeHours) + '</dd></dl>' +
        (canEdit ? '<button class="btn small" data-fedit="' + m.id + '">Edit</button> <button class="btn small danger" data-fdel="' + m.id + '">Delete</button>' : '') +
        '</article>';
    }).join('');
  }
  function renderAudit() {
    var rows = Auth.auditLog();
    $('auditList').innerHTML = rows.length ? rows.map(function (r) {
      return '<div class="audit-row"><time>' + esc(new Date(r.at).toLocaleString()) + '</time>' +
        '<span class="role-badge ' + esc(r.role) + '">' + esc(r.role) + '</span><b>' + esc(r.user) + '</b>' +
        '<span>' + esc(r.action) + '</span><span>' + esc(r.detail) + '</span></div>';
    }).join('') : '<p class="muted">No activity yet.</p>';
  }
  function applyRoleUI() {
    var s = me(); if (!s) return;
    var labels = { registrar: 'University Registrar Office', control: 'Department Control', faculty: 'Faculty Member', student: 'Student' };
    $('userBadge').innerHTML = '<b>' + esc(s.name) + '</b><br><span class="role-badge ' + esc(s.role) + '">' + esc(labels[s.role] || s.role) + '</span>' +
      (s.department ? '<br>' + esc(s.department) : '');
    $('addBtn').hidden = !Auth.can('addStudent');
    document.querySelector('.file-btn').hidden = !Auth.can('import');
    $('resetBtn').hidden = !Auth.can('reset');
    $('auditNav').hidden = !(s.role === 'registrar' || s.role === 'control');
    $('audit').hidden = $('auditNav').hidden;
  }
  function renderAll() { applyI18n(); applyRoleUI(); renderDashboard(); renderFilters(); renderTable(); renderFaculty(); renderAudit(); }

  // ---------- Form ----------
  function buildForm(student) {
    $('formFields').innerHTML = FIELDS.map(function (f) {
      var val = student ? student[f.key] : (f.key === 'status' ? 'active' : '');
      var input;
      if (f.type === 'select') {
        input = '<select name="' + f.key + '">' + f.options.map(function (o) {
          return '<option value="' + o + '"' + (o === val ? ' selected' : '') + '>' + esc(t(o)) + '</option>';
        }).join('') + '</select>';
      } else {
        input = '<input name="' + f.key + '" type="' + f.type + '" value="' + esc(val === undefined ? '' : val) + '"' +
          (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.max !== undefined ? ' max="' + f.max + '"' : '') +
          (f.step ? ' step="' + f.step + '"' : '') + '>';
      }
      return '<div class="field" data-field="' + f.key + '"><label>' + esc(t(f.key)) + '</label>' + input +
        '<div class="error"></div></div>';
    }).join('');
  }

  function openForm(student) {
    editingId = student ? student.id : null;
    $('formTitle').textContent = t(student ? 'editStudent' : 'addStudent');
    buildForm(student);
    $('formModal').hidden = false;
  }

  $('studentForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var data = {};
    FIELDS.forEach(function (f) {
      var v = ev.target.elements[f.key].value.trim();
      if (f.key === 'level' || f.key === 'semester') v = parseInt(v, 10);
      if (f.key === 'gpa') v = v === '' ? 0 : parseFloat(v);
      data[f.key] = v;
    });
    if (editingId) data.id = editingId;
    var check = Validation.validateStudent(data, store.all());
    document.querySelectorAll('#formFields .field').forEach(function (el) {
      var key = el.dataset.field, err = check.errors[key];
      el.classList.toggle('invalid', !!err);
      el.querySelector('.error').textContent = err ? t(err) : '';
    });
    if (!check.valid) return;
    if (me() && me().role === 'control') data.department = me().department;
    if (editingId) {
      if (!Auth.can('editStudent', store.get(editingId))) { deny(); return; }
      store.update(editingId, data); Auth.audit('editStudent', data.name + ' (' + data.studentId + ')');
    } else {
      if (!Auth.can('addStudent')) { deny(); return; }
      store.add(data); Auth.audit('addStudent', data.name + ' (' + data.studentId + ')');
    }
    $('formModal').hidden = true;
    toast(t('saved'));
    renderAll();
  });

  // ---------- Details ----------
  function openDetails(id) {
    var s = store.get(id); if (!s) return;
    detailsId = id;
    $('detailsTitle').textContent = s.name + ' (' + s.studentId + ')';
    var rate = Store.attendanceRate(s);
    var computed = Validation.computeGpa(s.grades);
    var info = ['faculty', 'department', 'level', 'semester', 'gpa', 'email', 'phone', 'address', 'enrollmentDate']
      .map(function (k) {
        var v = k === 'gpa' ? Number(s.gpa || 0).toFixed(2) : s[k];
        return '<div><span>' + esc(t(k)) + '</span>' + esc(v) + '</div>';
      }).join('') +
      '<div><span>' + esc(t('status')) + '</span><span class="badge ' + esc(s.status) + '">' + esc(t(s.status)) + '</span></div>' +
      '<div><span>' + esc(t('attendanceRate')) + '</span>' + (rate === null ? '—' : rate + '%') + '</div>' +
      '<div><span>' + esc(t('computedGpa')) + '</span>' + (computed === null ? '—' : computed.toFixed(2)) + '</div>';

    var gradeRows = (s.grades || []).map(function (g) {
      var lg = Validation.letterFor(Number(g.score));
      return '<tr><td>' + esc(g.course) + '</td><td>' + esc(g.credits) + '</td><td>' + esc(g.score) +
        '</td><td><b>' + lg.letter + '</b></td><td><button class="btn small danger" data-del-grade="' + g.id + '">' + esc(t('delete')) + '</button></td></tr>';
    }).join('');
    var attRows = (s.attendance || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 10)
      .map(function (a) {
        return '<tr><td>' + esc(a.date) + '</td><td>' + esc(a.present ? t('present') : t('absent')) + '</td></tr>';
      }).join('');

    $('detailsBody').innerHTML =
      '<div class="details-grid">' + info + '</div>' +
      '<h3>' + esc(t('coursesGrades')) + '</h3>' +
      '<div class="table-wrap"><table class="mini-table"><thead><tr><th>' + esc(t('course')) + '</th><th>' + esc(t('credits')) +
      '</th><th>' + esc(t('score')) + '</th><th>' + esc(t('grade')) + '</th><th></th></tr></thead><tbody>' + gradeRows + '</tbody></table></div>' +
      (Auth.can('editGrades', s) ? '<form id="gradeForm" class="inline-form">' +
      '<input name="course" placeholder="' + esc(t('course')) + '">' +
      '<input name="credits" type="number" min="1" max="6" value="3" placeholder="' + esc(t('credits')) + '">' +
      '<input name="score" type="number" min="0" max="100" placeholder="' + esc(t('score')) + '">' +
      '<button class="btn primary" type="submit">' + esc(t('addGrade')) + '</button></form>' : '') +
      '<h3>' + esc(t('attendance')) + '</h3>' +
      '<div class="table-wrap"><table class="mini-table"><tbody>' + attRows + '</tbody></table></div>' +
      (Auth.can('editAttendance', s) ? '<div class="inline-form"><button class="btn" id="markPresent" type="button">✓ ' + esc(t('markToday')) + ' — ' + esc(t('present')) + '</button>' +
      '<button class="btn" id="markAbsent" type="button">✕ ' + esc(t('markToday')) + ' — ' + esc(t('absent')) + '</button></div>' : '') +
      '<div class="modal-foot"><button class="btn" id="printCardBtn" type="button">🪪 ' + esc(t('printCard')) + '</button>' +
      '<button class="btn" id="printReportBtn" type="button">🖨 ' + esc(t('printReport')) + '</button></div>';

    if ($('gradeForm')) $('gradeForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var g = { course: ev.target.course.value.trim(), credits: Number(ev.target.credits.value), score: Number(ev.target.score.value) };
      var check = Validation.validateGrade(g);
      if (!check.valid) { toast(t(Object.values(check.errors)[0])); return; }
      s.grades.push(Object.assign({ id: 'gr-' + Date.now() }, g));
      var cg = Validation.computeGpa(s.grades);
      if (cg !== null) s.gpa = cg;
      store.update(s.id, { grades: s.grades, gpa: s.gpa }); Auth.audit('editGrades', s.name + ': added ' + g.course);
      openDetails(s.id); renderAll();
    });
    function mark(present) {
      var today = new Date().toISOString().slice(0, 10);
      s.attendance = (s.attendance || []).filter(function (a) { return a.date !== today; });
      s.attendance.push({ id: 'at-' + Date.now(), date: today, present: present });
      store.update(s.id, { attendance: s.attendance }); Auth.audit('editAttendance', s.name + ': ' + (present ? 'present' : 'absent'));
      openDetails(s.id);
    }
    if ($('markPresent')) $('markPresent').onclick = function () { mark(true); };
    if ($('markAbsent')) $('markAbsent').onclick = function () { mark(false); };
    $('printCardBtn').onclick = function () { printStudent(s, false); };
    $('printReportBtn').onclick = function () { printStudent(s, true); };
    $('detailsModal').hidden = false;
  }

  function printStudent(s, fullReport) {
    var rows = ['studentId', 'faculty', 'department', 'level', 'semester', 'gpa', 'email', 'phone', 'enrollmentDate']
      .map(function (k) {
        var v = k === 'gpa' ? Number(s.gpa || 0).toFixed(2) : s[k];
        return '<div class="row"><span>' + esc(t(k)) + '</span><b>' + esc(v) + '</b></div>';
      }).join('');
    var grades = '';
    if (fullReport && s.grades && s.grades.length) {
      grades = '<h3>' + esc(t('coursesGrades')) + '</h3>' + s.grades.map(function (g) {
        return '<div class="row"><span>' + esc(g.course) + '</span><b>' + esc(g.score) + ' (' +
          Validation.letterFor(Number(g.score)).letter + ')</b></div>';
      }).join('');
    }
    $('printArea').innerHTML = '<div class="student-card"><h2>🎓 ' + esc(t('studentCard')) + '</h2>' +
      '<h3>' + esc(s.name) + '</h3>' + rows + grades + '</div>';
    window.print();
  }

  // ---------- Events ----------
  $('addBtn').onclick = function () { if (!Auth.can('addStudent')) { deny(); return; } openForm(null); };
  $('searchInput').addEventListener('input', function (e) { state.q = e.target.value; state.page = 1; renderTable(); });
  $('facultyFilter').addEventListener('change', function (e) { state.faculty = e.target.value; state.page = 1; renderTable(); });
  $('statusFilter').addEventListener('change', function (e) { state.status = e.target.value; state.page = 1; renderTable(); });
  $('prevPage').onclick = function () { state.page--; renderTable(); };
  $('nextPage').onclick = function () { state.page++; renderTable(); };
  $('tableHead').addEventListener('click', function (e) {
    var key = e.target.dataset && e.target.dataset.sort; if (!key) return;
    if (state.sortBy === key) state.dir *= -1; else { state.sortBy = key; state.dir = 1; }
    renderTable();
  });
  $('tableBody').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.view) openDetails(b.dataset.view);
    if (b.dataset.edit) { var st = store.get(b.dataset.edit); if (!Auth.can('editStudent', st)) { deny(); return; } openForm(st); }
    if (b.dataset.del) {
      var sd = store.get(b.dataset.del);
      if (!Auth.can('deleteStudent', sd)) { deny(); return; }
      if (window.confirm(t('confirmDelete'))) { store.remove(b.dataset.del); Auth.audit('deleteStudent', sd.name + ' (' + sd.studentId + ')'); toast(t('deleted')); renderAll(); }
    }
  });
  $('detailsBody').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del-grade]'); if (!b || !detailsId) return;
    var s = store.get(detailsId); if (!Auth.can('editGrades', s)) { deny(); return; }
    s.grades = s.grades.filter(function (g) { return g.id !== b.dataset.delGrade; });
    var cg = Validation.computeGpa(s.grades); if (cg !== null) s.gpa = cg;
    store.update(s.id, { grades: s.grades, gpa: s.gpa });
    openDetails(s.id); renderAll();
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.onclick = function () { b.closest('.modal').hidden = true; };
  });
  document.querySelectorAll('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
  });

  $('exportBtn').onclick = function () {
    var blob = new Blob(['﻿' + Store.toCsv(store.all())], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'students.csv'; a.click();
    URL.revokeObjectURL(a.href);
  };
  $('importFile').addEventListener('change', function (e) { if (!Auth.can('import')) { deny(); e.target.value=''; return; }
    var file = e.target.files[0]; if (!file) return;
    file.text().then(function (text) {
      var imported = Store.parseCsv(text);
      var existingIds = new Set(store.all().map(function (s) { return s.studentId; }));
      var fresh = imported.filter(function (s) { return !existingIds.has(s.studentId); });
      fresh.forEach(function (s) { store.add(s); });
      Auth.audit('importCsv', fresh.length + ' students imported'); toast(fresh.length + ' ' + t('imported'));
      renderAll();
    });
    e.target.value = '';
  });
  $('resetBtn').onclick = function () { if (!Auth.can('reset')) { deny(); return; } store.reset(); facultyStore.reset(); Auth.audit('resetDemo', 'demo data reset'); state.page = 1; renderAll(); };
  $('langToggle').onclick = function () {
    I18n.setLang(I18n.getLang() === 'ar' ? 'en' : 'ar');
    renderAll();
    if (detailsId && !$('detailsModal').hidden) openDetails(detailsId);
  };
  window.addEventListener('resize', renderDashboard);

  // ---------- Auth / faculty / settings ----------
  function showApp() { $('loginScreen').hidden = true; $('appShell').hidden = false; renderAll(); }
  function showLogin() { $('appShell').hidden = true; $('loginScreen').hidden = false; }
  $('loginForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    Auth.login($('loginUser').value, $('loginPass').value, $('loginRemember').checked).then(function (r) {
      if (r.ok) { $('loginError').hidden = true; $('loginPass').value = ''; showApp(); }
      else { $('loginError').hidden = false; }
    });
  });
  document.querySelectorAll('[data-demo]').forEach(function (b) {
    b.onclick = function () {
      var parts = b.dataset.demo.split('|');
      $('loginUser').value = parts[0]; $('loginPass').value = parts[1];
      $('loginForm').requestSubmit();
    };
  });
  $('logoutBtn').onclick = function () { Auth.logout(); showLogin(); };
  $('settingsBtn').onclick = function () { $('settingsModal').hidden = false; };
  $('passwordForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    Auth.changePassword($('currentPass').value, $('newPass').value).then(function (r) {
      var msg = $('passwordMsg'); msg.hidden = false;
      msg.textContent = r.ok ? 'Password changed successfully.' :
        (r.error === 'passwordTooShort' ? 'New password must be at least 8 characters.' : 'Current password is incorrect.');
      if (r.ok) { $('currentPass').value = ''; $('newPass').value = ''; renderAudit(); }
    });
  });
  var FACULTY_FIELDS = ['name','title','department','email','phone','office','courses','officeHours'];
  function openFacultyForm(m) {
    editingFacultyId = m ? m.id : null;
    $('facultyFormTitle').textContent = m ? 'Edit faculty member' : 'Add faculty member';
    $('facultyFields').innerHTML = FACULTY_FIELDS.map(function (k) {
      var val = m ? m[k] : '';
      var input = k === 'title'
        ? '<select name="title">' + Faculty.TITLES.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'
        : '<input name="' + k + '" value="' + esc(val || '') + '">';
      return '<div class="field"><label>' + esc(k) + '</label>' + input + '</div>';
    }).join('');
    $('facultyModal').hidden = false;
  }
  $('addFacultyBtn').onclick = function () { if (!Auth.can('editFaculty')) { deny(); return; } openFacultyForm(null); };
  $('facultyGrid').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (!Auth.can('editFaculty')) { deny(); return; }
    if (b.dataset.fedit) openFacultyForm(facultyStore.get(b.dataset.fedit));
    if (b.dataset.fdel && window.confirm('Delete this faculty member?')) {
      var m = facultyStore.get(b.dataset.fdel);
      facultyStore.remove(b.dataset.fdel); Auth.audit('deleteFaculty', m ? m.name : b.dataset.fdel); renderAll();
    }
  });
  $('facultyForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!Auth.can('editFaculty')) { deny(); return; }
    var data = {};
    FACULTY_FIELDS.forEach(function (k) { data[k] = ev.target.elements[k].value.trim(); });
    if (!data.name || !data.department) { toast('Name and department are required.'); return; }
    if (editingFacultyId) { facultyStore.update(editingFacultyId, data); Auth.audit('editFaculty', data.name); }
    else { facultyStore.add(data); Auth.audit('addFaculty', data.name); }
    $('facultyModal').hidden = true; toast('Saved'); renderAll();
  });

  var savedLang = null;
  try { savedLang = localStorage.getItem('student-system-lang'); } catch (e) {}
  I18n.setLang(savedLang === 'ar' ? 'ar' : 'en');
  if (Auth.isLoggedIn()) showApp(); else showLogin();
})();
