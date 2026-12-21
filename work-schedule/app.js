const STORAGE_KEY_SCHEDULE = 'img2widget_schedule_data';
const STORAGE_KEY_API = 'img2widget_gemini_key';
const STORAGE_KEY_THEME = 'img2widget_theme';
const STORAGE_KEY_HIGHLIGHT_TODAY = 'img2widget_highlight_today';
const DEFAULT_EMPTY_SCHEDULE = {
  title: 'Work Schedule',
  weeks: []
};

// Today's exact MM/DD string (e.g. "12/20")
const today = new Date();
const todayMonthDay =
  String(today.getMonth() + 1).padStart(2, '0') + '/' +
  String(today.getDate()).padStart(2, '0');

let schedule = loadSavedSchedule();
let activeWeekIndex = findInitialWeekIndex(schedule.weeks);
let showAllWeeks = false;
let selectedEmployee = 'ALL';
let highlightToday = localStorage.getItem(STORAGE_KEY_HIGHLIGHT_TODAY) !== 'false';
let isUploading = false;
let toastTimer = null;

function loadSavedSchedule() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SCHEDULE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.weeks)) {
        return parsed;
      }
    }
  } catch (e) {
    // Ignore corrupt local storage
  }
  return DEFAULT_EMPTY_SCHEDULE;
}

function findInitialWeekIndex(weeks) {
  if (!Array.isArray(weeks) || weeks.length === 0) return 0;
  const idx = weeks.findIndex((w) =>
    Array.isArray(w.dates) && w.dates.some((d) => String(d).includes(todayMonthDay))
  );
  return idx >= 0 ? idx : 0;
}

function isTodayColumn(dateStr) {
  return Boolean(dateStr && String(dateStr).includes(todayMonthDay));
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeHexColor(color) {
  if (!color) return '#94a3b8';
  let hex = String(color).trim();
  if (!hex.startsWith('#')) hex = '#' + hex;
  if (/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  if (/^#[0-9a-fA-F]{3}$/.test(hex)) {
    return '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  return '#94a3b8';
}

function getContrastTextColor(hexColor) {
  const hex = normalizeHexColor(hexColor).slice(1);
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#1D1B20' : '#FFFFFF';
}

function normalizeScheduleColors(parsed) {
  if (!parsed || !Array.isArray(parsed.weeks)) return parsed;
  const colorByEmployee = {};
  parsed.weeks.forEach((week) => {
    (week.employees || []).forEach((emp) => {
      const key = String(emp.name || '').trim().toUpperCase();
      const rawHex = emp.color ? normalizeHexColor(emp.color) : null;
      if (rawHex && rawHex !== '#94a3b8' && !colorByEmployee[key]) {
        colorByEmployee[key] = rawHex;
      }
      emp.color = colorByEmployee[key] || rawHex || '#94a3b8';
    });
  });
  return parsed;
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  const text = document.getElementById('toast-text');
  if (!toast || !text) return;
  text.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('flex');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2800);
}

function showError(msg) {
  const banner = document.getElementById('error-banner');
  const text = document.getElementById('error-text');
  if (!banner || !text) return;
  text.textContent = msg;
  banner.classList.remove('hidden');
  banner.classList.add('flex');
}

function hideError() {
  const banner = document.getElementById('error-banner');
  if (!banner) return;
  banner.classList.add('hidden');
  banner.classList.remove('flex');
}

function persistAndSyncWidget() {
  const jsonStr = JSON.stringify(schedule);
  try {
    localStorage.setItem(STORAGE_KEY_SCHEDULE, jsonStr);
  } catch (e) {
    // Ignore storage quota issues
  }
  if (window.AndroidWidget && typeof window.AndroidWidget.saveSchedule === 'function') {
    try {
      window.AndroidWidget.saveSchedule(jsonStr);
    } catch (e) {
      console.error('AndroidWidget sync failed:', e);
    }
  }
}

function setUploadingState(uploading) {
  isUploading = uploading;
  const btn = document.getElementById('btn-upload');
  const txt = document.getElementById('upload-btn-text');
  if (btn) btn.disabled = uploading;
  if (txt) txt.textContent = uploading ? 'Extracting...' : 'Upload Schedule Image';
}

async function parseScheduleImageWithGemini(base64ImageData, mimeType) {
  const apiKey = (localStorage.getItem(STORAGE_KEY_API) || '').trim();
  if (!apiKey) {
    openApiKeyModal();
    throw new Error('Please enter your Gemini API key first.');
  }

  const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=' + encodeURIComponent(apiKey);
  const prompt = [
    'Analyze this employee schedule image carefully and extract all weeks, dates (like "Sun 12/20"), employees, their exact row background colors, and their shift times for each day.',
    'COLOR ACCURACY IS CRITICAL:',
    '- For each employee, sample the EXACT visual background fill color of their name cell / shift cells directly from the image pixels.',
    '- Output a 6-digit hex code starting with # (for example: pastel red/pink #f4a4a4, peach #f7c4a0, soft yellow #f7e0a0, mint green #b8e6a3, pale teal #a3d5d5, light blue #9eb8f0, tan/sand #f2d6ae).',
    '- Do NOT invent generic, dark, or overly saturated/neon colors. Match the actual lightness and hue shown in the image.',
    '- Keep the exact same hex color for each employee across every week.',
    'Use "" for empty/off cells and preserve exact employee names and shift times.'
  ].join('\n');

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64ImageData
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          weeks: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                label: { type: 'STRING' },
                dates: { type: 'ARRAY', items: { type: 'STRING' } },
                employees: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      name: { type: 'STRING' },
                      color: { type: 'STRING' },
                      shifts: { type: 'ARRAY', items: { type: 'STRING' } }
                    },
                    required: ['name', 'shifts']
                  }
                }
              },
              required: ['label', 'dates', 'employees']
            }
          }
        },
        required: ['title', 'weeks']
      }
    }
  };

  let delay = 1000;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error('API request failed with status ' + response.status);
      }
      const result = await response.json();
      const text = result.candidates && result.candidates[0] && result.candidates[0].content && result.candidates[0].content.parts && result.candidates[0].content.parts[0] && result.candidates[0].content.parts[0].text;
      if (!text) throw new Error('Empty response from Gemini API.');
      return normalizeScheduleColors(JSON.parse(text));
    } catch (err) {
      if (attempt === 2) throw err;
      await new Promise((res) => setTimeout(res, delay));
      delay *= 2;
    }
  }
}

function render() {
  const titleEl = document.getElementById('schedule-title');
  if (titleEl) titleEl.textContent = schedule.title || 'Work Schedule';

  const weeks = Array.isArray(schedule.weeks) ? schedule.weeks : [];
  const prevBtn = document.getElementById('btn-prev-week');
  const nextBtn = document.getElementById('btn-next-week');
  const weekTabsEl = document.getElementById('week-tabs');
  const empFilterEl = document.getElementById('employee-filter');
  const container = document.getElementById('schedule-container');

  if (!container) return;

  // Empty state when no schedule has been uploaded yet
  if (weeks.length === 0) {
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (weekTabsEl) weekTabsEl.innerHTML = '';
    if (empFilterEl) empFilterEl.innerHTML = '<option value="ALL">All Employees</option>';
    container.innerHTML =
      '<div class="flex flex-col items-center justify-center rounded-3xl bg-[var(--bg-container)] px-6 py-16 text-center shadow-sm">' +
      '  <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-container)] text-[var(--on-primary-container)]">' +
      '    <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
      '      <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />' +
      '    </svg>' +
      '  </div>' +
      '  <h2 class="text-base font-semibold text-[var(--text-primary)]">No schedule loaded yet</h2>' +
      '  <p class="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">Tap <strong class="text-[var(--primary)]">Upload Schedule Image</strong> above to scan your schedule photo and sync it to your home-screen widget.</p>' +
      '</div>';
    return;
  }

  if (activeWeekIndex >= weeks.length) activeWeekIndex = 0;
  if (prevBtn) prevBtn.disabled = showAllWeeks || activeWeekIndex === 0;
  if (nextBtn) nextBtn.disabled = showAllWeeks || activeWeekIndex === weeks.length - 1;

  // Render week tabs (Material 3 Filter Chips)
  if (weekTabsEl) {
    const allActiveClass = showAllWeeks
      ? 'bg-[var(--secondary-container)] text-[var(--on-secondary-container)] border-transparent'
      : 'bg-transparent text-[var(--text-secondary)] border border-[var(--border-outline)] hover:opacity-80';
    const allWeeksTab =
      '<button type="button" data-week-idx="ALL" class="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ' + allActiveClass + '">All Weeks</button>';

    const singleWeekTabs = weeks.map((w, idx) => {
      const activeClass = !showAllWeeks && idx === activeWeekIndex
        ? 'bg-[var(--secondary-container)] text-[var(--on-secondary-container)] border-transparent'
        : 'bg-transparent text-[var(--text-secondary)] border border-[var(--border-outline)] hover:opacity-80';
      return '<button type="button" data-week-idx="' + idx + '" class="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ' + activeClass + '">' + escapeHtml(w.label) + '</button>';
    }).join('');

    weekTabsEl.innerHTML = allWeeksTab + singleWeekTabs;

    weekTabsEl.querySelectorAll('button[data-week-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-week-idx');
        if (val === 'ALL') {
          showAllWeeks = true;
        } else {
          showAllWeeks = false;
          activeWeekIndex = parseInt(val, 10) || 0;
        }
        render();
      });
    });
  }

  // Populate employee dropdown
  const allNames = Array.from(
    new Set(weeks.flatMap((w) => (w.employees || []).map((e) => e.name)))
  );
  if (empFilterEl) {
    empFilterEl.innerHTML =
      '<option value="ALL">All Employees</option>' +
      allNames.map((n) => '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + '</option>').join('');
    empFilterEl.value = allNames.includes(selectedEmployee) ? selectedEmployee : 'ALL';
  }

  // Render Single Employee stacked view
  if (selectedEmployee !== 'ALL') {
    const weeksToShow = showAllWeeks ? weeks : [weeks[activeWeekIndex]];
    const cards = weeksToShow.map((week) => {
      const emp = (week.employees || []).find((e) => e.name === selectedEmployee);
      if (!emp) return '';
      const rowColor = emp.color || '#94a3b8';
      const textColor = getContrastTextColor(rowColor);
      const dates = week.dates || [];

      const headers = dates.map((d, dIdx) => {
        const parts = String(d).split(' ');
        const isToday = highlightToday && isTodayColumn(d);
        const cls = isToday ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]' : 'text-white';
        const cornerCls = (dIdx === 0 ? ' rounded-tl-2xl' : '') + (dIdx === dates.length - 1 ? ' rounded-tr-2xl' : '');
        return '<th class="px-0.5 py-2.5 text-center font-bold ' + cls + cornerCls + '">' +
          '<div class="leading-tight font-bold">' + escapeHtml(parts[0] || '') + '</div>' +
          (parts[1] ? '<div class="text-[8px] font-bold opacity-90 sm:text-[10px]">' + escapeHtml(parts[1]) + '</div>' : '') +
          '</th>';
      }).join('');

      const cells = (emp.shifts || []).map((shift) => {
        const tdCls = 'p-1 text-center';
        const clean = String(shift || '').trim();
        if (!clean) {
          return '<td class="' + tdCls + '"><div class="flex h-11 w-full items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-transparent text-[10px] text-[var(--text-muted)]">—</div></td>';
        }
        const parts = clean.includes('-') ? clean.split('-') : [clean];
        return '<td class="' + tdCls + '">' +
          '<div class="flex h-11 w-full flex-col items-center justify-center rounded-xl px-0.5 font-bold leading-tight shadow-sm text-[clamp(8px,2.2vw,12px)]" style="background-color:' + escapeHtml(rowColor) + ';color:' + textColor + '">' +
          '<span class="w-full text-center tracking-tight">' + escapeHtml(parts[0].trim()) + '</span>' +
          (parts[1] ? '<span class="w-full text-center tracking-tight">' + escapeHtml(parts[1].trim()) + '</span>' : '') +
          '</div></td>';
      }).join('');

      return '<div class="overflow-hidden rounded-3xl bg-[var(--bg-container)] shadow-md">' +
        '  <div class="w-full overflow-hidden p-1">' +
        '    <table class="w-full table-fixed border-collapse text-left"><thead><tr class="bg-[var(--bg-table-head)] text-[9px] uppercase tracking-tight sm:text-[11px]">' + headers + '</tr></thead><tbody><tr>' + cells + '</tr></tbody></table>' +
        '  </div>' +
        '</div>';
    }).join('');

    container.innerHTML = '<div class="space-y-4">' + cards + '</div>';
    return;
  }

  // Render All Employees view (either active week or all weeks stacked)
  const weeksToRender = showAllWeeks ? weeks : [weeks[activeWeekIndex]];
  const weekTables = weeksToRender.map((currentWeek) => {
    const dates = currentWeek.dates || [];
    const headers = dates.map((d, dIdx) => {
      const parts = String(d).split(' ');
      const isToday = highlightToday && isTodayColumn(d);
      const cls = isToday ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]' : 'text-white';
      const cornerCls = dIdx === dates.length - 1 ? ' rounded-tr-2xl' : '';
      return '<th class="w-[12%] px-0.5 py-2.5 text-center font-bold ' + cls + cornerCls + '">' +
        '<div class="leading-tight font-bold">' + escapeHtml(parts[0] || '') + '</div>' +
        (parts[1] ? '<div class="text-[8px] font-bold opacity-90 sm:text-[10px]">' + escapeHtml(parts[1]) + '</div>' : '') +
        '</th>';
    }).join('');

    const rows = (currentWeek.employees || []).map((emp) => {
      const rowColor = emp.color || '#94a3b8';
      const textColor = getContrastTextColor(rowColor);
      const cells = (emp.shifts || []).map((shift) => {
        const tdCls = 'p-0.5 text-center';
        const clean = String(shift || '').trim();
        if (!clean) {
          return '<td class="' + tdCls + '"><div class="flex h-11 w-full items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-transparent text-[10px] text-[var(--text-muted)]">—</div></td>';
        }
        const parts = clean.includes('-') ? clean.split('-') : [clean];
        return '<td class="' + tdCls + '">' +
          '<div class="flex h-11 w-full flex-col items-center justify-center rounded-xl px-0.5 font-bold leading-tight shadow-sm text-[clamp(8px,2.2vw,12px)]" style="background-color:' + escapeHtml(rowColor) + ';color:' + textColor + '">' +
          '<span class="w-full text-center tracking-tight">' + escapeHtml(parts[0].trim()) + '</span>' +
          (parts[1] ? '<span class="w-full text-center tracking-tight">' + escapeHtml(parts[1].trim()) + '</span>' : '') +
          '</div></td>';
      }).join('');

      return '<tr>' +
        '<td class="p-0.5 text-center">' +
        '<div class="flex h-11 w-full items-center justify-center rounded-xl px-1 font-extrabold leading-normal shadow-sm text-[clamp(8px,2.2vw,12px)]" style="background-color:' + escapeHtml(rowColor) + ';color:' + textColor + '">' +
        '<span class="w-full text-center tracking-tight whitespace-nowrap">' + escapeHtml(emp.name) + '</span>' +
        '</div></td>' + cells + '</tr>';
    }).join('');

    return '<div class="overflow-hidden rounded-3xl bg-[var(--bg-container)] shadow-md">' +
      '  <div class="w-full overflow-hidden p-1">' +
      '    <table class="w-full table-fixed border-collapse text-left">' +
      '      <thead><tr class="bg-[var(--bg-table-head)] text-[9px] font-bold uppercase tracking-tight sm:text-[11px]"><th class="w-[16%] rounded-tl-2xl px-1 py-2.5 text-center font-extrabold text-white">EMP</th>' + headers + '</tr></thead>' +
      '      <tbody>' + rows + '</tbody>' +
      '    </table>' +
      '  </div>' +
      '</div>';
  }).join('');

  container.innerHTML = '<div class="space-y-4">' + weekTables + '</div>';
}

function openApiKeyModal() {
  const modal = document.getElementById('api-key-modal');
  const input = document.getElementById('api-key-input');
  if (input) input.value = localStorage.getItem(STORAGE_KEY_API) || '';
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeApiKeyModal() {
  const modal = document.getElementById('api-key-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

// Wire up all event listeners safely
const prevWeekBtn = document.getElementById('btn-prev-week');
if (prevWeekBtn) {
  prevWeekBtn.addEventListener('click', () => {
    if (!showAllWeeks && activeWeekIndex > 0) {
      activeWeekIndex--;
      render();
    }
  });
}

const nextWeekBtn = document.getElementById('btn-next-week');
if (nextWeekBtn) {
  nextWeekBtn.addEventListener('click', () => {
    if (!showAllWeeks && activeWeekIndex < schedule.weeks.length - 1) {
      activeWeekIndex++;
      render();
    }
  });
}

const empFilterEl = document.getElementById('employee-filter');
if (empFilterEl) {
  empFilterEl.addEventListener('change', (e) => {
    selectedEmployee = e.target.value;
    render();
  });
}

const highlightTodayEl = document.getElementById('toggle-highlight-today');
if (highlightTodayEl) {
  highlightTodayEl.checked = highlightToday;
  highlightTodayEl.addEventListener('change', (e) => {
    highlightToday = e.target.checked;
    try {
      localStorage.setItem(STORAGE_KEY_HIGHLIGHT_TODAY, String(highlightToday));
    } catch (err) {}
    render();
  });
}

const closeErrorBtn = document.getElementById('btn-close-error');
if (closeErrorBtn) closeErrorBtn.addEventListener('click', hideError);

function applyTheme(mode) {
  const root = document.documentElement;
  const icon = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');
  if (mode === 'light') {
    root.classList.add('light');
    if (icon) icon.textContent = '🌙';
    if (label) label.textContent = 'Dark';
  } else {
    root.classList.remove('light');
    if (icon) icon.textContent = '☀️';
    if (label) label.textContent = 'Light';
  }
  try {
    localStorage.setItem(STORAGE_KEY_THEME, mode);
  } catch (e) {}
}

const themeToggleBtn = document.getElementById('btn-theme-toggle');
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const isLight = document.documentElement.classList.contains('light');
    applyTheme(isLight ? 'dark' : 'light');
  });
}

applyTheme(localStorage.getItem(STORAGE_KEY_THEME) || 'light');

const apiKeyBtn = document.getElementById('btn-api-key');
if (apiKeyBtn) apiKeyBtn.addEventListener('click', openApiKeyModal);

const cancelKeyBtn = document.getElementById('btn-cancel-key');
if (cancelKeyBtn) cancelKeyBtn.addEventListener('click', closeApiKeyModal);

const saveKeyBtn = document.getElementById('btn-save-key');
if (saveKeyBtn) {
  saveKeyBtn.addEventListener('click', () => {
    const input = document.getElementById('api-key-input');
    const val = input ? input.value.trim() : '';
    localStorage.setItem(STORAGE_KEY_API, val);
    closeApiKeyModal();
    showToast(val ? 'API key saved!' : 'API key cleared');
  });
}

const syncWidgetBtn = document.getElementById('btn-sync-widget');
if (syncWidgetBtn) {
  syncWidgetBtn.addEventListener('click', () => {
    persistAndSyncWidget();
    showToast('Synced to Android widget!');
  });
}

const exportImageBtn = document.getElementById('btn-export-image');
if (exportImageBtn) {
  exportImageBtn.addEventListener('click', async () => {
    const container = document.getElementById('schedule-container');
    const target = container ? (container.firstElementChild || container) : null;
    if (!target || !schedule.weeks || schedule.weeks.length === 0) {
      showError('Upload a schedule first before exporting an image.');
      return;
    }
    if (typeof html2canvas !== 'function') {
      showError('Image export library failed to load. Check your connection.');
      return;
    }

    const originalText = exportImageBtn.querySelector('span');
    exportImageBtn.disabled = true;
    if (originalText) originalText.textContent = 'Saving...';

    try {
      const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-surface').trim() || '#000000';
      const canvas = await html2canvas(target, {
        backgroundColor: bgColor,
        scale: 2,
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          clonedDoc.querySelectorAll('#schedule-container td > div > span, #schedule-container th > div').forEach((el) => {
            el.style.transform = 'translateY(-3px)';
          });
        }
      });
      const link = document.createElement('a');
      const safeTitle = (schedule.title || 'schedule').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.download = safeTitle + '.png';
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Schedule saved as PNG!');
    } catch (err) {
      showError('Failed to export schedule image.');
    } finally {
      exportImageBtn.disabled = false;
      if (originalText) originalText.textContent = 'Save PNG';
    }
  });
}

const uploadBtn = document.getElementById('btn-upload');
const fileInput = document.getElementById('schedule-upload');
if (uploadBtn && fileInput) {
  uploadBtn.addEventListener('click', () => fileInput.click());
}

if (fileInput) {
  fileInput.addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    hideError();
    setUploadingState(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64Data = reader.result.split(',')[1];
        const mimeType = file.type || 'image/jpeg';
        const parsed = await parseScheduleImageWithGemini(base64Data, mimeType);
        if (parsed && Array.isArray(parsed.weeks) && parsed.weeks.length > 0) {
          schedule = parsed;
          activeWeekIndex = findInitialWeekIndex(parsed.weeks);
          selectedEmployee = 'ALL';
          persistAndSyncWidget();
          render();
          showToast('Schedule loaded & synced!');
        } else {
          throw new Error('Could not extract valid schedule weeks from the image.');
        }
      } catch (err) {
        showError(err.message || 'Failed to parse schedule image.');
      } finally {
        setUploadingState(false);
        fileInput.value = '';
      }
    };
    reader.onerror = () => {
      showError('Could not read the selected image file.');
      setUploadingState(false);
      fileInput.value = '';
    };
    reader.readAsDataURL(file);
  });
}

// Initial render
render();