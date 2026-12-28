// i18n.js — English / Arabic UI strings with RTL switching.
(function (root) {
  'use strict';
  var STRINGS = {
    en: {
      appTitle: 'CampusCore', dashboard: 'Dashboard', students: 'Students',
      totalStudents: 'Total students', active: 'Active', suspended: 'Suspended', graduated: 'Graduated',
      avgGpa: 'Average GPA', byFaculty: 'Students by faculty', byStatus: 'Students by status',
      topStudents: 'Top students by GPA', addStudent: 'Add student', editStudent: 'Edit student',
      search: 'Search name, ID, email, department…', allFaculties: 'All faculties', allStatuses: 'All statuses',
      name: 'Full name', studentId: 'Student ID', faculty: 'Faculty', department: 'Department',
      level: 'Level (year)', semester: 'Semester', gpa: 'GPA (0–4)', email: 'Email', phone: 'Phone',
      address: 'Address', enrollmentDate: 'Enrollment date', status: 'Status',
      actions: 'Actions', view: 'View', edit: 'Edit', delete: 'Delete', save: 'Save', cancel: 'Cancel',
      exportCsv: 'Export CSV', importCsv: 'Import CSV', resetDemo: 'Reset demo data',
      confirmDelete: 'Delete this student permanently?', noResults: 'No students match your search.',
      page: 'Page', of: 'of', prev: 'Previous', next: 'Next',
      coursesGrades: 'Courses & grades', course: 'Course', credits: 'Credits', score: 'Score',
      grade: 'Grade', addGrade: 'Add grade', attendance: 'Attendance', present: 'Present', absent: 'Absent',
      attendanceRate: 'Attendance rate', markToday: 'Mark today', computedGpa: 'Computed GPA from grades',
      printCard: 'Print student card', printReport: 'Print report', studentCard: 'Student Card',
      close: 'Close', saved: 'Saved successfully', deleted: 'Student deleted', imported: 'students imported',
      nameRequired: 'Name must be at least 3 characters', idRequired: 'Student ID is required',
      idFormat: 'ID: 3–20 letters, numbers or dashes', idDuplicate: 'This student ID already exists', emailDuplicate: 'This email is already registered',
      facultyRequired: 'Faculty is required', departmentRequired: 'Department is required',
      levelRange: 'Level must be 1–6', semesterRange: 'Semester must be 1–12',
      gpaRange: 'GPA must be between 0 and 4', emailFormat: 'Invalid email address',
      phoneFormat: 'Invalid phone number', dateFormat: 'Invalid date', statusRequired: 'Choose a status',
      courseRequired: 'Course name is required', scoreRange: 'Score must be 0–100', creditsRange: 'Credits must be 1–6'
    },
    ar: {
      appTitle: 'CampusCore — نظام معلومات الطلاب', dashboard: 'لوحة التحكم', students: 'الطلاب',
      totalStudents: 'إجمالي الطلاب', active: 'مقيد', suspended: 'موقوف', graduated: 'خريج',
      avgGpa: 'متوسط المعدل التراكمي', byFaculty: 'الطلاب حسب الكلية', byStatus: 'الطلاب حسب الحالة',
      topStudents: 'أوائل الطلاب حسب المعدل', addStudent: 'إضافة طالب', editStudent: 'تعديل بيانات طالب',
      search: 'ابحث بالاسم أو الرقم أو الإيميل أو القسم…', allFaculties: 'كل الكليات', allStatuses: 'كل الحالات',
      name: 'الاسم بالكامل', studentId: 'الرقم الجامعي', faculty: 'الكلية', department: 'القسم',
      level: 'المستوى (السنة)', semester: 'الفصل الدراسي', gpa: 'المعدل التراكمي (0–4)', email: 'الإيميل', phone: 'رقم الهاتف',
      address: 'العنوان', enrollmentDate: 'تاريخ الالتحاق', status: 'الحالة',
      actions: 'إجراءات', view: 'عرض', edit: 'تعديل', delete: 'حذف', save: 'حفظ', cancel: 'إلغاء',
      exportCsv: 'تصدير CSV', importCsv: 'استيراد CSV', resetDemo: 'استعادة البيانات التجريبية',
      confirmDelete: 'حذف هذا الطالب نهائيًا؟', noResults: 'لا يوجد طلاب مطابقون للبحث.',
      page: 'صفحة', of: 'من', prev: 'السابق', next: 'التالي',
      coursesGrades: 'المقررات والدرجات', course: 'المقرر', credits: 'الساعات المعتمدة', score: 'الدرجة',
      grade: 'التقدير', addGrade: 'إضافة درجة', attendance: 'الحضور', present: 'حاضر', absent: 'غائب',
      attendanceRate: 'نسبة الحضور', markToday: 'تسجيل حضور اليوم', computedGpa: 'المعدل المحسوب من الدرجات',
      printCard: 'طباعة كارنيه الطالب', printReport: 'طباعة تقرير', studentCard: 'كارنيه طالب',
      close: 'إغلاق', saved: 'تم الحفظ بنجاح', deleted: 'تم حذف الطالب', imported: 'طالب تم استيرادهم',
      nameRequired: 'الاسم يجب أن يكون 3 أحرف على الأقل', idRequired: 'الرقم الجامعي مطلوب',
      idFormat: 'الرقم: 3–20 حرفًا أو رقمًا أو شرطة', idDuplicate: 'هذا الرقم الجامعي موجود بالفعل', emailDuplicate: 'هذا البريد مسجل بالفعل',
      facultyRequired: 'الكلية مطلوبة', departmentRequired: 'القسم مطلوب',
      levelRange: 'المستوى يجب أن يكون 1–6', semesterRange: 'الفصل يجب أن يكون 1–12',
      gpaRange: 'المعدل يجب أن يكون بين 0 و4', emailFormat: 'إيميل غير صحيح',
      phoneFormat: 'رقم هاتف غير صحيح', dateFormat: 'تاريخ غير صحيح', statusRequired: 'اختر الحالة',
      courseRequired: 'اسم المقرر مطلوب', scoreRange: 'الدرجة يجب أن تكون 0–100', creditsRange: 'الساعات يجب أن تكون 1–6'
    }
  };

  var lang = 'en'; // English is the default language
  function t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key; }
  function setLang(next) {
    lang = STRINGS[next] ? next : 'en';
    try { localStorage.setItem('student-system-lang', lang); } catch (e) {}
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
    return lang;
  }
  function getLang() { return lang; }

  var api = { t: t, setLang: setLang, getLang: getLang, STRINGS: STRINGS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.I18n = api;
})(typeof window !== 'undefined' ? window : globalThis);
