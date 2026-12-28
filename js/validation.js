// validation.js — pure validation rules, shared by the UI and the tests.
(function (root) {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^[+\d][\d\s-]{6,17}$/;

  function isBlank(v) { return v === undefined || v === null || String(v).trim() === ''; }

  // Returns { valid, errors: {field: messageKey} }
  function validateStudent(s, existing) {
    var errors = {};
    existing = existing || [];

    if (isBlank(s.name) || String(s.name).trim().length < 3 ||
        String(s.name).trim().length > 80) errors.name = 'nameRequired';
    if (isBlank(s.studentId)) errors.studentId = 'idRequired';
    else if (!/^[A-Za-z0-9-]{3,20}$/.test(String(s.studentId).trim())) errors.studentId = 'idFormat';
    else if (existing.some(function (o) {
      return String(o.studentId).trim().toLowerCase() ===
             String(s.studentId).trim().toLowerCase() && o.id !== s.id;
    })) {
      errors.studentId = 'idDuplicate';
    }
    if (!isBlank(s.email) && existing.some(function (o) {
      return String(o.email || '').trim().toLowerCase() ===
             String(s.email).trim().toLowerCase() && o.id !== s.id;
    })) {
      errors.email = 'emailDuplicate';
    }
    if (isBlank(s.faculty)) errors.faculty = 'facultyRequired';
    if (isBlank(s.department)) errors.department = 'departmentRequired';

    var level = Number(s.level);
    if (!Number.isInteger(level) || level < 1 || level > 6) errors.level = 'levelRange';
    var semester = Number(s.semester);
    if (!Number.isInteger(semester) || semester < 1 || semester > 12) errors.semester = 'semesterRange';

    if (!isBlank(s.gpa)) {
      var gpa = Number(s.gpa);
      if (isNaN(gpa) || gpa < 0 || gpa > 4) errors.gpa = 'gpaRange';
    }
    if (!isBlank(s.email) && !EMAIL_RE.test(String(s.email).trim())) errors.email = 'emailFormat';
    if (!isBlank(s.phone) && !PHONE_RE.test(String(s.phone).trim())) errors.phone = 'phoneFormat';
    if (!isBlank(s.enrollmentDate)) {
      var enrolled = Date.parse(s.enrollmentDate);
      // Reject unparseable dates, dates before 1950 and future enrolments.
      if (isNaN(enrolled) || enrolled < Date.parse('1950-01-01') ||
          enrolled > Date.now()) errors.enrollmentDate = 'dateFormat';
    }
    if (['active', 'suspended', 'graduated'].indexOf(s.status) === -1) errors.status = 'statusRequired';

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateGrade(g) {
    var errors = {};
    if (isBlank(g.course)) errors.course = 'courseRequired';
    var score = Number(g.score);
    if (isBlank(g.score) || !Number.isFinite(score) || score < 0 || score > 100) errors.score = 'scoreRange';
    var credits = Number(g.credits);
    if (isBlank(g.credits) || !Number.isFinite(credits) || credits <= 0 || credits > 6) errors.credits = 'creditsRange';
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  // Letter grade + grade points for a 0-100 score. Non-finite or
  // out-of-range scores are treated as F instead of falling through
  // the comparisons unpredictably (NaN) or grading above 100 as A.
  function letterFor(score) {
    score = Number(score);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return { letter: 'F', points: 0.0 };
    }
    if (score >= 90) return { letter: 'A', points: 4.0 };
    if (score >= 85) return { letter: 'A-', points: 3.7 };
    if (score >= 80) return { letter: 'B+', points: 3.3 };
    if (score >= 75) return { letter: 'B', points: 3.0 };
    if (score >= 70) return { letter: 'B-', points: 2.7 };
    if (score >= 65) return { letter: 'C+', points: 2.3 };
    if (score >= 60) return { letter: 'C', points: 2.0 };
    if (score >= 55) return { letter: 'D+', points: 1.7 };
    if (score >= 50) return { letter: 'D', points: 1.0 };
    return { letter: 'F', points: 0.0 };
  }

  // Credit-weighted GPA from a list of {score, credits}.
  function computeGpa(grades) {
    if (!grades || !grades.length) return null;
    var pts = 0, cr = 0;
    grades.forEach(function (g) {
      var c = Number(g.credits);
      if (!Number.isFinite(c) || c <= 0) return; // skip invalid credit rows
      pts += letterFor(Number(g.score)).points * c;
      cr += c;
    });
    return cr ? Math.round((pts / cr) * 100) / 100 : null;
  }

  var api = { validateStudent: validateStudent, validateGrade: validateGrade, letterFor: letterFor, computeGpa: computeGpa };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Validation = api;
})(typeof window !== 'undefined' ? window : globalThis);
