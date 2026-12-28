# CampusCore — University Student Information System

A polished, dependency-free university portal for student records, grades,
attendance and the faculty directory — vanilla HTML/CSS/JavaScript with an
academic portal design, bilingual **English + Arabic (RTL)**, and
role-based access control. Open the live demo and use it immediately.

**▶ Live demo:** https://bashmohandes-ahmed.github.io/demos/student-system/

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![License](https://img.shields.io/badge/license-MIT-green)

## Demo accounts

Shown on the sign-in page with one-click fill:

| Role | Username / password | Access |
| --- | --- | --- |
| Registrar Office | `registrar / registrar123` | Full edit: students, grades, attendance, faculty, CSV import, reset |
| Department Control | `control / control123` | Edit students/grades/attendance of the Computer & Telecommunication department only |
| Faculty Member | `faculty / faculty123` | Read-only, own profile highlighted |
| Student | `student / student123` | Read-only |

Only the Registrar Office and Department Control may edit data — enforced in
the UI and in the editing logic. An audit log records who changed what and
when. Passwords are compared as SHA-256 hashes and the session lives in
`sessionStorage`. (Static-site demo: production would enforce auth server-side.)

## Features

- **Student records** — add / edit / delete / view full details: name,
  university ID, faculty, department, level, semester, GPA, email, phone,
  address, enrollment date and status (enrolled / suspended / graduate).
- **Faculty directory** — title, department, email, phone, office, courses
  taught and office hours; managed by the Registrar only.
- **Dashboard** — totals by status, average GPA, students-by-faculty chart,
  status doughnut and top students (hand-drawn canvas charts, no library).
- **Search, filters, sorting, pagination** — instant search across name /
  ID / email / department, faculty + status filters, click any column to sort.
- **Courses & grades** — credit-weighted GPA computed automatically.
- **Attendance** — per-student history, attendance rate, one-click "mark today".
- **CSV import / export**, printable student card and full student report.
- **Validation** — required fields, unique university ID and email
  (case-insensitive), GPA 0–4, email/phone format, no future enrolment
  dates, with inline errors in both languages.
- **Persistence** — everything in `localStorage`, realistic seed data,
  one-click reset. Language choice is remembered.

## Run locally

No build step — open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Tests

```bash
node tests/test.js   # 23 core checks + auth/faculty checks
```

Coverage includes validation (duplicate ID/email, future enrolment
dates, NaN-safe grading), CRUD/persistence, search/filter/sort/
pagination, CSV round-trip with formula-injection neutralisation and
Excel BOM handling, attendance, faculty CRUD, and role permissions.

## Project structure

```
index.html        Portal shell: sign-on, dashboard, tables, modals
css/style.css     Academic theme, RTL-aware, print styles
js/store.js       Data layer: seed data, CRUD, stats, CSV (pure, tested)
js/validation.js  Validation rules, letter grades, GPA (pure, tested)
js/auth.js        Roles, permissions, hashed passwords, audit log
js/faculty.js     Faculty directory logic
js/charts.js      Dependency-free canvas bar & doughnut charts
js/i18n.js        English/Arabic strings + RTL switching
js/app.js         UI wiring: rendering, forms, import/export, print
tests/test.js     Node unit tests
```

## Author

**Ahmed Farag** — Computer & Telecommunication Engineering student.
Portfolio: https://bashmohandes-ahmed.github.io/ ·
GitHub: https://github.com/bashmohandes-ahmed ·
Freelancer: https://www.freelancer.com/u/AhmedFarag123

MIT License.
