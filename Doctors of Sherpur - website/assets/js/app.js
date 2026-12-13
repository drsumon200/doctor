/**
 * Sherpur Doctor Directory - Ultra Modern Application Script
 * Features: 199+ Verified Doctors, Medical Hierarchy (4 Divisions & 30+ Specialty Groups),
 * Multi-Level Filtering, Bilingual Search, Day-of-week Detection, Instant Calling,
 * Copy-to-Clipboard, Profile Modal, Responsive Netlify & Google Sites Support.
 */

(function () {
  'use strict';

  // State Management
  const state = {
    searchQuery: '',
    selectedDivision: 'all',        // 'all', 'medicine-allied', 'surgery-allied', 'gynae-obs'
    selectedSpecialtyGroup: 'all',  // 'all', 'internal-medicine', 'general-paediatrics', ...
    selectedCategory: 'all',        // Legacy compatibility
    selectedDay: 'all',
    selectedChamber: 'all',
    selectedUpazila: 'all',
    sortBy: 'rank',
    popupDivisionId: null,
    theme: localStorage.getItem('sdd_theme') || 'light'
  };

  // Day Name Mapping for Real-time Bangladesh Schedule
  const DAY_NAMES = {
    0: { en: 'Sunday', bn: 'রবিবার' },
    1: { en: 'Monday', bn: 'সোমবার' },
    2: { en: 'Tuesday', bn: 'মঙ্গলবার' },
    3: { en: 'Wednesday', bn: 'বুধবার' },
    4: { en: 'Thursday', bn: 'বৃহস্পতিবার' },
    5: { en: 'Friday', bn: 'শুক্রবার' },
    6: { en: 'Saturday', bn: 'শনিবার' }
  };

  const todayIndex = new Date().getDay();
  const todayInfo = DAY_NAMES[todayIndex];

  // Master Medical Hierarchy: 3 Major Divisions (Medicine incl. Paediatrics, Surgery, Gynae) & Sub-Departments
  const MEDICAL_DIVISIONS = [
    {
      id: 'all',
      name: 'সকল বিভাগ',
      name_en: 'All Specialties',
      icon: '🩺',
      groups: []
    },
    {
      id: 'medicine-allied',
      name: '১. মেডিসিন ও সংশ্লিষ্ট বিভাগ',
      name_en: '1. Medicine & Allied Specialties',
      short_name: 'মেডিসিন ও সংশ্লিষ্ট',
      icon: '💊',
      groups: [
        { id: 'internal-medicine', name: 'Internal Medicine', name_bn: 'ইন্টারনাল মেডিসিন', icon: '🩺' },
        { id: 'general-paediatrics', name: 'Paediatrics (Child & Neonatal)', name_bn: 'পেডিয়াট্রিক্স (শিশু ও নবজাতক)', icon: '👶' },
        { id: 'cardiology', name: 'Cardiology', name_bn: 'কার্ডিওলজি (হৃদরোগ)', icon: '❤️' },
        { id: 'neurology', name: 'Neurology', name_bn: 'নিউরোলজি (স্নায়ুরোগ)', icon: '🧠' },
        { id: 'gastroenterology', name: 'Gastroenterology', name_bn: 'গ্যাস্ট্রোএন্টারোলজি (পরিপাকতন্ত্র)', icon: '🧪' },
        { id: 'hepatology', name: 'Hepatology', name_bn: 'হেপাটোলজি (লিভার)', icon: '🧫' },
        { id: 'nephrology', name: 'Nephrology', name_bn: 'নেফ্রোলজি (কিডনি মেডিসিন)', icon: '🫘' },
        { id: 'endocrinology-metabolism', name: 'Endocrinology & Metabolism', name_bn: 'এন্ডোক্রাইনোলজি ও ডায়াবেটিস (হরমোন)', icon: '🩸' },
        { id: 'pulmonology', name: 'Pulmonology (Respiratory)', name_bn: 'পালমোনোলজি (বক্ষব্যাধি ও অ্যাজমা)', icon: '🫁' },
        { id: 'dermatology-venereology', name: 'Dermatology & Venereology', name_bn: 'চর্ম, এলার্জি ও যৌন রোগ', icon: '🧴' },
        { id: 'psychiatry', name: 'Psychiatry', name_bn: 'সাইকিয়াট্রি (মানসিক ও মনোরোগ)', icon: '🧘' },
        { id: 'rheumatology', name: 'Rheumatology', name_bn: 'রিউমাটোলজি (বাত-ব্যথা)', icon: '🦴' },
        { id: 'haematology', name: 'Haematology', name_bn: 'হেমাটোলজি (রক্তরোগ)', icon: '💉' },
        { id: 'oncology', name: 'Oncology', name_bn: 'অনকোলজি (ক্যান্সার মেডিসিন)', icon: '🎗️' },
        { id: 'physical-medicine', name: 'Physical Medicine & Rehabilitation', name_bn: 'ফিজিক্যাল মেডিসিন ও রিহ্যাবিলিটেশন', icon: '🏃' }
      ]
    },
    {
      id: 'surgery-allied',
      name: '২. সার্জারি ও সংশ্লিষ্ট বিভাগ',
      name_en: '2. Surgery & Allied Specialties',
      short_name: 'সার্জারি ও সংশ্লিষ্ট',
      icon: '✂️',
      groups: [
        { id: 'general-surgery', name: 'General & Laparoscopic Surgery', name_bn: 'জেনারেল ও ল্যাপারোস্কপিক সার্জারি', icon: '✂️' },
        { id: 'orthopaedic-surgery', name: 'Orthopaedic Surgery', name_bn: 'অর্থোপেডিক সার্জারি (হাড়-জোড়া ও স্পাইন)', icon: '🦴' },
        { id: 'ent', name: 'Otolaryngology (ENT)', name_bn: 'ইএনটি (নাক, কান, গলা ও হেড-নেক সার্জন)', icon: '👂' },
        { id: 'ophthalmology', name: 'Ophthalmology', name_bn: 'চক্ষু বিশেষজ্ঞ ও সার্জন', icon: '👁️' },
        { id: 'urology', name: 'Urology', name_bn: 'ইউরোলজি (কিডনি ও মূত্রনালী সার্জন)', icon: '🔬' },
        { id: 'colorectal-surgery', name: 'Colorectal Surgery', name_bn: 'কলোরেক্টাল সার্জারি (মলদ্বার ও পাইলস)', icon: '🩺' },
        { id: 'paediatric-surgery', name: 'Paediatric Surgery', name_bn: 'পেডিয়াট্রিক সার্জারি (শিশু সার্জন)', icon: '🧸' },
        { id: 'dentistry', name: 'Dentistry & Maxillofacial Surgery', name_bn: 'দন্ত ও মুখগহ্বর সার্জারি (ডেন্টাল)', icon: '🦷' },
        { id: 'neurosurgery', name: 'Neurosurgery', name_bn: 'নিউরোসার্জারি (ব্রেন ও স্পাইন সার্জন)', icon: '🧠' },
        { id: 'cardiovascular-surgery', name: 'Cardiovascular Surgery', name_bn: 'কার্ডিওভাসকুলার সার্জারি (হার্ট সার্জন)', icon: '🫀' },
        { id: 'thoracic-surgery', name: 'Thoracic Surgery', name_bn: 'থোরাসিক সার্জারি (বক্ষ সার্জন)', icon: '🫁' },
        { id: 'plastic-reconstructive-surgery', name: 'Plastic & Reconstructive Surgery', name_bn: 'প্লাস্টিক ও রিকনস্ট্রাকটিভ সার্জারি', icon: '✨' },
        { id: 'hepatobiliary-surgery', name: 'Hepatobiliary Surgery', name_bn: 'হেপাটোবিলিয়ারি ও প্যানক্রিয়াটিক সার্জারি', icon: '🧫' },
        { id: 'vascular-surgery', name: 'Vascular Surgery', name_bn: 'ভাস্কুলার সার্জারি (রক্তনালী সার্জন)', icon: '🩸' },
        { id: 'anaesthesiology', name: 'Anaesthesiology & ICU', name_bn: 'অ্যানেসথেসিওলজি ও আইসিইউ', icon: '💉' }
      ]
    },
    {
      id: 'gynae-obs',
      name: '৩. গাইনি ও প্রসূতি বিভাগ',
      name_en: '3. Gynaecology & Obstetrics',
      short_name: 'গাইনি ও প্রসূতি',
      icon: '🤰',
      groups: [
        { id: 'obstetrics-gynaecology', name: 'Obstetrics & Gynaecology', name_bn: 'স্ত্রী ও প্রসূতি রোগ বিশেষজ্ঞ', icon: '🤰' },
        { id: 'infertility-laparoscopy', name: 'Infertility & Laparoscopic Gynae', name_bn: 'বন্ধ্যাত্ব ও ল্যাপারোস্কপিক গাইনি সার্জারি', icon: '🩺' }
      ]
    }
  ];

  // Helper to find a group definition by id
  function findGroupById(id) {
    for (const div of MEDICAL_DIVISIONS) {
      const match = div.groups.find(g => g.id === id);
      if (match) return { group: match, division: div };
    }
    return null;
  }

  // DOM Elements
  const el = {
    themeToggle: document.getElementById('themeToggle'),
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    divisionTabs: document.getElementById('divisionTabs'),
    categoryChips: document.getElementById('categoryChips'),
    specialtySelect: document.getElementById('specialtySelect'),
    dayFilterBar: document.getElementById('dayFilterBar'),
    chamberSelect: document.getElementById('chamberSelect'),
    upazilaSelect: document.getElementById('upazilaSelect'),
    sortSelect: document.getElementById('sortSelect'),
    doctorsGrid: document.getElementById('doctorsGrid'),
    resultsCount: document.getElementById('resultsCount'),
    totalDoctorsStat: document.getElementById('totalDoctorsStat'),
    modalOverlay: document.getElementById('modalOverlay'),
    modalCloseBtn: document.getElementById('modalCloseBtn'),
    modalBody: document.getElementById('modalBody'),
    subdeptPopupOverlay: document.getElementById('subdeptPopupOverlay'),
    subdeptPopupTitle: document.getElementById('subdeptPopupTitle'),
    subdeptPopupSubtitle: document.getElementById('subdeptPopupSubtitle'),
    subdeptPopupClose: document.getElementById('subdeptPopupClose'),
    subdeptSearchInput: document.getElementById('subdeptSearchInput'),
    subdeptPopupList: document.getElementById('subdeptPopupList'),
    toastContainer: document.getElementById('toastContainer'),
    backToTop: document.getElementById('backToTop'),
    hospitalsGrid: document.getElementById('hospitalsGrid'),
    emergencyGrid: document.getElementById('emergencyGrid')
  };

  // SVG Icons
  const ICONS = {
    phone: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
    copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    info: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
    whatsapp: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.03-1.25-.75-.67-1.26-1.5-1.41-1.75-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.71 4.3 3.8.6.26 1.07.41 1.44.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29z"/></svg>`,
    hospital: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"></path><path d="M5 21V7l8-4v18"></path><path d="M19 21V11l-6-3"></path><path d="M9 9v.01"></path><path d="M9 12v.01"></path><path d="M9 15v.01"></path><path d="M9 18v.01"></path></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
    sun: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
    moon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`
  };

  // Bengali Number Converter
  function toBnNum(num) {
    const bnNums = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return String(num).replace(/[0-9]/g, d => bnNums[d]);
  }

  // Normalize phone list defensively
  function normalizePhones(raw) {
    if (!raw) return [];
    const items = Array.isArray(raw) ? raw : [raw];
    const out = [];
    items.forEach(item => {
      String(item).split(/[,/;\s]+/).forEach(part => {
        const digits = part.replace(/[^0-9]/g, '');
        if (digits.length === 22 && digits.startsWith('01')) {
          [digits.slice(0, 11), digits.slice(11)].forEach(p => {
            if (!out.includes(p)) out.push(p);
          });
        } else if (digits.length >= 8 && !out.includes(digits)) {
          out.push(digits);
        }
      });
    });
    return out;
  }

  function formatPhoneDisplay(phone) {
    const clean = String(phone || '').replace(/[^0-9]/g, '');
    if (clean.length === 11 && clean.startsWith('01')) {
      return clean.slice(0, 5) + '-' + clean.slice(5);
    }
    return phone;
  }

  // HTML Escape Helper
  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Count doctors in a division
  function countDoctorsInDivision(divId) {
    if (!window.DOCTORS_DATA) return 0;
    if (divId === 'all') return window.DOCTORS_DATA.length;
    return window.DOCTORS_DATA.filter(d => d.division_id === divId).length;
  }

  // Count doctors in a specialty group
  function countDoctorsInGroup(groupId) {
    if (!window.DOCTORS_DATA) return 0;
    if (groupId === 'all') return window.DOCTORS_DATA.length;
    return window.DOCTORS_DATA.filter(d => d.specialty_group_id === groupId || d.category === groupId).length;
  }

  // Initialize Application
  function init() {
    applyTheme(state.theme);
    renderDivisionTabs();
    renderCategoryChips();
    populateSpecialtyDropdown();
    renderDayFilters();
    populateChamberFilter();
    renderHospitalsDirectory();
    renderEmergencyContacts();
    renderDoctors();
    attachEventListeners();

    if (el.totalDoctorsStat && window.DOCTORS_DATA) {
      el.totalDoctorsStat.textContent = toBnNum(window.DOCTORS_DATA.length) + '+';
    }
  }

  // Theme Management
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    state.theme = theme;
    localStorage.setItem('sdd_theme', theme);
    if (el.themeToggle) {
      el.themeToggle.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
      el.themeToggle.setAttribute('title', theme === 'dark' ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন');
    }
  }

  // 1. Render Major Division Tabs (Medicine, Surgery, Gynae)
  function renderDivisionTabs() {
    if (!el.divisionTabs || !window.DOCTORS_DATA) return;

    el.divisionTabs.innerHTML = MEDICAL_DIVISIONS.map(div => {
      const count = countDoctorsInDivision(div.id);
      const isActive = div.id === state.selectedDivision;
      const hasGroups = div.groups && div.groups.length > 0;
      return `
        <button class="division-tab-btn ${isActive ? 'active' : ''}" data-division="${div.id}" type="button" title="${hasGroups ? 'ক্লিক করে সাব-বিভাগ বাছাই করুন' : 'সকল ডাক্তার দেখুন'}">
          <span>${div.icon}</span>
          <span>${div.short_name || div.name}</span>
          <span class="tab-count">${toBnNum(count)}</span>
          ${hasGroups ? '<span class="division-tab-caret">▾</span>' : ''}
        </button>
      `;
    }).join('');
  }

  // 2. Render Specialty Category Chips + Popup Picker Trigger
  function renderCategoryChips() {
    if (!el.categoryChips || !window.DOCTORS_DATA) return;

    let groupsToShow = [];

    if (state.selectedDivision === 'all') {
      MEDICAL_DIVISIONS.forEach(div => {
        if (div.groups && div.groups.length > 0) {
          groupsToShow = groupsToShow.concat(div.groups);
        }
      });
    } else {
      const activeDiv = MEDICAL_DIVISIONS.find(d => d.id === state.selectedDivision);
      if (activeDiv && activeDiv.groups) {
        groupsToShow = activeDiv.groups;
      }
    }

    const allOption = {
      id: 'all',
      name: 'সকল সাব-বিভাগ',
      name_bn: 'সকল সাব-বিভাগ',
      icon: '🩺',
      count: state.selectedDivision === 'all' ? window.DOCTORS_DATA.length : countDoctorsInDivision(state.selectedDivision)
    };

    const popupBtnHtml = `
      <button class="subdept-browse-trigger" id="openSubdeptPopupBtn" type="button" title="পপআপ থেকে স্ক্রল করে সাব-বিভাগ নির্বাচন করুন">
        <span>📂</span>
        <span>সাব-বিভাগ বাছাই (পপআপ)</span>
        <span>▾</span>
      </button>
    `;

    const chipsHtml = [allOption].concat(groupsToShow).map(g => {
      const count = g.id === 'all' ? g.count : countDoctorsInGroup(g.id);
      const isActive = g.id === state.selectedSpecialtyGroup;
      const isZero = count === 0;

      return `
        <button class="spec-chip ${isActive ? 'active' : ''} ${isZero ? 'zero-count' : ''}" 
                data-group="${g.id}" 
                title="${esc(g.name)} - ${esc(g.name_bn)}"
                type="button">
          <span>${g.icon || '🩺'}</span>
          <span>${esc(g.name_bn || g.name)}</span>
          <span class="spec-chip-count">${toBnNum(count)}</span>
        </button>
      `;
    }).join('');

    el.categoryChips.innerHTML = popupBtnHtml + chipsHtml;
  }

  // Scrollable Sub-Department Popup Picker
  function renderSubdeptPopupList(filterText = '') {
    if (!el.subdeptPopupList || !window.DOCTORS_DATA) return;

    const divId = state.popupDivisionId || state.selectedDivision || 'all';
    const q = (filterText || '').trim().toLowerCase();

    let divisionsToList = [];
    if (divId === 'all') {
      divisionsToList = MEDICAL_DIVISIONS.filter(d => d.id !== 'all');
    } else {
      const found = MEDICAL_DIVISIONS.find(d => d.id === divId);
      if (found) divisionsToList = [found];
    }

    let html = '';

    // "All in current division" option
    if (!q) {
      const totalCnt = divId === 'all' ? window.DOCTORS_DATA.length : countDoctorsInDivision(divId);
      const allActive = state.selectedSpecialtyGroup === 'all' && state.selectedDivision === divId;
      const divLabel = divId === 'all' ? 'সকল বিভাগের সব ডাক্তার' : `${divisionsToList[0].short_name || divisionsToList[0].name} — সকল সাব-বিভাগ`;
      html += `
        <button class="subdept-option-btn ${allActive ? 'active' : ''}" data-group="all" data-division="${divId}" type="button" role="option" aria-selected="${allActive}">
          <span class="subdept-opt-left">
            <span class="subdept-opt-icon">🩺</span>
            <span class="subdept-opt-names">
              <span class="subdept-opt-bn">${esc(divLabel)}</span>
              <span class="subdept-opt-en">All Sub-Departments</span>
            </span>
          </span>
          <span class="subdept-opt-count">${toBnNum(totalCnt)} জন</span>
        </button>
      `;
    }

    divisionsToList.forEach(div => {
      div.groups.forEach(g => {
        const matchStr = `${g.name} ${g.name_bn} ${div.name} ${div.short_name || ''}`.toLowerCase();
        if (q && !matchStr.includes(q)) return;

        const cnt = countDoctorsInGroup(g.id);
        const isActive = state.selectedSpecialtyGroup === g.id;
        html += `
          <button class="subdept-option-btn ${isActive ? 'active' : ''}" data-group="${g.id}" data-division="${div.id}" type="button" role="option" aria-selected="${isActive}">
            <span class="subdept-opt-left">
              <span class="subdept-opt-icon">${g.icon || '🩺'}</span>
              <span class="subdept-opt-names">
                <span class="subdept-opt-bn">${esc(g.name_bn)}</span>
                <span class="subdept-opt-en">${esc(g.name)}${divId === 'all' ? ` • ${esc(div.short_name || div.name)}` : ''}</span>
              </span>
            </span>
            <span class="subdept-opt-count">${toBnNum(cnt)} জন</span>
          </button>
        `;
      });
    });

    if (!html) {
      html = `<div style="text-align:center; padding:28px 14px; color:var(--text-muted); font-size:0.9rem;">কোনো সাব-বিভাগ পাওয়া যায়নি</div>`;
    }

    el.subdeptPopupList.innerHTML = html;
  }

  function openSubdeptPopup(divId) {
    if (!el.subdeptPopupOverlay) return;
    state.popupDivisionId = divId || state.selectedDivision || 'all';
    const divObj = MEDICAL_DIVISIONS.find(d => d.id === state.popupDivisionId);

    if (el.subdeptPopupTitle) {
      el.subdeptPopupTitle.textContent = divObj && divObj.id !== 'all'
        ? `${divObj.icon} ${divObj.short_name || divObj.name} — সাব-বিভাগ`
        : '🩺 সকল সাব-বিভাগ নির্বাচন করুন';
    }
    if (el.subdeptPopupSubtitle) {
      el.subdeptPopupSubtitle.textContent = 'উপরে-নিচে স্ক্রল করে একটি সাব-বিভাগ বেছে নিন';
    }
    if (el.subdeptSearchInput) {
      el.subdeptSearchInput.value = '';
    }

    renderSubdeptPopupList('');
    el.subdeptPopupOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (el.subdeptPopupList) el.subdeptPopupList.scrollTop = 0;
  }

  function closeSubdeptPopup() {
    if (!el.subdeptPopupOverlay) return;
    el.subdeptPopupOverlay.classList.remove('active');
    if (!el.modalOverlay || !el.modalOverlay.classList.contains('active')) {
      document.body.style.overflow = '';
    }
  }

  // 3. Populate Specialty Dropdown
  function populateSpecialtyDropdown() {
    if (!el.specialtySelect || !window.DOCTORS_DATA) return;

    let html = `<option value="all">🩺 সকল সাব-বিভাগ (৩ প্রধান গ্রুপ)</option>`;

    MEDICAL_DIVISIONS.forEach(div => {
      if (div.id === 'all') return;
      html += `<optgroup label="${esc(div.name)} (${toBnNum(countDoctorsInDivision(div.id))})">`;
      div.groups.forEach(g => {
        const cnt = countDoctorsInGroup(g.id);
        const sel = g.id === state.selectedSpecialtyGroup ? 'selected' : '';
        html += `<option value="${g.id}" ${sel}>${g.name_bn} — ${toBnNum(cnt)} জন</option>`;
      });
      html += `</optgroup>`;
    });

    el.specialtySelect.innerHTML = html;
  }

  // 4. Render Day Filters
  function renderDayFilters() {
    if (!el.dayFilterBar) return;

    const days = [
      { id: 'all', label: 'সকল দিন' },
      { id: 'today', label: `🔥 আজ চেম্বারে আছেন (${todayInfo.bn})`, isToday: true },
      { id: 'Friday', label: 'শুক্রবার' },
      { id: 'Saturday', label: 'শনিবার' },
      { id: 'Sunday', label: 'রবিবার' },
      { id: 'Monday', label: 'সোমবার' },
      { id: 'Tuesday', label: 'মঙ্গলবার' },
      { id: 'Wednesday', label: 'বুধবার' },
      { id: 'Thursday', label: 'বৃহস্পতিবার' },
      { id: 'Daily', label: 'প্রতিদিন বসেন' }
    ];

    el.dayFilterBar.innerHTML = days.map(d => `
      <button class="day-pill-btn ${d.id === state.selectedDay ? 'active' : ''} ${d.isToday ? 'today-star-btn' : ''}" 
              data-day="${d.id}" type="button">
        ${d.label}
      </button>
    `).join('');
  }

  // 5. Populate Chamber Filter
  function populateChamberFilter() {
    if (!el.chamberSelect || !window.DOCTORS_DATA) return;

    const chambers = {};
    window.DOCTORS_DATA.forEach(doc => {
      if (doc.chamber && doc.chamber.trim()) {
        const c = doc.chamber.trim();
        chambers[c] = (chambers[c] || 0) + 1;
      }
    });

    const sortedChambers = Object.entries(chambers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 35); // Top 35 chambers

    let options = `<option value="all">🏥 সকল চেম্বার ও হাসপাতাল (${Object.keys(chambers).length}+)</option>`;
    sortedChambers.forEach(([ch, count]) => {
      options += `<option value="${esc(ch)}">${esc(ch)} (${toBnNum(count)} জন)</option>`;
    });

    el.chamberSelect.innerHTML = options;
  }

  // Doctor Sits Today Checker
  function sitsToday(doc) {
    const text = (doc.visiting_days || '').toLowerCase() + ' ' + ((doc.visiting_days_list || []).join(' ')).toLowerCase();
    const todayBn = todayInfo.bn.toLowerCase();
    const todayEn = todayInfo.en.toLowerCase();

    if (text.includes('প্রতিদিন') || text.includes('daily') || text.includes('সারাদিন')) {
      return true;
    }
    if (text.includes(todayBn) || text.includes(todayEn)) {
      return true;
    }
    // Check range like শনি থেকে বৃহস্পতি
    if (text.includes('শনি থেকে বৃহস্পতি') && todayIndex >= 0 && todayIndex <= 4) return true;
    if (text.includes('রবি থেকে বৃহস্পতি') && todayIndex >= 0 && todayIndex <= 4) return true;
    if (text.includes('শনি থেকে শুক্র')) return true;

    return false;
  }

  // Filter & Sort Doctors
  function getFilteredDoctors() {
    if (!window.DOCTORS_DATA) return [];

    let list = window.DOCTORS_DATA.filter(doc => {
      // 1. Division filter
      if (state.selectedDivision !== 'all') {
        if (doc.division_id !== state.selectedDivision) return false;
      }

      // 2. Specialty Group filter
      if (state.selectedSpecialtyGroup !== 'all') {
        const matchesGroup = doc.specialty_group_id === state.selectedSpecialtyGroup ||
                             doc.category === state.selectedSpecialtyGroup;
        if (!matchesGroup) return false;
      }

      // 3. Search query
      if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase().trim();
        const searchCorpus = [
          doc.name,
          doc.name_en,
          doc.specialty,
          doc.specialty_en,
          doc.specialty_group,
          doc.specialty_group_bn,
          doc.division,
          doc.division_bn,
          doc.degrees,
          doc.institute,
          doc.chamber,
          doc.chamber_address,
          doc.upazila,
          doc.visiting_days,
          doc.notes,
          (normalizePhones(doc.phones)).join(' ')
        ].filter(Boolean).join(' ').toLowerCase();

        if (!searchCorpus.includes(q)) return false;
      }

      // 4. Upazila
      if (state.selectedUpazila !== 'all') {
        if (!doc.upazila || !doc.upazila.includes(state.selectedUpazila)) {
          return false;
        }
      }

      // 5. Chamber
      if (state.selectedChamber !== 'all') {
        if (!doc.chamber || !doc.chamber.toLowerCase().includes(state.selectedChamber.toLowerCase())) {
          return false;
        }
      }

      // 6. Day filter
      if (state.selectedDay !== 'all') {
        if (state.selectedDay === 'today') {
          if (!sitsToday(doc)) return false;
        } else if (state.selectedDay === 'Daily') {
          const v = (doc.visiting_days || '').toLowerCase();
          if (!v.includes('প্রতিদিন') && !v.includes('daily') && !v.includes('সারাদিন')) return false;
        } else {
          const dayNameBn = {
            'Friday': 'শুক্রবার',
            'Saturday': 'শনিবার',
            'Sunday': 'রবিবার',
            'Monday': 'সোমবার',
            'Tuesday': 'মঙ্গলবার',
            'Wednesday': 'বুধবার',
            'Thursday': 'বৃহস্পতিবার'
          }[state.selectedDay] || '';

          const text = (doc.visiting_days || '') + ' ' + ((doc.visiting_days_list || []).join(' '));
          if (!text.includes(dayNameBn) && !text.includes(state.selectedDay) && !text.includes('প্রতিদিন')) {
            return false;
          }
        }
      }

      return true;
    });

    // Sorting
    if (state.sortBy === 'name') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'bn'));
    } else if (state.sortBy === 'verified') {
      list.sort((a, b) => (b.verified ? 1 : 0) - (a.verified ? 1 : 0));
    } else {
      // Default: designation rank (Professor first)
      list.sort((a, b) => (a.designation_rank || 99) - (b.designation_rank || 99));
    }

    return list;
  }

  // Render Doctor Cards
  function renderDoctors() {
    if (!el.doctorsGrid) return;

    const doctors = getFilteredDoctors();

    if (el.resultsCount) {
      el.resultsCount.innerHTML = `মোট <strong>${toBnNum(doctors.length)}</strong> জন বিশেষজ্ঞ ডাক্তার পাওয়া গেছে`;
    }

    if (doctors.length === 0) {
      // If a specific specialty group was selected and has 0 doctors, show helpful referral card
      if (state.selectedSpecialtyGroup !== 'all') {
        const found = findGroupById(state.selectedSpecialtyGroup);
        const groupInfo = found ? found.group : { name: state.selectedSpecialtyGroup, name_bn: 'বিশেষজ্ঞ' };

        el.doctorsGrid.innerHTML = `
          <div class="empty-specialty-box">
            <div class="empty-spec-icon">${groupInfo.icon || '🩺'}</div>
            <h3>${esc(groupInfo.name)} (${esc(groupInfo.name_bn)})</h3>
            <p class="empty-spec-text">
              শেরপুর জেলায় বর্তমানে <strong>${esc(groupInfo.name_bn)}</strong> বিভাগের কোনো সার্বক্ষণিক বিশেষজ্ঞ ডাক্তারের নিয়মিত চেম্বার তথ্য আমাদের তথ্যভাণ্ডারে নিবন্ধিত নেই।<br>
              এই বিভাগের জটিল বা জরুরি রোগীদের ক্ষেত্রে সাধারণত <strong>ময়মনসিংহ মেডিকেল কলেজ হাসপাতাল</strong> অথবা <strong>ঢাকা</strong> রেফার করা হয়। তাৎক্ষণিক পরামর্শ বা চেম্বারের খোঁজে হেল্পলাইনে যোগাযোগ করুন।
            </p>
            <div class="empty-spec-actions">
              <a href="tel:16263" class="btn-portal-primary" style="padding:10px 22px;">📞 স্বাস্থ্য বাতায়ন: ১৬২৬৩</a>
              <a href="tel:01730324791" class="btn-portal-secondary" style="padding:10px 18px;">🏥 সদর হাসপাতাল: 01730-324791</a>
              <button class="day-pill-btn active" id="resetFiltersBtn" style="padding:10px 22px;" type="button">
                সকল ডাক্তার দেখুন
              </button>
            </div>
          </div>
        `;
        const resetBtn = document.getElementById('resetFiltersBtn');
        if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
        return;
      }

      // General empty state
      el.doctorsGrid.innerHTML = `
        <div style="grid-column:1/-1; text-align:center; padding:60px 20px; background:var(--bg-card); border-radius:18px; border:1px dashed var(--border);">
          <div style="font-size:3.5rem; margin-bottom:14px;">🔍</div>
          <h3 style="font-size:1.3rem; font-weight:800; margin-bottom:6px;">কোনো ডাক্তার পাওয়া যায়নি</h3>
          <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:18px;">
            অনুগ্রহ করে অন্য কোনো কি-ওয়ার্ড, বিভাগ বা চেম্বার নির্বাচন করে পুনরায় অনুসন্ধান করুন।
          </p>
          <button class="day-pill-btn active" id="resetFiltersBtn" style="padding:8px 20px;" type="button">
            সকল ফিল্টার রিসেট করুন
          </button>
        </div>
      `;
      const resetBtn = document.getElementById('resetFiltersBtn');
      if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
      return;
    }

    el.doctorsGrid.innerHTML = doctors.map(doc => {
      const isToday = sitsToday(doc);
      const phones = normalizePhones(doc.phones);
      const primaryPhone = phones.length > 0 ? phones[0] : '';
      const cleanPhone = primaryPhone.replace(/[^0-9+]/g, '');

      // Name Avatar Initial
      const cleanName = doc.name.replace(/^(অধ্যাপক|সহযোগী অধ্যাপক|সহকারী অধ্যাপক|সিনিয়র কনসালটেন্ট|কনসালটেন্ট|জুনিয়র কনসালটেন্ট|প্রফেসর|ডাঃ|ডা:|ডাক্তার)\s*/g, '').trim();
      const initial = cleanName.charAt(0) || 'ড';

      return `
        <article class="doc-portal-card" data-id="${doc.id}">
          <div>
            <!-- Division & Specialty Group Badges -->
            <div class="card-dept-badge-row">
              <span class="badge-dept-tag">🏛️ ${esc(doc.division_bn || doc.department || 'মেডিসিন ও সংশ্লিষ্ট')}</span>
              <span class="badge-group-tag">🩺 ${esc(doc.specialty_group_bn || doc.category_name || doc.specialty)}</span>
            </div>

            <div class="card-header-flex">
              <div class="doc-photo-avatar">
                ${doc.image ? `<img src="${doc.image}" alt="${esc(doc.name)}" loading="lazy" onerror="this.onerror=null;this.parentElement.innerHTML='${initial}';">` : initial}
              </div>
              <div class="doc-card-title-block">
                <div class="meta-badges-row">
                  <span class="verified-doctor-tag">${ICONS.check} যাচাইকৃত</span>
                  <span class="rank-badge">${esc(doc.designation || 'বিশেষজ্ঞ')}</span>
                </div>
                <h3 class="doctor-heading-name">${esc(doc.name)}</h3>
                <div class="doctor-specialty-line">${esc(doc.specialty || doc.category_name)}</div>
              </div>
            </div>

            ${doc.degrees ? `<div class="doctor-degrees-tagline">${esc(doc.degrees)}</div>` : ''}

            ${doc.institute ? `
              <div class="doc-affiliation-row">
                ${ICONS.hospital}
                <span>${esc(doc.institute)}</span>
              </div>
            ` : ''}

            <div class="chamber-meta-box">
              <div class="chamber-meta-item">
                <strong>🏥 চেম্বার:</strong>
                <span>${esc(doc.chamber || 'শেরপুর')}</span>
              </div>
              <div class="chamber-meta-item">
                <strong>📍 এলাকা:</strong>
                <span>${esc(doc.upazila || doc.chamber_address || 'শেরপুর সদর')}</span>
              </div>
              <div class="chamber-meta-item">
                <strong>🕒 সময়সূচী:</strong>
                <span>${esc(doc.visiting_days || 'নিয়মিত')}${doc.visiting_time ? ` (${esc(doc.visiting_time)})` : ''}</span>
              </div>
              <div class="chamber-meta-item phone-meta-item">
                <strong>📞 মোবাইল:</strong>
                ${phones.length > 0 ? `
                  <span class="card-phones-list">
                    ${phones.map(p => `<a href="tel:${esc(p)}" class="card-phone-link" title="সরাসরি কল করতে ক্লিক করুন">${esc(formatPhoneDisplay(p))}</a>`).join('')}
                  </span>
                ` : `
                  <span class="card-phone-missing">সরাসরি চেম্বারে যোগাযোগ করুন</span>
                `}
              </div>

              <div class="today-presence-strip">
                <span style="font-size:0.8rem; color:var(--text-muted);">চেম্বার স্ট্যাটাস:</span>
                ${isToday ? `
                  <span class="today-pulse-pill">
                    <span class="pulsing-dot"></span>
                    আজ চেম্বারে বসবেন
                  </span>
                ` : `
                  <span style="color:var(--text-subtle); font-size:0.78rem;">নির্ধারিত দিনে</span>
                `}
              </div>
            </div>
          </div>

          <div class="card-cta-row">
            ${cleanPhone ? `
              <a href="tel:${cleanPhone}" class="btn-portal-primary" title="সরাসরি সিরিয়ালের জন্য কল করুন">
                ${ICONS.phone}
                <span>কল: ${esc(formatPhoneDisplay(cleanPhone))}</span>
              </a>
              <button class="btn-portal-secondary copy-phone-btn" data-phone="${cleanPhone}" title="নাম্বার কপি করুন" type="button">
                ${ICONS.copy}
              </button>
            ` : `
              <button class="btn-portal-primary view-details-btn" data-id="${doc.id}" type="button">
                ${ICONS.info} বিস্তারিত দেখুন
              </button>
            `}
            <button class="btn-portal-secondary view-details-btn" data-id="${doc.id}" title="সম্পূর্ণ তথ্য ও প্রোফাইল" type="button">
              ${ICONS.info}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  // Render Hospitals Directory
  function renderHospitalsDirectory() {
    if (!el.hospitalsGrid) return;

    fetch('hospitals.json')
      .then(res => res.json())
      .then(hospitals => {
        el.hospitalsGrid.innerHTML = hospitals.map(h => `
          <div class="hospital-box-card">
            <h4>${esc(h.name)}</h4>
            <div class="hosp-meta-row">${ICONS.pin} <span>${esc(h.address)}</span></div>
            ${h.phone ? `
              <div class="hosp-meta-row">
                ${ICONS.phone}
                <a href="tel:${h.phone.replace(/[^0-9+]/g, '')}" style="color:var(--primary); font-weight:700;">${esc(h.phone)}</a>
              </div>
            ` : ''}
            <div class="hosp-meta-row">${ICONS.clock} <span>${esc(h.services || 'জরুরি চিকিৎসা, ডায়াগনস্টিক ও চেম্বার')}</span></div>
          </div>
        `).join('');
      })
      .catch(() => {
        // Fallback static
      });
  }

  // Render Emergency Contacts
  function renderEmergencyContacts() {
    if (!el.emergencyGrid) return;

    const FALLBACK_EMERGENCIES = [
      { title: 'জাতীয় জরুরি সেবা (National Emergency)', category: 'টোল ফ্রি', available: '২৪ ঘণ্টা • পুলিশ, অ্যাম্বুলেন্স ও ফায়ার সার্ভিস', phone: '999' },
      { title: 'স্বাস্থ্য বাতায়ন (সরকারি স্বাস্থ্য পরামর্শ)', category: 'টেলিমেডিসিন', available: '২৪ ঘণ্টা চিকিৎসকের পরামর্শ (টোল ফ্রি)', phone: '16263' },
      { title: 'শেরপুর ২৫০ শয্যা বিশিষ্ট জেলা সদর হাসপাতাল', category: 'সদর হাসপাতাল', available: '২৪ ঘণ্টা জরুরি বিভাগ (বিকল্প: 01718-225722, 0931-61296)', phone: '01730-324791' },
      { title: 'শেরপুর জেলা পুলিশ কন্ট্রোল রুম', category: 'পুলিশ হটলাইন', available: '২৪ ঘণ্টা নিরাপত্তা ও সহায়তা (বিকল্প: 01320-107098)', phone: '01320-107099' },
      { title: 'শেরপুর সদর ফায়ার সার্ভিস ও সিভিল ডিফেন্স', category: 'ফায়ার সার্ভিস', available: '২৪ ঘণ্টা উদ্ধার ও অগ্নিনির্বাপণ (হটলাইন: ১০২)', phone: '01901-024299' },
      { title: 'শেরপুর সদর থানা (ডিউটি অফিসার)', category: 'থানা', available: '২৪ ঘণ্টা সেবা (ওসি: 01320-106169)', phone: '01320-106174' }
    ];

    const renderCards = (emergencies) => {
      el.emergencyGrid.innerHTML = emergencies.map(em => {
        const num = em.phone || em.number || '';
        const clean = String(num).replace(/[^0-9+]/g, '');
        const title = em.title || em.name || 'জরুরি সেবা';
        const desc = em.available || em.desc || '২৪ ঘণ্টা';
        return `
          <div class="emergency-box-card">
            <span class="emergency-badge-tag">${esc(em.category || 'জরুরি সেবা')}</span>
            <h4>${esc(title)}</h4>
            <div style="font-size:0.86rem; color:var(--text-muted); margin-bottom:10px;">${esc(desc)}</div>
            ${clean ? `
              <a href="tel:${clean}" class="emergency-call-btn">
                ${ICONS.phone} ${esc(num)}
              </a>
            ` : ''}
          </div>
        `;
      }).join('');
    };

    fetch('emergency.json')
      .then(res => res.json())
      .then(renderCards)
      .catch(() => renderCards(FALLBACK_EMERGENCIES));
  }

  // Doctor Details Modal View
  function openDoctorModal(docId) {
    if (!window.DOCTORS_DATA || !el.modalBody || !el.modalOverlay) return;

    const doc = window.DOCTORS_DATA.find(d => d.id === docId);
    if (!doc) return;

    const phones = normalizePhones(doc.phones);
    const primaryPhone = phones[0] || '';
    const cleanPhone = primaryPhone.replace(/[^0-9+]/g, '');

    el.modalBody.innerHTML = `
      <div style="text-align:center; margin-bottom:20px;">
        <div style="display:inline-block; font-size:0.8rem; font-weight:700; color:var(--primary); background:rgba(13,148,136,0.1); padding:4px 14px; border-radius:20px; margin-bottom:8px;">
          🏛️ ${esc(doc.division_bn || doc.department || 'মেডিসিন ও সংশ্লিষ্ট')} • 🩺 ${esc(doc.specialty_group_bn || doc.specialty)}
        </div>
        <h3 style="font-size:1.45rem; font-weight:800; margin-bottom:6px;">${esc(doc.name)}</h3>
        ${doc.name_en ? `<div style="color:var(--text-muted); font-size:0.92rem; margin-bottom:4px;">${esc(doc.name_en)}</div>` : ''}
        <div style="color:var(--primary); font-weight:700; font-size:0.95rem;">${esc(doc.designation || 'বিশেষজ্ঞ')} ${doc.institute ? `(${esc(doc.institute)})` : ''}</div>
      </div>

      <div style="background:var(--bg-subtle); border-radius:14px; padding:16px; margin-bottom:20px; font-size:0.92rem; line-height:1.7;">
        ${doc.degrees ? `<div><strong>🎓 শিক্ষাগত যোগ্যতা:</strong> ${esc(doc.degrees)}</div>` : ''}
        <div style="margin-top:6px;"><strong>🩺 বিশেষত্ব:</strong> ${esc(doc.specialty || doc.category_name)}</div>
        ${doc.notes ? `<div style="margin-top:6px; color:var(--text-subtle);"><strong>📝 বিবরণ:</strong> ${esc(doc.notes)}</div>` : ''}
      </div>

      <div style="border:1px solid var(--border); border-radius:14px; padding:16px; margin-bottom:20px;">
        <h4 style="font-size:1rem; font-weight:800; margin-bottom:10px;">🏥 চেম্বার ও সময়সূচী</h4>
        <div style="margin-bottom:6px;"><strong>চেম্বার:</strong> ${esc(doc.chamber || 'শেরপুর')}</div>
        <div style="margin-bottom:6px;"><strong>ঠিকানা:</strong> ${esc(doc.chamber_address || doc.upazila || 'শেরপুর সদর')}</div>
        <div style="margin-bottom:6px;"><strong>বসার দিন:</strong> ${esc(doc.visiting_days || 'নিয়মিত')}</div>
        ${doc.visiting_time ? `<div><strong>সময়:</strong> ${esc(doc.visiting_time)}</div>` : ''}
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        ${phones.length > 0 ? `
          ${phones.map((p, idx) => `
            <a href="tel:${esc(p)}" class="btn-portal-primary" style="justify-content:center; padding:13px; font-size:1rem;">
              ${ICONS.phone} ${idx === 0 ? 'সরাসরি সিরিয়ালের জন্য কল করুন' : 'বিকল্প যোগাযোগ নম্বর'}: ${esc(formatPhoneDisplay(p))}
            </a>
          `).join('')}
          <a href="https://wa.me/88${cleanPhone}?text=${encodeURIComponent(doc.name + ' ডাক্তারের সিরিয়াল সংক্রান্ত বিষয়ে জানতে চাই')}" 
             class="btn-portal-secondary" style="justify-content:center; padding:12px; font-size:0.95rem; background:#25D366; color:#ffffff; border:none;" 
             target="_blank" rel="noopener">
            ${ICONS.whatsapp} হোয়াটসঅ্যাপে যোগাযোগ করুন
          </a>
        ` : `
          <div style="text-align:center; color:var(--text-muted); font-size:0.9rem;">সিরিয়ালের জন্য সরাসরি চেম্বারে যোগাযোগ করুন।</div>
        `}
      </div>
    `;

    el.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (el.modalOverlay) {
      el.modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // Toast Notifications
  function showToast(message) {
    if (!el.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast-alert';
    toast.innerHTML = `<span>✔</span> <span>${esc(message)}</span>`;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // Reset All Filters
  function resetAllFilters() {
    state.searchQuery = '';
    state.selectedDivision = 'all';
    state.selectedSpecialtyGroup = 'all';
    state.selectedCategory = 'all';
    state.selectedDay = 'all';
    state.selectedChamber = 'all';
    state.selectedUpazila = 'all';
    state.sortBy = 'rank';

    if (el.searchInput) el.searchInput.value = '';
    if (el.chamberSelect) el.chamberSelect.value = 'all';
    if (el.upazilaSelect) el.upazilaSelect.value = 'all';
    if (el.sortSelect) el.sortSelect.value = 'rank';
    if (el.specialtySelect) el.specialtySelect.value = 'all';

    renderDivisionTabs();
    renderCategoryChips();
    renderDayFilters();
    renderDoctors();
  }

  // Attach All Event Listeners
  function attachEventListeners() {
    // Theme toggle
    if (el.themeToggle) {
      el.themeToggle.addEventListener('click', () => {
        applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      });
    }

    // Search input (instant dynamic search)
    if (el.searchInput) {
      el.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        if (el.searchClear) {
          el.searchClear.style.display = state.searchQuery ? 'block' : 'none';
        }
        renderDoctors();
      });
    }

    // Search clear button
    if (el.searchClear) {
      el.searchClear.addEventListener('click', () => {
        if (el.searchInput) el.searchInput.value = '';
        state.searchQuery = '';
        el.searchClear.style.display = 'none';
        renderDoctors();
      });
    }

    // Division tabs click -> filter + open scrollable sub-department popup
    if (el.divisionTabs) {
      el.divisionTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.division-tab-btn');
        if (!btn) return;
        const divId = btn.getAttribute('data-division');
        state.selectedDivision = divId;
        state.selectedSpecialtyGroup = 'all';
        if (el.specialtySelect) el.specialtySelect.value = 'all';

        renderDivisionTabs();
        renderCategoryChips();
        renderDoctors();

        if (divId !== 'all') {
          openSubdeptPopup(divId);
        }
      });
    }

    // Specialty category chips & popup trigger click
    if (el.categoryChips) {
      el.categoryChips.addEventListener('click', (e) => {
        const popupBtn = e.target.closest('#openSubdeptPopupBtn');
        if (popupBtn) {
          openSubdeptPopup(state.selectedDivision);
          return;
        }

        const chip = e.target.closest('.spec-chip');
        if (!chip) return;
        const groupId = chip.getAttribute('data-group');
        state.selectedSpecialtyGroup = groupId;

        // If a specific group was selected, ensure its parent division tab is active
        if (groupId !== 'all') {
          const found = findGroupById(groupId);
          if (found && state.selectedDivision !== found.division.id && state.selectedDivision !== 'all') {
            state.selectedDivision = found.division.id;
            renderDivisionTabs();
          }
        }

        if (el.specialtySelect) el.specialtySelect.value = groupId;

        renderCategoryChips();
        renderDoctors();
      });
    }

    // Sub-Department Popup Picker events
    if (el.subdeptPopupClose) {
      el.subdeptPopupClose.addEventListener('click', closeSubdeptPopup);
    }
    if (el.subdeptPopupOverlay) {
      el.subdeptPopupOverlay.addEventListener('click', (e) => {
        if (e.target === el.subdeptPopupOverlay) closeSubdeptPopup();
      });
    }
    if (el.subdeptSearchInput) {
      el.subdeptSearchInput.addEventListener('input', (e) => {
        renderSubdeptPopupList(e.target.value);
      });
    }
    if (el.subdeptPopupList) {
      el.subdeptPopupList.addEventListener('click', (e) => {
        const opt = e.target.closest('.subdept-option-btn');
        if (!opt) return;
        const groupId = opt.getAttribute('data-group');
        const divId = opt.getAttribute('data-division');

        if (divId && divId !== 'all') {
          state.selectedDivision = divId;
        }
        state.selectedSpecialtyGroup = groupId;
        if (el.specialtySelect) el.specialtySelect.value = groupId;

        renderDivisionTabs();
        renderCategoryChips();
        renderDoctors();
        closeSubdeptPopup();
      });
    }

    // Specialty dropdown select
    if (el.specialtySelect) {
      el.specialtySelect.addEventListener('change', (e) => {
        const val = e.target.value;
        state.selectedSpecialtyGroup = val;

        if (val !== 'all') {
          const found = findGroupById(val);
          if (found) {
            state.selectedDivision = found.division.id;
            renderDivisionTabs();
          }
        } else {
          state.selectedDivision = 'all';
          renderDivisionTabs();
        }

        renderCategoryChips();
        renderDoctors();
      });
    }

    // Day filter pills click
    if (el.dayFilterBar) {
      el.dayFilterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.day-pill-btn');
        if (!btn) return;
        state.selectedDay = btn.getAttribute('data-day');
        renderDayFilters();
        renderDoctors();
      });
    }

    // Chamber filter dropdown
    if (el.chamberSelect) {
      el.chamberSelect.addEventListener('change', (e) => {
        state.selectedChamber = e.target.value;
        renderDoctors();
      });
    }

    // Upazila filter dropdown
    if (el.upazilaSelect) {
      el.upazilaSelect.addEventListener('change', (e) => {
        state.selectedUpazila = e.target.value;
        renderDoctors();
      });
    }

    // Sort select
    if (el.sortSelect) {
      el.sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        renderDoctors();
      });
    }

    // Doctor cards actions delegation (Copy phone & Details Modal)
    if (el.doctorsGrid) {
      el.doctorsGrid.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('.copy-phone-btn');
        if (copyBtn) {
          e.stopPropagation();
          const phone = copyBtn.getAttribute('data-phone');
          if (phone && navigator.clipboard) {
            navigator.clipboard.writeText(phone)
              .then(() => showToast(`নাম্বার কপি হয়েছে: ${phone}`))
              .catch(() => showToast(`ফোন: ${phone}`));
          }
          return;
        }

        const detailsBtn = e.target.closest('.view-details-btn');
        if (detailsBtn) {
          e.stopPropagation();
          const id = detailsBtn.getAttribute('data-id');
          if (id) openDoctorModal(id);
          return;
        }

        const card = e.target.closest('.doc-portal-card');
        if (card && !e.target.closest('a') && !e.target.closest('button')) {
          const id = card.getAttribute('data-id');
          if (id) openDoctorModal(id);
        }
      });
    }

    // Modal close events
    if (el.modalCloseBtn) el.modalCloseBtn.addEventListener('click', closeModal);
    if (el.modalOverlay) {
      el.modalOverlay.addEventListener('click', (e) => {
        if (e.target === el.modalOverlay) closeModal();
      });
    }

    // Escape key modal close
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSubdeptPopup();
        closeModal();
      }
    });

    // Back to top scroll button
    if (el.backToTop) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
          el.backToTop.classList.add('visible');
        } else {
          el.backToTop.classList.remove('visible');
        }
      });
      el.backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // Expose API for external Google Sites iframe communication
  window.SherpurDoctorsApp = {
    state,
    resetAllFilters,
    openDoctorModal,
    showToast
  };

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
