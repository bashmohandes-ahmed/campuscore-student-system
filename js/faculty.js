/* Faculty members data layer: seed, CRUD, persistence. Pure logic, testable. */
(function (root) {
  'use strict';
  var KEY = 'student-system-faculty-v1';
  var TITLES = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Teaching Assistant'];

  function seed() {
    return [
      { id: 'fac-seed-1', name: 'Dr. Mona El-Sayed', title: 'Professor', department: 'Computer & Telecommunication', email: 'mona.elsayed@example.edu', phone: '+20 100 200 0001', office: 'Building A, Room 301', courses: 'Digital Communications, Signals & Systems', officeHours: 'Sun & Tue 10:00–12:00' },
      { id: 'fac-seed-2', name: 'Dr. Khaled Mansour', title: 'Associate Professor', department: 'Computer & Telecommunication', email: 'khaled.mansour@example.edu', phone: '+20 100 200 0002', office: 'Building A, Room 305', courses: 'Computer Networks, Cloud Computing', officeHours: 'Mon 12:00–14:00' },
      { id: 'fac-seed-3', name: 'Dr. Sara Abdelrahman', title: 'Assistant Professor', department: 'Artificial Intelligence', email: 'sara.abdelrahman@example.edu', phone: '+20 100 200 0003', office: 'Building C, Room 210', courses: 'Machine Learning, Data Mining', officeHours: 'Wed 10:00–12:00' },
      { id: 'fac-seed-4', name: 'Eng. Omar Farouk', title: 'Teaching Assistant', department: 'Electrical Power', email: 'omar.farouk@example.edu', phone: '+20 100 200 0004', office: 'Building B, Room 112', courses: 'Electric Circuits Lab', officeHours: 'Thu 09:00–11:00' },
      { id: 'fac-seed-5', name: 'Dr. Heba Nabil', title: 'Lecturer', department: 'Clinical Pharmacy', email: 'heba.nabil@example.edu', phone: '+20 100 200 0005', office: 'Pharmacy Building, Room 44', courses: 'Clinical Pharmacology', officeHours: 'Sun 13:00–15:00' }
    ];
  }

  function createFacultyStore(persistence) {
    var members = null;
    function load() {
      if (members) return members;
      var raw = persistence && persistence.getItem(KEY);
      if (raw) { try { members = JSON.parse(raw); } catch (e) { members = null; } }
      if (!Array.isArray(members)) members = seed();
      return members;
    }
    function save() { if (persistence) persistence.setItem(KEY, JSON.stringify(members)); }
    return {
      TITLES: TITLES,
      all: function () { return load().slice(); },
      get: function (id) { return load().find(function (m) { return m.id === id; }) || null; },
      add: function (m) {
        m.id = 'fac-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6);
        load().push(m); save(); return m;
      },
      update: function (id, patch) {
        var m = this.get(id); if (!m) return null;
        Object.assign(m, patch, { id: id }); save(); return m;
      },
      remove: function (id) {
        members = load().filter(function (m) { return m.id !== id; }); save();
      },
      reset: function () { members = seed(); save(); }
    };
  }

  var Faculty = { createFacultyStore: createFacultyStore, seed: seed, TITLES: TITLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = Faculty;
  root.Faculty = Faculty;
})(typeof window !== 'undefined' ? window : globalThis);
