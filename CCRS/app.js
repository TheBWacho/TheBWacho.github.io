/**
 * CCRS Tracker — Standalone GitHub Pages Application
 * Supports browser localStorage out of the box plus optional Google Sign-In (GIS).
 */

const BASE_STORAGE_KEY = 'ccrs_tracker_state_v1';
const GOOGLE_AUTH_META_KEY = 'ccrs_google_auth_meta_v1';

// Optional: Hardcode your Google OAuth Web Client ID here so visitors don't have to enter it
const DEFAULT_GOOGLE_CLIENT_ID = '';

// Default rows matching the 3 CCRS Pay Table Components
const DEFAULT_METRICS = [
  { id: 'comp1', cellRef: 'Component 1', name: 'Phone & VHI', target: '2500', progress: '1200', incentive: '900' },
  { id: 'comp2', cellRef: 'Component 2', name: 'Other Acts & Ups', target: '1500', progress: '950', incentive: '300' },
  { id: 'comp3', cellRef: 'Component 3', name: 'Adj. Services', target: '1000', progress: '400', incentive: '300' }
];

// Read optional Google session/client config from localStorage
function getGoogleAuthMeta() {
  try {
    const raw = localStorage.getItem(GOOGLE_AUTH_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        clientId: parsed.clientId || DEFAULT_GOOGLE_CLIENT_ID,
        googleSub: parsed.googleSub || '',
        googleEmail: parsed.googleEmail || '',
        googleName: parsed.googleName || ''
      };
    }
  } catch (e) {
    // Ignore storage errors
  }
  return {
    clientId: DEFAULT_GOOGLE_CLIENT_ID,
    googleSub: '',
    googleEmail: '',
    googleName: ''
  };
}

function saveGoogleAuthMeta(meta) {
  try {
    localStorage.setItem(GOOGLE_AUTH_META_KEY, JSON.stringify(meta));
  } catch (e) {
    // Ignore storage errors
  }
}

// Active storage key isolates data per Google account if signed in, or uses default local profile
function getActiveStorageKey() {
  const meta = getGoogleAuthMeta();
  if (meta.googleSub) {
    return `${BASE_STORAGE_KEY}_google_${meta.googleSub}`;
  }
  return BASE_STORAGE_KEY;
}

// Decode JWT payload from Google Identity Services credential
function parseJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

// Detect name from URL query (?user= or ?name=)
function detectUrlUserName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramName = params.get('user') || params.get('name') || params.get('displayName');
    if (paramName && paramName.trim()) {
      return paramName.trim();
    }
  } catch (e) {
    // Ignore URL parsing errors
  }
  return '';
}

function formatHeaderTitle(userName) {
  const clean = (userName || '').trim();
  return clean ? `${clean}'s CCRS Tracker` : 'CCRS Tracker';
}

function updateHeaderIdentity() {
  const titleEl = document.getElementById('trackerTitle');
  const badgeTextEl = document.getElementById('accountBadgeText');
  const titleText = formatHeaderTitle(appState.userName);

  if (titleEl) {
    titleEl.textContent = titleText;
  }
  document.title = titleText;

  const meta = getGoogleAuthMeta();
  if (badgeTextEl) {
    if (meta.googleEmail) {
      badgeTextEl.textContent = (appState.userName && appState.userName.trim())
        ? `${appState.userName.trim()} (Google)`
        : meta.googleEmail;
    } else {
      badgeTextEl.textContent = (appState.userName && appState.userName.trim())
        ? appState.userName.trim()
        : 'Set Name / Sign In';
    }
  }
}

function refreshProfileModalAuthUI() {
  const meta = getGoogleAuthMeta();
  const statusBadge = document.getElementById('googleAuthStatusBadge');
  const signedInBox = document.getElementById('googleSignedInBox');
  const accountNameEl = document.getElementById('googleAccountName');
  const accountEmailEl = document.getElementById('googleAccountEmail');
  const storageDisplay = document.getElementById('syncUserIdDisplay');
  const clientIdInput = document.getElementById('googleClientIdInput');
  const hintEl = document.getElementById('googleClientIdHint');

  if (clientIdInput && !clientIdInput.value && meta.clientId) {
    clientIdInput.value = meta.clientId;
  }

  if (meta.googleSub) {
    if (statusBadge) {
      statusBadge.textContent = 'Google Signed In';
      statusBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800';
    }
    if (signedInBox) signedInBox.classList.remove('hidden');
    if (accountNameEl) accountNameEl.textContent = meta.googleName || 'Google User';
    if (accountEmailEl) accountEmailEl.textContent = meta.googleEmail || '';
    if (storageDisplay) storageDisplay.textContent = `Google Profile (${meta.googleEmail || meta.googleSub})`;
  } else {
    if (statusBadge) {
      statusBadge.textContent = 'Local Mode';
      statusBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600';
    }
    if (signedInBox) signedInBox.classList.add('hidden');
    if (storageDisplay) storageDisplay.textContent = 'Local Browser Profile (No Sign-In)';
  }

  if (hintEl) {
    hintEl.classList.toggle('hidden', Boolean(meta.clientId));
  }
}

// Initialize Google Identity Services button when a Client ID is present
function initGoogleSignInButton() {
  const meta = getGoogleAuthMeta();
  const btnContainer = document.getElementById('g_id_signin_btn');
  if (!btnContainer) return;

  btnContainer.innerHTML = '';
  if (!meta.clientId) return;

  if (window.google && window.google.accounts && window.google.accounts.id) {
    window.google.accounts.id.initialize({
      client_id: meta.clientId,
      callback: handleGoogleCredentialResponse
    });
    window.google.accounts.id.renderButton(btnContainer, {
      theme: 'outline',
      size: 'medium',
      shape: 'pill',
      text: 'signin_with'
    });
  }
}

function handleGoogleCredentialResponse(response) {
  if (!response || !response.credential) return;
  const payload = parseJwtPayload(response.credential);
  if (!payload || !payload.sub) {
    showToast('Could not verify Google account');
    return;
  }

  const prevMeta = getGoogleAuthMeta();
  const firstName = payload.given_name || (payload.name ? payload.name.split(' ')[0] : '');
  const updatedMeta = {
    clientId: prevMeta.clientId,
    googleSub: payload.sub,
    googleEmail: payload.email || '',
    googleName: payload.name || firstName
  };
  saveGoogleAuthMeta(updatedMeta);

  // Load existing Google-scoped state if present, otherwise carry over current numbers
  const profileKey = getActiveStorageKey();
  const existingProfileRaw = localStorage.getItem(profileKey);
  if (existingProfileRaw) {
    appState = loadInitialState();
    if (!appState.userName && firstName) {
      appState.userName = firstName;
    }
  } else if (firstName) {
    appState.userName = firstName;
  }

  const displayNameInput = document.getElementById('displayNameInput');
  if (displayNameInput) displayNameInput.value = appState.userName || '';

  updateHeaderIdentity();
  populateShiftsDropdown(appState.month);
  renderTable();
  updateSummaryViews();
  refreshProfileModalAuthUI();
  saveState();
  showToast(`Signed in as ${updatedMeta.googleName || updatedMeta.googleEmail}`);
}

// Returns current YYYY-MM string
function getCurrentMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

// Returns number of days in a YYYY-MM month
function getDaysInMonth(monthStr) {
  if (!monthStr || !monthStr.includes('-')) return 31;
  const [yearStr, monthNumStr] = monthStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthNumStr, 10);
  if (isNaN(year) || isNaN(month)) return 31;
  return new Date(year, month, 0).getDate();
}

// Returns calendar days left in the selected month (inclusive of today if current month)
function getDaysLeftInMonth(monthStr) {
  const totalDays = getDaysInMonth(monthStr);
  if (!monthStr || !monthStr.includes('-')) return totalDays;

  const [yearStr, monthNumStr] = monthStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthNumStr, 10);
  if (isNaN(year) || isNaN(month)) return totalDays;

  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;

  if (year === curYear && month === curMonth) {
    return Math.max(1, totalDays - now.getDate() + 1);
  }
  if (year < curYear || (year === curYear && month < curMonth)) {
    return 1;
  }
  return totalDays;
}

// Load saved state from localStorage if available
function loadInitialState() {
  const defaultMonth = getCurrentMonthStr();
  const meta = getGoogleAuthMeta();
  const defaultGoogleFirstName = meta.googleName ? meta.googleName.split(' ')[0] : '';

  const baseState = {
    userName: detectUrlUserName() || defaultGoogleFirstName,
    month: defaultMonth,
    shiftsLeft: String(getDaysLeftInMonth(defaultMonth)),
    metrics: JSON.parse(JSON.stringify(DEFAULT_METRICS))
  };

  try {
    const raw = localStorage.getItem(getActiveStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      const urlName = detectUrlUserName();
      if (urlName) {
        baseState.userName = urlName;
      } else if (typeof parsed.userName === 'string' && parsed.userName.trim()) {
        baseState.userName = parsed.userName.trim();
      }
      if (parsed.month) baseState.month = parsed.month;
      if (parsed.shiftsLeft) baseState.shiftsLeft = String(parsed.shiftsLeft);
      if (Array.isArray(parsed.metrics) && parsed.metrics.length === 3) {
        baseState.metrics = parsed.metrics.map((m, i) => ({
          ...DEFAULT_METRICS[i],
          ...m
        }));
      }
    }
  } catch (err) {
    console.warn('Unable to read localStorage:', err);
  }

  return baseState;
}

// Application State
let appState = loadInitialState();
let saveTimeout = null;
let toastTimeout = null;

// Save state cleanly to localStorage without touching active input focus
function saveState() {
  const indicator = document.getElementById('saveIndicator');
  if (indicator) {
    indicator.classList.remove('opacity-0');
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      indicator.classList.add('opacity-0');
    }, 1200);
  }

  try {
    const payload = {
      userName: appState.userName || '',
      month: appState.month,
      shiftsLeft: appState.shiftsLeft,
      metrics: appState.metrics,
      updatedAt: Date.now()
    };
    localStorage.setItem(getActiveStorageKey(), JSON.stringify(payload));
  } catch (err) {
    console.warn('Unable to save to localStorage:', err);
  }
}

// Show non-blocking notification toast
function showToast(message) {
  const toastBox = document.getElementById('toastBox');
  const toastMessage = document.getElementById('toastMessage');
  if (!toastBox || !toastMessage) return;

  toastMessage.textContent = message;
  toastBox.classList.remove('translate-y-16', 'opacity-0');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastBox.classList.add('translate-y-16', 'opacity-0');
  }, 2400);
}

// Format dollar amounts cleanly
function formatCurrency(val) {
  const num = isNaN(val) || !isFinite(val) ? 0 : val;
  return num.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Escape HTML for safe attribute/text rendering
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Populate Shifts Left dropdown based on days remaining in selected month
function populateShiftsDropdown(monthStr) {
  const select = document.getElementById('shiftsLeftInput');
  if (!select) return;

  const maxDaysLeft = getDaysLeftInMonth(monthStr);
  let currentVal = parseInt(appState.shiftsLeft, 10);
  if (isNaN(currentVal) || currentVal < 1) {
    currentVal = maxDaysLeft;
  } else if (currentVal > maxDaysLeft) {
    currentVal = maxDaysLeft;
  }
  appState.shiftsLeft = String(currentVal);

  let optionsHtml = '';
  for (let d = maxDaysLeft; d >= 1; d--) {
    optionsHtml += `<option value="${d}" ${d === currentVal ? 'selected' : ''}>${d}</option>`;
  }
  select.innerHTML = optionsHtml;
}

// Dynamic midpoint color scale for payouts
function getPayoutColor(amount, greenThreshold) {
  if (amount <= 0) return '#f87171';
  if (amount >= greenThreshold) return '#4ade80';
  const ratio = Math.min(1, Math.max(0, amount / greenThreshold));
  const hue = Math.round(25 + ratio * 27);
  return `hsl(${hue}, 95%, 63%)`;
}

// Very light tinted card background & border matching payout progress on dark parent card
function getPayoutCardTint(amount, greenThreshold) {
  if (amount <= 0) {
    return {
      bg: 'rgba(248, 113, 113, 0.14)',
      border: 'rgba(248, 113, 113, 0.35)'
    };
  }
  if (amount >= greenThreshold) {
    return {
      bg: 'rgba(74, 222, 128, 0.14)',
      border: 'rgba(74, 222, 128, 0.35)'
    };
  }
  const ratio = Math.min(1, Math.max(0, amount / greenThreshold));
  const hue = Math.round(25 + ratio * 27);
  return {
    bg: `hsla(${hue}, 95%, 65%, 0.15)`,
    border: `hsla(${hue}, 95%, 65%, 0.38)`
  };
}

// Core calculation logic for a single component
function calculateComponentMetrics(metric, index, shiftsLeft) {
  const target = Math.max(0, parseFloat(metric.target) || 0);
  const progress = Math.max(0, parseFloat(metric.progress) || 0);
  const incentive = Math.max(0, parseFloat(metric.incentive) || 0);

  const gatePct = index === 0 ? 0.75 : 0.50;
  const pctOfTarget = target > 0 ? progress / target : 0;

  let payoutMultiplier = 0;
  if (target > 0) {
    if (index === 0) {
      if (pctOfTarget < 0.75) {
        payoutMultiplier = 0;
      } else if (pctOfTarget <= 1.0) {
        payoutMultiplier = (pctOfTarget - 0.75) * 4;
      } else if (pctOfTarget <= 2.0) {
        payoutMultiplier = 1.0 + (pctOfTarget - 1.0) * 2;
      } else {
        payoutMultiplier = 3.0 + (pctOfTarget - 2.0) * 1;
      }
    } else {
      if (pctOfTarget < 0.50) {
        payoutMultiplier = 0;
      } else if (pctOfTarget <= 1.25) {
        payoutMultiplier = (pctOfTarget - 0.50) * 2;
      } else {
        payoutMultiplier = 1.50 + (pctOfTarget - 1.25) * 1;
      }
    }
  }

  const payout = incentive * payoutMultiplier;

  const tierPcts = index === 0 ? [0.75, 1.0, 1.25] : [0.50, 1.0, 1.25];
  const milestoneGaps = tierPcts.map((tierPct) => {
    const goalDollars = target * tierPct;
    const gapDollars = Math.max(0, goalDollars - progress);
    const perShift = shiftsLeft > 0 ? gapDollars / shiftsLeft : gapDollars;
    return {
      pctLabel: `${Math.round(tierPct * 100)}%`,
      goalDollars,
      gapDollars,
      perShift,
      reached: target > 0 && progress >= goalDollars
    };
  });

  const nextUnmet = milestoneGaps.find((m) => !m.reached) || milestoneGaps[milestoneGaps.length - 1];

  return {
    target,
    progress,
    incentive,
    gatePct,
    pctOfTarget,
    payoutMultiplier,
    payout,
    milestoneGaps,
    nextMilestoneLabel: nextUnmet.pctLabel,
    milestoneGoalDollars: nextUnmet.goalDollars,
    gapToMilestone: nextUnmet.gapDollars,
    perShiftPace: nextUnmet.perShift
  };
}

// Render Section 1 Component Sections
function renderTable() {
  const container = document.getElementById('trackerTableBody');
  if (!container) return;

  container.innerHTML = appState.metrics.map((metric, idx) => {
    const displayName = (metric.name && metric.name.trim()) ? metric.name.trim() : `Component ${idx + 1}`;
    return `
      <div class="bg-white">
        <div class="px-4 sm:px-6 py-2.5 bg-neutral-100/90 border-b border-neutral-200 flex items-center justify-between">
          <h3 class="text-xs sm:text-sm font-black uppercase tracking-wider text-neutral-900 select-none">
            ${escapeHtml(displayName)}
          </h3>
        </div>

        <div class="p-4 sm:px-6 sm:py-4 grid grid-cols-2 gap-3 sm:gap-6">
          <div>
            <label class="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-500 mb-1.5">
              Monthly Target
            </label>
            <div class="relative flex items-center">
              <span class="absolute left-3 text-neutral-400 font-bold text-xs pointer-events-none">$</span>
              <input
                type="number"
                step="any"
                min="0"
                data-idx="${idx}"
                data-field="target"
                tabindex="${idx + 1}"
                value="${escapeHtml(metric.target)}"
                enterkeyhint="next"
                inputmode="decimal"
                aria-label="${escapeHtml(displayName)} Monthly Target"
                class="metric-input w-full pl-6 pr-3 py-2 text-sm font-bold text-neutral-900 bg-neutral-100/80 hover:bg-neutral-100 focus:bg-white border border-neutral-200 focus:border-[#CD040B] rounded-xl outline-none transition"
              />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-500 mb-1.5">
              Current Progress
            </label>
            <div class="relative flex items-center">
              <span class="absolute left-3 text-neutral-400 font-bold text-xs pointer-events-none">$</span>
              <input
                type="number"
                step="any"
                min="0"
                data-idx="${idx}"
                data-field="progress"
                tabindex="${idx + 4}"
                value="${escapeHtml(metric.progress)}"
                enterkeyhint="next"
                inputmode="decimal"
                aria-label="${escapeHtml(displayName)} Current Progress"
                class="metric-input w-full pl-6 pr-3 py-2 text-sm font-extrabold text-black bg-red-50/40 hover:bg-red-50/70 focus:bg-white border border-red-200/80 focus:border-[#CD040B] rounded-xl outline-none transition"
              />
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Render Section 2 & Section 3
function updateSummaryViews() {
  const shiftsLeft = Math.max(1, parseInt(appState.shiftsLeft, 10) || 1);
  const calculated = appState.metrics.map((m, idx) => ({
    metric: m,
    idx,
    displayName: (m.name && m.name.trim()) ? m.name.trim() : `Component ${idx + 1}`,
    calc: calculateComponentMetrics(m, idx, shiftsLeft)
  }));

  const totalPayout = calculated.reduce((sum, item) => sum + item.calc.payout, 0);
  const totalPayoutColor = getPayoutColor(totalPayout, 1500);

  const totalPayoutEl = document.getElementById('totalPayoutCard');
  if (totalPayoutEl) {
    const componentStripHtml = calculated.map((item) => {
      const greenThreshold = item.idx === 0 ? 900 : 300;
      const compColor = getPayoutColor(item.calc.payout, greenThreshold);
      const cardTint = getPayoutCardTint(item.calc.payout, greenThreshold);
      const pctDisplay = (item.calc.pctOfTarget * 100).toFixed(1);

      return `
        <div class="border rounded-xl p-2.5 sm:p-4 flex flex-col items-center justify-between text-center min-w-0 transition-colors duration-200" style="background-color: ${cardTint.bg}; border-color: ${cardTint.border};">
          <div class="flex flex-col items-center justify-center gap-1 mb-1.5 w-full">
            <span class="text-[11px] sm:text-sm font-bold text-neutral-100 truncate max-w-full" title="${escapeHtml(item.displayName)}">
              ${escapeHtml(item.displayName)}
            </span>
            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded tabular-nums text-neutral-900" style="background-color: ${compColor};">
              ${pctDisplay}%
            </span>
          </div>
          <div class="text-base sm:text-2xl font-black tracking-tight tabular-nums truncate w-full text-center" style="color: ${compColor};">
            ${formatCurrency(item.calc.payout)}
          </div>
        </div>
      `;
    }).join('');

    totalPayoutEl.innerHTML = `
      <div class="bg-black text-white rounded-2xl p-5 sm:p-6 shadow-md border border-neutral-800">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <p class="text-[11px] font-extrabold uppercase tracking-widest text-neutral-400">
              Estimated Total Payout
            </p>
            <div class="text-3xl sm:text-5xl font-black tracking-tight mt-1 tabular-nums" style="color: ${totalPayoutColor};">
              ${formatCurrency(totalPayout)}
            </div>
          </div>
          <div class="text-xs text-neutral-400 font-medium">
            ${shiftsLeft} ${shiftsLeft === 1 ? 'shift' : 'shifts'} remaining in ${escapeHtml(appState.month)}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 sm:gap-3.5 pt-4 border-t border-neutral-800/90">
          ${componentStripHtml}
        </div>
      </div>
    `;
  }

  const gapCardsEl = document.getElementById('gapCards');
  if (gapCardsEl) {
    gapCardsEl.innerHTML = calculated.map((item) => {
      const { calc, idx, displayName } = item;

      let cardSurfaceClasses = 'bg-red-100 border-red-300';
      let dividerBorderClass = 'border-red-300/80';

      if (calc.pctOfTarget >= 1.0 && calc.target > 0) {
        cardSurfaceClasses = 'bg-emerald-100 border-emerald-300';
        dividerBorderClass = 'border-emerald-300/80';
      } else if (calc.pctOfTarget >= calc.gatePct && calc.target > 0) {
        cardSurfaceClasses = 'bg-amber-100 border-amber-300';
        dividerBorderClass = 'border-amber-300/80';
      }

      const allMilestonesReached = calc.milestoneGaps.every((m) => m.reached);

      return `
        <div class="${cardSurfaceClasses} rounded-2xl p-3 sm:p-5 shadow-sm border flex flex-col justify-between transition-colors duration-200">
          <div>
            <div class="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#CD040B]">
              Component ${idx + 1}
            </div>
            <div class="text-xs sm:text-sm font-bold text-neutral-900 truncate mt-0.5 pb-2.5 border-b ${dividerBorderClass}" title="${escapeHtml(displayName)}">
              ${escapeHtml(displayName)}
            </div>

            <div class="mt-3">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider ${allMilestonesReached ? 'text-emerald-700' : 'text-neutral-700'}">
                  ${allMilestonesReached ? '125% Goal' : `To ${calc.nextMilestoneLabel} Target`}
                </span>
                <span class="text-[10px] font-semibold text-neutral-500 tabular-nums">
                  ${formatCurrency(calc.milestoneGoalDollars)}
                </span>
              </div>

              <div class="text-lg sm:text-2xl font-black tracking-tight tabular-nums mt-1 ${allMilestonesReached ? 'text-emerald-700' : 'text-black'}">
                ${allMilestonesReached ? '$0.00' : formatCurrency(calc.gapToMilestone)}
              </div>

              <div class="text-[11px] sm:text-xs font-extrabold tabular-nums mt-1 ${allMilestonesReached ? 'text-emerald-700' : 'text-[#CD040B]'}">
                ${allMilestonesReached ? 'All Milestones Reached' : `${formatCurrency(calc.perShiftPace)} / shift`}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
}

// Copy text summary to clipboard
function copyReportToClipboard() {
  const shiftsLeft = Math.max(1, parseInt(appState.shiftsLeft, 10) || 1);
  const calculated = appState.metrics.map((m, idx) => ({
    displayName: (m.name && m.name.trim()) ? m.name.trim() : `Component ${idx + 1}`,
    calc: calculateComponentMetrics(m, idx, shiftsLeft)
  }));
  const totalPayout = calculated.reduce((sum, item) => sum + item.calc.payout, 0);
  const headerTitle = formatHeaderTitle(appState.userName);

  const lines = [
    `${headerTitle} (${appState.month}) — ${shiftsLeft} Shift${shiftsLeft === 1 ? '' : 's'} Left`,
    `Estimated Total Payout: ${formatCurrency(totalPayout)}`,
    `----------------------------------------`,
    ...calculated.map(({ displayName, calc }) => {
      const pct = (calc.pctOfTarget * 100).toFixed(1);
      const gapsSummary = calc.milestoneGaps
        .map((g) => `${g.pctLabel}: ${formatCurrency(g.gapDollars)}`)
        .join(', ');
      return `${displayName}: ${formatCurrency(calc.progress)} / ${formatCurrency(calc.target)} (${pct}%) | Payout: ${formatCurrency(calc.payout)} | Gaps [${gapsSummary}]`;
    })
  ];

  const text = lines.join('\n');
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand('copy');
    showToast('Report copied to clipboard');
  } catch (err) {
    showToast('Unable to copy report');
  } finally {
    document.body.removeChild(textarea);
  }
}

// Bind interactive event listeners
function bindEvents() {
  const monthSelector = document.getElementById('monthSelector');
  const shiftsSelect = document.getElementById('shiftsLeftInput');
  const tbody = document.getElementById('trackerTableBody');
  const copyBtn = document.getElementById('copySummaryBtn');
  const resetBtn = document.getElementById('resetProgressBtn');

  if (monthSelector) {
    monthSelector.value = appState.month;
    monthSelector.addEventListener('change', (e) => {
      appState.month = e.target.value || getCurrentMonthStr();
      appState.shiftsLeft = String(getDaysLeftInMonth(appState.month));
      populateShiftsDropdown(appState.month);
      updateSummaryViews();
      saveState();
      showToast(`Updated month to ${appState.month}`);
    });
  }

  if (shiftsSelect) {
    shiftsSelect.addEventListener('change', (e) => {
      appState.shiftsLeft = e.target.value;
      updateSummaryViews();
      saveState();
    });
  }

  if (tbody) {
    const handleTableInput = (e) => {
      const target = e.target;
      if (!target.classList.contains('metric-input')) return;
      const idx = parseInt(target.dataset.idx, 10);
      const field = target.dataset.field;
      if (isNaN(idx) || !field || !appState.metrics[idx]) return;

      appState.metrics[idx][field] = target.value;
      updateSummaryViews();
      saveState();
    };

    tbody.addEventListener('input', handleTableInput);
    tbody.addEventListener('keyup', handleTableInput);
    tbody.addEventListener('change', handleTableInput);

    const handleEnterAdvance = (e) => {
      if (e.key !== 'Enter' && e.keyCode !== 13) return;
      const target = e.target;
      if (!target.classList.contains('metric-input')) return;

      e.preventDefault();
      e.stopPropagation();
      const idx = parseInt(target.dataset.idx, 10);
      const field = target.dataset.field;
      const totalItems = appState.metrics.length;

      let nextField = field;
      let nextIdx = idx + 1;

      if (field === 'target' && nextIdx >= totalItems) {
        nextField = 'progress';
        nextIdx = 0;
      } else if (field === 'progress' && nextIdx >= totalItems) {
        nextField = 'target';
        nextIdx = 0;
      }

      const nextInput = tbody.querySelector(`.metric-input[data-field="${nextField}"][data-idx="${nextIdx}"]`);
      if (nextInput) {
        nextInput.focus({ preventScroll: true });
        try {
          nextInput.select();
        } catch (err) {
          // Ignore selection errors on certain mobile inputs
        }
      }
    };

    tbody.addEventListener('keydown', handleEnterAdvance);
    tbody.addEventListener('keypress', handleEnterAdvance);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', copyReportToClipboard);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      appState.metrics = appState.metrics.map((m) => ({
        ...m,
        progress: '0'
      }));
      renderTable();
      updateSummaryViews();
      saveState();
      showToast('Current progress reset to $0');
    });
  }

  // Profile / Name Modal Controls
  const accountBadgeBtn = document.getElementById('accountBadgeBtn');
  const profileModal = document.getElementById('profileModal');
  const closeProfileModalBtn = document.getElementById('closeProfileModalBtn');
  const cancelProfileBtn = document.getElementById('cancelProfileBtn');
  const saveProfileBtn = document.getElementById('saveProfileBtn');
  const displayNameInput = document.getElementById('displayNameInput');
  const googleSignOutBtn = document.getElementById('googleSignOutBtn');
  const saveGoogleClientIdBtn = document.getElementById('saveGoogleClientIdBtn');
  const googleClientIdInput = document.getElementById('googleClientIdInput');

  const openProfileModal = () => {
    if (!profileModal) return;
    if (displayNameInput) displayNameInput.value = appState.userName || '';
    refreshProfileModalAuthUI();
    initGoogleSignInButton();
    profileModal.classList.remove('hidden');
    profileModal.classList.add('flex');
    if (displayNameInput) displayNameInput.focus();
  };

  const closeProfileModal = () => {
    if (!profileModal) return;
    profileModal.classList.add('hidden');
    profileModal.classList.remove('flex');
  };

  if (accountBadgeBtn) accountBadgeBtn.addEventListener('click', openProfileModal);
  if (closeProfileModalBtn) closeProfileModalBtn.addEventListener('click', closeProfileModal);
  if (cancelProfileBtn) cancelProfileBtn.addEventListener('click', closeProfileModal);

  if (saveGoogleClientIdBtn) {
    saveGoogleClientIdBtn.addEventListener('click', () => {
      const newClientId = googleClientIdInput ? googleClientIdInput.value.trim() : '';
      const meta = getGoogleAuthMeta();
      saveGoogleAuthMeta({ ...meta, clientId: newClientId });
      refreshProfileModalAuthUI();
      initGoogleSignInButton();
      showToast(newClientId ? 'Google Client ID applied' : 'Google Client ID cleared');
    });
  }

  if (googleSignOutBtn) {
    googleSignOutBtn.addEventListener('click', () => {
      const meta = getGoogleAuthMeta();
      saveGoogleAuthMeta({
        clientId: meta.clientId,
        googleSub: '',
        googleEmail: '',
        googleName: ''
      });
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.disableAutoSelect();
      }
      appState = loadInitialState();
      if (displayNameInput) displayNameInput.value = appState.userName || '';
      updateHeaderIdentity();
      populateShiftsDropdown(appState.month);
      renderTable();
      updateSummaryViews();
      refreshProfileModalAuthUI();
      initGoogleSignInButton();
      showToast('Signed out — switched to local storage');
    });
  }

  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
      const newName = displayNameInput ? displayNameInput.value.trim() : '';
      appState.userName = newName;
      updateHeaderIdentity();
      saveState();
      closeProfileModal();
      showToast(newName ? `Updated header for ${newName}` : 'Header reset to default');
    });
  }

  if (displayNameInput) {
    displayNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && saveProfileBtn) {
        saveProfileBtn.click();
      }
    });
  }
}

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
  updateHeaderIdentity();
  populateShiftsDropdown(appState.month);
  renderTable();
  updateSummaryViews();
  bindEvents();
});