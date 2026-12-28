// Core-logic tests — run with: node tests/test.js
'use strict';
const assert = require('assert');
const Validation = require('../js/validation.js');
const Store = require('../js/store.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('  ✓', name); }

const valid = {
  name: 'Test Student', studentId: '2024999', faculty: 'Engineering', department: 'Computer',
  level: 3, semester: 5, gpa: 3.5, email: 'test@example.edu', phone: '+20 100 123 4567',
  enrollmentDate: '2024-09-15', status: 'active'
};

check('valid student passes', () => assert.strictEqual(Validation.validateStudent(valid, []).valid, true));
check('short name rejected', () =>
  assert.strictEqual(Validation.validateStudent({ ...valid, name: 'Al' }, []).errors.name, 'nameRequired'));
check('duplicate ID rejected', () =>
  assert.strictEqual(Validation.validateStudent(valid, [{ ...valid, id: 'other' }]).errors.studentId, 'idDuplicate'));
check('same student keeping own ID passes', () =>
  assert.strictEqual(Validation.validateStudent({ ...valid, id: 'me' }, [{ ...valid, id: 'me' }]).valid, true));
check('GPA above 4 rejected', () =>
  assert.strictEqual(Validation.validateStudent({ ...valid, gpa: 4.5 }, []).errors.gpa, 'gpaRange'));
check('bad email rejected', () =>
  assert.strictEqual(Validation.validateStudent({ ...valid, email: 'nope' }, []).errors.email, 'emailFormat'));
check('level out of range rejected', () =>
  assert.strictEqual(Validation.validateStudent({ ...valid, level: 9 }, []).errors.level, 'levelRange'));
check('grade validation', () => {
  assert.strictEqual(Validation.validateGrade({ course: 'Math', credits: 3, score: 88 }).valid, true);
  assert.strictEqual(Validation.validateGrade({ course: '', credits: 3, score: 88 }).valid, false);
  assert.strictEqual(Validation.validateGrade({ course: 'Math', credits: 3, score: 120 }).valid, false);
});
check('letter grades', () => {
  assert.strictEqual(Validation.letterFor(95).letter, 'A');
  assert.strictEqual(Validation.letterFor(72).letter, 'B-');
  assert.strictEqual(Validation.letterFor(40).letter, 'F');
});
check('credit-weighted GPA', () => {
  // A (4.0) x3cr + B (3.0) x2cr = (12+6)/5 = 3.6
  assert.strictEqual(Validation.computeGpa([{ score: 95, credits: 3 }, { score: 77, credits: 2 }]), 3.6);
  assert.strictEqual(Validation.computeGpa([]), null);
});

function memoryStorage() {
  const m = {};
  return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } };
}

check('store seeds demo students', () => {
  const store = Store.createStore(memoryStorage());
  assert.ok(store.all().length >= 10);
  assert.ok(store.all()[0].grades.length > 0);
});
check('CRUD + persistence', () => {
  const storage = memoryStorage();
  const store = Store.createStore(storage);
  const added = store.add({ ...valid });
  assert.ok(store.get(added.id));
  store.update(added.id, { gpa: 3.9 });
  assert.strictEqual(store.get(added.id).gpa, 3.9);
  const reloaded = Store.createStore(storage);
  assert.strictEqual(reloaded.get(added.id).gpa, 3.9);
  assert.strictEqual(store.remove(added.id), true);
  assert.strictEqual(store.get(added.id), null);
});
check('search / filter / sort / pagination', () => {
  const store = Store.createStore(memoryStorage());
  const byName = store.query({ q: 'ahmed' });
  assert.ok(byName.rows.some(s => s.name.includes('Ahmed')));
  const eng = store.query({ faculty: 'Engineering', pageSize: 50 });
  assert.ok(eng.rows.every(s => s.faculty === 'Engineering'));
  const sorted = store.query({ sortBy: 'gpa', dir: -1, pageSize: 50 });
  for (let i = 1; i < sorted.rows.length; i++) assert.ok(sorted.rows[i - 1].gpa >= sorted.rows[i].gpa);
  const page2 = store.query({ page: 2, pageSize: 5 });
  assert.strictEqual(page2.page, 2);
  assert.ok(page2.rows.length <= 5);
});
check('stats', () => {
  const store = Store.createStore(memoryStorage());
  const s = store.stats();
  assert.strictEqual(s.total, store.all().length);
  assert.ok(s.avgGpa > 0 && s.avgGpa <= 4);
  assert.strictEqual(s.top.length, 5);
});
check('CSV round-trip with quoted commas', () => {
  const store = Store.createStore(memoryStorage());
  store.add({ ...valid, name: 'Doe, Jane', address: 'Street 1, Cairo' });
  const csv = Store.toCsv(store.all());
  const parsed = Store.parseCsv(csv);
  assert.strictEqual(parsed.length, store.all().length);
  const jane = parsed.find(s => s.name === 'Doe, Jane');
  assert.ok(jane && jane.address === 'Street 1, Cairo' && jane.level === 3);
});
check('attendance rate', () => {
  assert.strictEqual(Store.attendanceRate({ attendance: [{ present: true }, { present: true }, { present: false }, { present: true }] }), 75);
  assert.strictEqual(Store.attendanceRate({ attendance: [] }), null);
});

check('duplicate email rejected case-insensitively', () =>
  assert.strictEqual(
    Validation.validateStudent({ ...valid, studentId: '2024000', email: 'TEST@example.edu' },
      [{ ...valid, id: 'other' }]).errors.email, 'emailDuplicate'));
check('future enrolment date rejected', () =>
  assert.strictEqual(
    Validation.validateStudent({ ...valid, enrollmentDate: '2999-01-01' }, []).errors.enrollmentDate,
    'dateFormat'));
check('blank grade score/credits rejected (not read as 0)', () => {
  assert.strictEqual(Validation.validateGrade({ course: 'Math', credits: 3, score: '' }).valid, false);
  assert.strictEqual(Validation.validateGrade({ course: 'Math', credits: '', score: 88 }).valid, false);
});
check('letterFor is NaN/out-of-range safe', () => {
  assert.strictEqual(Validation.letterFor(NaN).letter, 'F');
  assert.strictEqual(Validation.letterFor(150).letter, 'F');
  assert.strictEqual(Validation.computeGpa([{ score: 95, credits: 'x' }, { score: 95, credits: 3 }]), 4);
});
check('CSV export neutralises formula injection', () => {
  const csv = Store.toCsv([{ ...valid, name: '=HYPERLINK("http://evil")' }]);
  assert.ok(csv.includes("'=HYPERLINK"), csv);
});
check('CSV import strips Excel BOM', () => {
  const parsed = Store.parseCsv('\uFEFFname,studentId\nBom Student,2024998');
  assert.strictEqual(parsed.length, 1);
  assert.strictEqual(parsed[0].name, 'Bom Student');
});
check('query clamps pageSize and sort direction', () => {
  const store = Store.createStore(memoryStorage());
  assert.ok(store.query({ pageSize: 0 }).rows.length >= 1);
  assert.ok(store.query({ pageSize: 99999 }).rows.length <= store.all().length);
});

console.log(`\nAll ${passed} tests passed.`);

// --- Auth roles + faculty (async) ---
const Auth = require('../js/auth.js');
const Faculty = require('../js/faculty.js');
(async () => {
  const mem = {}; const stub = { getItem: k => mem[k] ?? null, setItem: (k,v)=>{mem[k]=v;}, removeItem: k=>{delete mem[k];} };
  global.localStorage = stub; global.sessionStorage = stub;
  check('faculty seed has titles/departments', () => {
    const f = Faculty.createFacultyStore(stub);
    assert.ok(f.all().length >= 5 && f.all()[0].title && f.all()[0].officeHours);
    const added = f.add({name:'Dr. Test',title:'Lecturer',department:'X',email:'t@e.edu',phone:'1',office:'1',courses:'C',officeHours:'Sun'});
    f.update(added.id,{office:'2'}); assert.strictEqual(f.get(added.id).office,'2');
    f.remove(added.id); assert.strictEqual(f.get(added.id), null);
  });
  let r = await Auth.login('registrar','wrong',false);
  check('wrong password rejected', () => assert.strictEqual(r.ok,false));
  r = await Auth.login('registrar','registrar123',false);
  check('registrar can edit everything', () => { assert.strictEqual(r.ok,true); assert.strictEqual(Auth.can('editFaculty'),true); assert.strictEqual(Auth.can('deleteStudent',{department:'Any'}),true); });
  Auth.logout();
  r = await Auth.login('control','control123',false);
  check('control scoped to own department', () => {
    assert.strictEqual(Auth.can('editStudent',{department:'Computer & Telecommunication'}),true);
    assert.strictEqual(Auth.can('editStudent',{department:'Mechanical'}),false);
    assert.strictEqual(Auth.can('editFaculty'),false);
  });
  Auth.logout();
  r = await Auth.login('faculty','faculty123',false);
  check('faculty read-only', () => { assert.strictEqual(Auth.can('editStudent',{department:'Computer & Telecommunication'}),false); assert.strictEqual(Auth.can('addStudent'),false); });
  check('audit log recorded logins', () => assert.ok(Auth.auditLog().length >= 3));
  console.log('Auth/faculty tests passed.');
})().catch(e => { console.error(e); process.exit(1); });
