// store.js — data layer: seed data, CRUD, search/filter/sort, CSV, stats.
// Pure logic (no DOM) so it can be unit-tested in Node; persistence is
// injected (localStorage in the browser, an in-memory stub in tests).
(function (root) {
  'use strict';

  var KEY = 'student-system-v1';
  var counter = 1000;
  function uid(prefix) { return (prefix || 'id') + '-' + (++counter) + '-' + Date.now().toString(36); }

  function seedStudents() {
    var rows = [
      ['Ahmed Farag', '2024001', 'Engineering', 'Computer & Telecommunication', 3, 5, 3.33, 'ahmed.u.farag@gmail.com', '+20 100 000 0001', 'Cairo', '2024-09-15', 'active'],
      ['Sara Mohamed', '2024002', 'Engineering', 'Computer & Telecommunication', 3, 5, 3.71, 'sara.m@example.edu', '+20 100 000 0002', 'Cairo', '2024-09-15', 'active'],
      ['Omar Khaled', '2023107', 'Engineering', 'Electrical Power', 4, 7, 2.94, 'omar.k@example.edu', '+20 100 000 0003', 'Giza', '2023-09-10', 'active'],
      ['Nour El-Din', '2024055', 'Medicine', 'General Medicine', 2, 3, 3.88, 'nour.e@example.edu', '+20 100 000 0004', 'Alexandria', '2024-09-20', 'active'],
      ['Mariam Adel', '2022098', 'Pharmacy', 'Clinical Pharmacy', 5, 9, 3.45, 'mariam.a@example.edu', '+20 100 000 0005', 'Tanta', '2022-09-12', 'active'],
      ['Youssef Samy', '2024012', 'Computer Science', 'Artificial Intelligence', 3, 5, 3.12, 'youssef.s@example.edu', '+20 100 000 0006', 'Cairo', '2024-09-15', 'suspended'],
      ['Hana Mostafa', '2021060', 'Engineering', 'Architecture', 5, 10, 3.67, 'hana.m@example.edu', '+20 100 000 0007', 'Cairo', '2021-09-14', 'graduated'],
      ['Karim Nasser', '2025033', 'Business', 'Marketing', 1, 1, 2.75, 'karim.n@example.edu', '+20 100 000 0008', 'Zagazig', '2025-09-15', 'active'],
      ['Layla Hassan', '2024021', 'Computer Science', 'Data Science', 3, 6, 3.92, 'layla.h@example.edu', '+20 100 000 0009', 'Cairo', '2024-09-15', 'active'],
      ['Mostafa Reda', '2023019', 'Engineering', 'Mechanical', 4, 8, 2.58, 'mostafa.r@example.edu', '+20 100 000 0010', 'Damietta', '2023-09-10', 'active'],
      ['Aya Ibrahim', '2025044', 'Medicine', 'Dentistry', 1, 2, 3.54, 'aya.i@example.edu', '+20 100 000 0011', 'Cairo', '2025-09-20', 'active'],
      ['Tarek Aziz', '2022077', 'Business', 'Finance', 5, 9, 3.05, 'tarek.a@example.edu', '+20 100 000 0012', 'Port Said', '2022-09-12', 'graduated']
    ];
    return rows.map(function (r, i) {
      return {
        id: 'stu-seed-' + (i + 1), name: r[0], studentId: r[1], faculty: r[2], department: r[3],
        level: r[4], semester: r[5], gpa: r[6], email: r[7], phone: r[8], address: r[9],
        enrollmentDate: r[10], status: r[11],
        grades: seedGrades(i), attendance: seedAttendance(i)
      };
    });
  }

  function seedGrades(i) {
    var courses = [['Mathematics', 3], ['Programming', 3], ['Physics', 2], ['English', 2], ['Databases', 3]];
    return courses.map(function (c, j) {
      return { id: 'gr-' + i + '-' + j, course: c[0], credits: c[1], score: 55 + ((i * 13 + j * 17) % 46) };
    });
  }

  function seedAttendance(i) {
    var out = [];
    for (var d = 1; d <= 10; d++) {
      out.push({ id: 'at-' + i + '-' + d, date: '2026-12-' + String(d).padStart(2, '0'), present: (i + d) % 6 !== 0 });
    }
    return out;
  }

  function createStore(storage) {
    var students = load();

    function load() {
      try {
        var raw = storage && storage.getItem(KEY);
        if (raw) { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
      } catch (e) { /* corrupted storage falls back to seed */ }
      return seedStudents();
    }
    function save() { try { if (storage) storage.setItem(KEY, JSON.stringify(students)); } catch (e) {} }

    return {
      all: function () { return students.slice(); },
      get: function (id) { return students.find(function (s) { return s.id === id; }) || null; },
      add: function (data) {
        var s = Object.assign({ id: uid('stu'), grades: [], attendance: [] }, data);
        students.unshift(s); save(); return s;
      },
      update: function (id, data) {
        var s = this.get(id); if (!s) return null;
        Object.assign(s, data); save(); return s;
      },
      remove: function (id) {
        var before = students.length;
        students = students.filter(function (s) { return s.id !== id; });
        save(); return students.length < before;
      },
      reset: function () { students = seedStudents(); save(); return students; },
      replaceAll: function (list) { students = list; save(); },

      // q: text search; faculty/status filters; sortBy key; dir 1|-1
      query: function (opts) {
        opts = opts || {};
        var q = (opts.q || '').trim().toLowerCase();
        var rows = students.filter(function (s) {
          if (opts.faculty && s.faculty !== opts.faculty) return false;
          if (opts.status && s.status !== opts.status) return false;
          if (!q) return true;
          return [s.name, s.studentId, s.email, s.department, s.faculty]
            .join(' ').toLowerCase().indexOf(q) !== -1;
        });
        var key = opts.sortBy || 'name', dir = opts.dir === -1 ? -1 : 1;
        rows.sort(function (a, b) {
          var va = a[key], vb = b[key];
          if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
          return String(va == null ? '' : va)
            .localeCompare(String(vb == null ? '' : vb)) * dir;
        });
        var pageSize = Math.max(1, Math.min(200, parseInt(opts.pageSize, 10) || 8));
        var pages = Math.max(1, Math.ceil(rows.length / pageSize));
        var page = Math.min(Math.max(1, opts.page || 1), pages);
        return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, page: page, pages: pages };
      },

      stats: function () {
        var byFaculty = {}, byStatus = { active: 0, suspended: 0, graduated: 0 }, gpaSum = 0, gpaCount = 0;
        students.forEach(function (s) {
          byFaculty[s.faculty] = (byFaculty[s.faculty] || 0) + 1;
          if (byStatus[s.status] !== undefined) byStatus[s.status]++;
          if (typeof s.gpa === 'number') { gpaSum += s.gpa; gpaCount++; }
        });
        return {
          total: students.length, byFaculty: byFaculty, byStatus: byStatus,
          avgGpa: gpaCount ? Math.round((gpaSum / gpaCount) * 100) / 100 : 0,
          top: students.slice().sort(function (a, b) { return (b.gpa || 0) - (a.gpa || 0); }).slice(0, 5)
        };
      },

      faculties: function () {
        return Array.from(new Set(students.map(function (s) { return s.faculty; }))).sort();
      }
    };
  }

  var CSV_FIELDS = ['name', 'studentId', 'faculty', 'department', 'level', 'semester', 'gpa', 'email', 'phone', 'address', 'enrollmentDate', 'status'];

  function csvEscape(v) {
    v = v === undefined || v === null ? '' : String(v);
    // Neutralise spreadsheet formula injection: a cell starting with
    // =, +, -, @ (or tab/CR before them) would execute in Excel/Sheets.
    if (/^[\t\r]*[=+\-@]/.test(v)) v = "'" + v;
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }

  function toCsv(students) {
    var lines = [CSV_FIELDS.join(',')];
    students.forEach(function (s) { lines.push(CSV_FIELDS.map(function (f) { return csvEscape(s[f]); }).join(',')); });
    return lines.join('\n');
  }

  // Minimal RFC4180-ish parser (quoted fields, commas, newlines in quotes).
  function parseCsv(text) {
    text = String(text == null ? '' : text).replace(/^\uFEFF/, ''); // Excel BOM
    var rows = [], row = [], field = '', inQuotes = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQuotes) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
        else field += c;
      } else if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else field += c;
    }
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
    if (!rows.length) return [];
    var header = rows[0].map(function (h) { return h.trim(); });
    return rows.slice(1).map(function (r) {
      var obj = { id: uid('stu'), grades: [], attendance: [] };
      header.forEach(function (h, idx) {
        if (CSV_FIELDS.indexOf(h) === -1) return;
        var v = (r[idx] || '').trim();
        if (['level', 'semester'].indexOf(h) !== -1) v = parseInt(v, 10) || 1;
        if (h === 'gpa') v = parseFloat(v) || 0;
        obj[h] = v;
      });
      if (!obj.status) obj.status = 'active';
      return obj;
    }).filter(function (s) { return s.name && s.studentId; });
  }

  function attendanceRate(student) {
    if (!student.attendance || !student.attendance.length) return null;
    var present = student.attendance.filter(function (a) { return a.present; }).length;
    return Math.round((present / student.attendance.length) * 100);
  }

  var api = { createStore: createStore, seedStudents: seedStudents, toCsv: toCsv, parseCsv: parseCsv, attendanceRate: attendanceRate, CSV_FIELDS: CSV_FIELDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Store = api;
})(typeof window !== 'undefined' ? window : globalThis);
