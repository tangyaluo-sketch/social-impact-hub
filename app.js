(function () {
  const BASE_EVENTS = window.SOCIAL_EVENTS || [];
  const UNDERGROUND_CURRENTS = window.UNDERGROUND_CURRENTS || [];
  const TRACKS = window.MAJOR_TRACKS || [];
  const CASES = window.ADMIT_CASES || [];
  const ECO = window.ECOSYSTEM_DATA || { pitfalls: [], outlets: [], directory: [], theories: [], sops: [], safety: [] };

  const CATEGORIES = [
    { id: 'all', label: '全部议题' },
    { id: 'tech_society', label: '🤖 AI·科技·消费热议' },
    { id: 'animal', label: '🐾 动物生命与反虐待' },
    { id: 'women', label: '♀️ 女性生存与性别' },
    { id: 'youth', label: '🎒 青少年/教育/校园' },
    { id: 'labor', label: '🛠️ 劳工/社保/基层民生' },
    { id: 'safety', label: '⚠️ 突发事故与食安治安' },
    { id: 'eco', label: '🌿 生态气候与能源争议' },
    { id: 'global_crisis', label: '🌍 全球政治·战区·社会运动' }
  ];
  const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label]));

  const SCALE_META = {
    major: { label: '🏔️ 大事件', badgeCls: 'badge-major', full: '🏔️ 国家级/全球震荡大事件' },
    medium: { label: '🏘️ 中事件', badgeCls: 'badge-medium', full: '🏘️ 区域/行业集中争议中事件' },
    micro: { label: '🔍 小事件', badgeCls: 'badge-micro', full: '🔍 社区/个案微观切口小事件' }
  };
  function getScaleMeta(ev) { return SCALE_META[ev.scale] || SCALE_META.medium; }
  function getVisMeta(ev) {
    if (ev.vis === 'viral') return { icon: '💥', short: '💥 沸腾热搜', full: '💥 全网沸腾热搜焦点', badgeCls: 'badge-viral', pillCls: 'event-pill-viral' };
    if (ev.vis === 'restricted') return { icon: '🔇', short: '🔇 受限/低曝光', full: '🔇 受限 / 低曝光 / 信息封锁', badgeCls: 'badge-restricted', pillCls: 'event-pill-restricted' };
    return { icon: '🔥', short: '🔥 公共焦点', full: '🔥 公共新闻焦点', badgeCls: 'badge-public', pillCls: 'event-pill-public' };
  }

  const SCHOOLS = [
    { id: 'all', label: '全部项目 (SSHI + 哈耶普斯麻)' },
    { id: 'SSHI', label: '🎓 SSHI 斯坦福人文夏校' },
    { id: 'Harvard', label: '🏛️ Harvard 哈佛' },
    { id: 'Yale', label: '🏛️ Yale 耶鲁' },
    { id: 'Princeton', label: '🏛️ Princeton 普林斯顿' },
    { id: 'Stanford', label: '🌲 Stanford 斯坦福本科' },
    { id: 'MIT', label: '⚙️ MIT 麻省理工' }
  ];

  const PROVINCES = [
    "广东", "北京", "上海", "四川", "江苏", "浙江", "河南", "山东", "湖北", "湖南",
    "陕西", "重庆", "河北", "山西", "广西", "江西", "安徽", "福建", "辽宁", "黑龙江",
    "吉林", "云南", "贵州", "甘肃", "内蒙古", "青海", "西藏", "新疆", "海南", "宁夏",
    "天津", "香港", "台湾", "全国性议题"
  ];
  const GLOBAL_ZONES = [
    "北美（美/加）", "欧洲与俄乌", "东亚与澳新（日/韩/澳）", "东南亚与南亚", "中东与伊朗", "拉美与加勒比", "非洲与断网战区", "阿富汗专项", "全球跨国议题"
  ];

  // Theme Init
  try {
    const t = localStorage.getItem('atlas_theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('atlas_theme', isDark ? 'dark' : 'light'); } catch (e) {}
  }
  document.getElementById('themeToggleMobile').addEventListener('click', toggleTheme);
  document.getElementById('themeToggleDesktop').addEventListener('click', toggleTheme);

  // Persistent User Data (Saved IDs, Research Notes, Custom Events)
  let savedEvs = new Set();
  let savedCases = new Set();
  let notesMap = {};      // { key: { title, text, updatedAt } }
  let customEvents = [];  // user-added events

  try {
    const re = localStorage.getItem('atlas_saved_evs_v1');
    if (re) savedEvs = new Set(JSON.parse(re));
    const rc = localStorage.getItem('atlas_saved_cases_v1');
    if (rc) savedCases = new Set(JSON.parse(rc));
    const rn = localStorage.getItem('atlas_notes_v2');
    if (rn) notesMap = JSON.parse(rn) || {};
    const rce = localStorage.getItem('atlas_custom_events_v2');
    if (rce) customEvents = JSON.parse(rce) || [];
  } catch (e) {}

  function persistAll() {
    try {
      localStorage.setItem('atlas_saved_evs_v1', JSON.stringify([...savedEvs]));
      localStorage.setItem('atlas_saved_cases_v1', JSON.stringify([...savedCases]));
      localStorage.setItem('atlas_notes_v2', JSON.stringify(notesMap));
      localStorage.setItem('atlas_custom_events_v2', JSON.stringify(customEvents));
    } catch (e) {}
    const noteCnt = Object.keys(notesMap).filter(k => notesMap[k] && notesMap[k].text && notesMap[k].text.trim()).length;
    document.getElementById('navSavedCount').textContent = savedEvs.size + savedCases.size + noteCnt + customEvents.length;
  }

  function getAllEvents() {
    return [...BASE_EVENTS, ...customEvents];
  }

  function getDynamicMonths() {
    const baseKeys = [
      '2025-09', '2025-10', '2025-11', '2025-12',
      '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06',
      '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'
    ];
    const keySet = new Set(baseKeys);
    getAllEvents().forEach(e => { if (e.month) keySet.add(e.month); });
    return [...keySet].sort().map(k => {
      const [y, m] = k.split('-').map(Number);
      return { key: k, year: y, month: m, label: `${y}年${m}月`, short: `${String(y).slice(2)}.${String(m).padStart(2, '0')}` };
    });
  }

  function autoGeoTag(loc, title, region) {
    const txt = (loc || '') + ' ' + (title || '');
    if (region === 'domestic') {
      const found = PROVINCES.filter(p => p !== '全国性议题' && txt.includes(p));
      return found.length ? found : ['全国性议题'];
    } else {
      if (txt.includes('阿富汗')) return ['阿富汗专项'];
      if (/美国|全美|纽约|加州|华盛顿|加拿大|多伦多|卡尔加里/.test(txt)) return ['北美（美/加）'];
      if (/英国|法国|德国|意大利|西班牙|瑞士|比利时|塞尔维亚|欧洲|乌克兰/.test(txt)) return ['欧洲与俄乌'];
      if (/日本|东京|韩国|首尔|澳大利亚|悉尼|墨尔本/.test(txt)) return ['东亚与澳新（日/韩/澳）'];
      if (/印度|尼泊尔|孟加拉|印尼|缅甸|泰国|菲律宾/.test(txt)) return ['东南亚与南亚'];
      if (/伊朗|加沙|以色列|黎巴嫩|土耳其|中东/.test(txt)) return ['中东与伊朗'];
      if (/墨西哥|巴西|阿根廷|委内瑞拉|秘鲁|海地/.test(txt)) return ['拉美与加勒比'];
      if (/苏丹|刚果|尼日利亚|南非|肯尼亚|非洲/.test(txt)) return ['非洲与断网战区'];
      return ['全球跨国议题'];
    }
  }

  // Default selected event: Nov 2026 Bibi case
  let defaultEvId = BASE_EVENTS.length ? BASE_EVENTS[BASE_EVENTS.length - 1].id : '';
  for (const e of BASE_EVENTS) {
    if (e.month === '2026-11' && e.title.includes('Bibi')) { defaultEvId = e.id; break; }
  }

  let state = {
    pillar: 'events',
    evSub: 'calendar',
    admSub: 'cases',
    resSub: 'outlets',
    tkSub: 'sops',
    // Calendar & Timeline
    monthKey: '2026-11',
    selectedDay: 24,
    selectedEventId: defaultEvId,
    evCat: 'all',
    evScale: 'all',
    evVis: 'all',
    evRegion: 'all',
    evSearch: '',
    sortAsc: true,
    timelineMonth: 'all',
    // Map Radar (Module 2)
    mapScope: 'domestic',
    selectedGeo: '广东',
    // Admissions
    school: 'all',
    track: 'all',
    actType: 'all',
    caseSearch: '',
    caseLimit: 40,
    // Collider (Module 1)
    colFilter: '',
    colEventId: defaultEvId,
    colMajorId: 'sshi_special',
    // Resources
    outletType: 'all',
    dirKind: 'all',
    // SOP (Module 7)
    sopId: 'sop-01'
  };

  function escHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function matchesEv(ev) {
    if (state.evCat !== 'all' && ev.cat !== state.evCat) return false;
    if (state.evScale !== 'all' && (ev.scale || 'medium') !== state.evScale) return false;
    if (state.evVis !== 'all' && ev.vis !== state.evVis) return false;
    if (state.evRegion !== 'all' && ev.region !== state.evRegion) return false;
    if (state.evSearch.trim() !== '') {
      const q = state.evSearch.trim().toLowerCase();
      const hay = `${ev.title} ${ev.summary} ${ev.location} ${ev.action} ${ev.dateDisplay} ${(ev.geoTags || []).join(' ')} ${getScaleMeta(ev).full}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function saveNote(key, title, text) {
    if (!text || !text.trim()) {
      delete notesMap[key];
    } else {
      notesMap[key] = { title, text: text.trim(), updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') };
    }
    persistAll();
  }

  // ==========================================
  // PILLAR 1 RENDERERS
  // ==========================================
  function renderEvFilterBar() {
    const allEvs = getAllEvents();
    document.getElementById('evTotalDynamicLabel').textContent = `全库共 ${allEvs.length} 起真实事件（含自定义 ${customEvents.length} 起）`;

    const wrap = document.getElementById('evCategoryPills');
    wrap.innerHTML = CATEGORIES.map(c => {
      const cnt = c.id === 'all' ? allEvs.length : allEvs.filter(e => e.cat === c.id).length;
      const active = state.evCat === c.id;
      return `<button data-cat="${c.id}" class="ev-cat-pill px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] text-[var(--muted-foreground)] border-[var(--card-border)] hover:text-[var(--foreground)]'}">${c.label} (${cnt})</button>`;
    }).join('');
    wrap.querySelectorAll('.ev-cat-pill').forEach(b => b.addEventListener('click', () => {
      state.evCat = b.dataset.cat;
      renderAll();
    }));

    const matched = allEvs.filter(matchesEv);
    const majCnt = matched.filter(e => (e.scale || 'medium') === 'major').length;
    const medCnt = matched.filter(e => (e.scale || 'medium') === 'medium').length;
    const micCnt = matched.filter(e => (e.scale || 'medium') === 'micro').length;
    const viralCnt = matched.filter(e => e.vis === 'viral').length;
    const resCnt = matched.filter(e => e.vis === 'restricted').length;
    const domCnt = matched.filter(e => e.region === 'domestic').length;
    const gloCnt = matched.filter(e => e.region === 'global').length;
    document.getElementById('evLiveStats').innerHTML = `
      <span>📊 当前命中：<strong class="text-[var(--foreground)]">${matched.length}</strong> / ${allEvs.length} 起</span>
      <span>🏔️ 大/中/小：<strong class="text-[var(--foreground)]">${majCnt}</strong> / <strong class="text-[var(--foreground)]">${medCnt}</strong> / <strong class="text-[var(--foreground)]">${micCnt}</strong></span>
      <span>💥 全网沸腾：<strong class="text-[#ea580c]">${viralCnt}</strong> 起</span>
      <span>🔇 受限盲区：<strong class="text-[var(--error)]">${resCnt}</strong> 起</span>
      <span>📍 国内：<strong class="text-[var(--foreground)]">${domCnt}</strong></span>
      <span>🌍 全球：<strong class="text-[var(--foreground)]">${gloCnt}</strong></span>
    `;
  }

  function renderCalendarView() {
    const months = getDynamicMonths();
    const allEvs = getAllEvents();
    let mIdx = months.findIndex(m => m.key === state.monthKey);
    if (mIdx < 0) { mIdx = months.length - 2; state.monthKey = months[mIdx].key; }

    const strip = document.getElementById('monthStrip');
    strip.innerHTML = months.map((m) => {
      const mEvents = allEvs.filter(e => e.month === m.key && matchesEv(e));
      const resCount = mEvents.filter(e => e.vis === 'restricted').length;
      const viralCount = mEvents.filter(e => e.vis === 'viral').length;
      const isCurrent = m.key === state.monthKey;
      const baseCls = isCurrent
        ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] font-bold'
        : 'bg-[var(--content)] text-[var(--foreground)] border-[var(--card-border)] hover:border-[var(--primary)]';
      return `
        <button data-mkey="${m.key}" class="month-chip rounded-lg border px-2 py-1.5 text-left transition-all ${baseCls}">
          <div class="flex items-center justify-between gap-0.5">
            <span class="text-xs font-mono">${m.short}</span>
            <span class="flex items-center gap-0.5">
              ${viralCount > 0 ? `<span class="inline-block w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-[var(--primary-foreground)]' : 'bg-[#f97316]'}"></span>` : ''}
              ${resCount > 0 ? `<span class="inline-block w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-[var(--primary-foreground)]' : 'bg-[var(--error)]'}"></span>` : ''}
            </span>
          </div>
          <div class="text-xs mt-0.5 ${isCurrent ? 'opacity-90' : 'text-[var(--muted-foreground)]'}">${mEvents.length} 起</div>
        </button>
      `;
    }).join('');
    strip.querySelectorAll('.month-chip').forEach(btn => btn.addEventListener('click', () => {
      state.monthKey = btn.dataset.mkey;
      state.selectedDay = null;
      const firstEv = allEvs.find(e => e.month === state.monthKey && matchesEv(e));
      if (firstEv) { state.selectedEventId = firstEv.id; state.selectedDay = firstEv.day; }
      renderCalendarView();
    }));

    const mObj = months[mIdx];
    const monthEvents = allEvs.filter(e => e.month === mObj.key && matchesEv(e));
    const restrictedCount = monthEvents.filter(e => e.vis === 'restricted').length;
    const viralCountM = monthEvents.filter(e => e.vis === 'viral').length;

    document.getElementById('currentMonthTitle').textContent = mObj.label;
    document.getElementById('currentMonthStats').textContent = `本月共 ${monthEvents.length} 起（💥 ${viralCountM} 起全网沸腾 · 🔇 ${restrictedCount} 起受限盲区）`;
    document.getElementById('prevMonthBtn').disabled = mIdx === 0;
    document.getElementById('prevMonthBtn').classList.toggle('opacity-40', mIdx === 0);
    document.getElementById('nextMonthBtn').disabled = mIdx === months.length - 1;
    document.getElementById('nextMonthBtn').classList.toggle('opacity-40', mIdx === months.length - 1);

    const firstWeekday = new Date(mObj.year, mObj.month - 1, 1).getDay();
    const daysInMonth = new Date(mObj.year, mObj.month, 0).getDate();
    const grid = document.getElementById('calendarGrid');
    let cellsHtml = '';

    for (let i = 0; i < firstWeekday; i++) {
      cellsHtml += `<div class="min-h-[90px] rounded-lg bg-[var(--background)] opacity-40"></div>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dayEvents = monthEvents.filter(e => e.day === d);
      const highlightCls = (state.selectedDay === d || dayEvents.some(e => e.id === state.selectedEventId))
        ? 'day-selected' : 'bg-[var(--content)] hover:border-[var(--primary)]';
      const shown = dayEvents.slice(0, 2);
      const extraCnt = dayEvents.length - shown.length;

      const pills = shown.map(ev => {
        const hasNote = notesMap[`ev:${ev.id}`] ? '📝' : '';
        const vm = getVisMeta(ev);
        return `
          <div data-evid="${ev.id}" data-day="${d}" class="cal-ev-pill cursor-pointer rounded px-1.5 py-0.5 text-xs leading-snug truncate ${vm.pillCls} hover:opacity-85" title="${escHtml(ev.title)}">
            ${vm.icon}${hasNote} ${escHtml(ev.title)}
          </div>
        `;
      }).join('');

      cellsHtml += `
        <div data-daycell="${d}" class="cal-day-cell min-h-[90px] rounded-lg border border-[var(--card-border)] p-1.5 flex flex-col gap-1 transition-colors ${dayEvents.length ? 'cursor-pointer' : ''} ${highlightCls}">
          <div class="flex items-center justify-between">
            <span class="text-xs font-mono font-semibold ${dayEvents.length ? 'text-[var(--foreground)]' : 'text-[var(--muted-foreground)]'}">${d}</span>
            ${dayEvents.length > 0 ? `<span class="text-xs px-1 rounded bg-[var(--card)] text-[var(--muted-foreground)]">${dayEvents.length}起</span>` : ''}
          </div>
          <div class="flex flex-col gap-1 overflow-hidden">
            ${pills}
            ${extraCnt > 0 ? `<div class="text-xs font-medium text-[var(--link)] px-1">+${extraCnt} 起点击查看</div>` : ''}
          </div>
        </div>
      `;
    }
    grid.innerHTML = cellsHtml;

    grid.querySelectorAll('.cal-ev-pill').forEach(el => el.addEventListener('click', e => {
      e.stopPropagation();
      state.selectedEventId = el.dataset.evid;
      state.selectedDay = parseInt(el.dataset.day, 10);
      renderCalendarView();
    }));
    grid.querySelectorAll('.cal-day-cell').forEach(cell => cell.addEventListener('click', () => {
      const d = parseInt(cell.dataset.daycell, 10);
      const dayEvents = monthEvents.filter(e => e.day === d);
      if (dayEvents.length > 0) {
        state.selectedDay = d;
        state.selectedEventId = dayEvents[0].id;
        renderCalendarView();
      } else {
        // Clicking empty date in e.g. Dec 2026 offers quick add!
        document.getElementById('newEvDate').value = `${mObj.key}-${String(d).padStart(2, '0')}`;
      }
    }));

    const fuzzyEvents = monthEvents.filter(e => !e.day);
    document.getElementById('fuzzyCount').textContent = `${fuzzyEvents.length} 起`;
    const fuzzyList = document.getElementById('monthFuzzyList');
    fuzzyList.innerHTML = fuzzyEvents.length === 0
      ? `<div class="col-span-2 text-xs text-[var(--muted-foreground)] py-1">本月暂无跨旬无具体日期事件（点击右上角「＋随手记新事件」可随时为本月录入新动态）。</div>`
      : fuzzyEvents.map(ev => {
        const vm = getVisMeta(ev);
        const sm = getScaleMeta(ev);
        return `
        <div data-evid="${ev.id}" class="fuzzy-card cursor-pointer rounded-lg border p-2.5 space-y-1 transition-all ${state.selectedEventId === ev.id ? 'border-[var(--primary)] day-selected' : 'border-[var(--card-border)] bg-[var(--content)] hover:border-[var(--primary)]'}">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-mono text-[var(--muted-foreground)]">${escHtml(ev.dateDisplay)}</span>
            <span class="flex items-center gap-1">
              <span class="${sm.badgeCls} px-1.5 py-0.5 rounded text-xs">${sm.label}</span>
              <span class="${vm.badgeCls} px-1.5 py-0.5 rounded text-xs">${vm.short}</span>
            </span>
          </div>
          <div class="text-xs font-semibold leading-snug">${escHtml(ev.title)}</div>
        </div>
      `; }).join('');
    fuzzyList.querySelectorAll('.fuzzy-card').forEach(c => c.addEventListener('click', () => {
      state.selectedDay = null;
      state.selectedEventId = c.dataset.evid;
      renderCalendarView();
    }));

    document.getElementById('monthListHeader').textContent = `📋 ${mObj.label} 全部事件逐日速览（共 ${monthEvents.length} 起）`;
    const fullList = document.getElementById('monthFullList');
    fullList.innerHTML = monthEvents.length === 0
      ? `<div class="py-4 text-xs text-[var(--muted-foreground)]">本月暂未收录事件，您可以点击右上角「＋ 随手记新事件」录入 ${mObj.label} 最新发生的社会事件！</div>`
      : monthEvents.map(ev => {
        const vm = getVisMeta(ev);
        const sm = getScaleMeta(ev);
        return `
        <div data-evid="${ev.id}" data-day="${ev.day || ''}" class="m-row cursor-pointer py-2 px-2 rounded flex items-start justify-between gap-2 transition-colors ${state.selectedEventId === ev.id ? 'bg-[var(--content)] font-semibold' : 'hover:bg-[var(--content)]'}">
          <div class="flex items-start gap-2 min-w-0">
            <span class="text-xs font-mono shrink-0 text-[var(--muted-foreground)] w-24 truncate">${escHtml(ev.dateDisplay)}</span>
            <span class="text-xs shrink-0" title="${sm.full}">${vm.icon}</span>
            <span class="text-xs shrink-0 ${sm.badgeCls} px-1 rounded">${sm.label.replace(/^[^ ]+ /, '')}</span>
            <span class="text-xs leading-snug">${escHtml(ev.title)} ${ev.isCustom ? '<span class="badge-cat px-1 rounded text-xs">自建</span>' : ''}</span>
          </div>
          <span class="text-xs shrink-0 text-[var(--muted-foreground)] hidden sm:inline">${escHtml(ev.location)}</span>
        </div>
      `; }).join('');
    fullList.querySelectorAll('.m-row').forEach(r => r.addEventListener('click', () => {
      state.selectedEventId = r.dataset.evid;
      state.selectedDay = r.dataset.day ? parseInt(r.dataset.day, 10) : null;
      renderCalendarView();
    }));

    // Detail Panel with Inline Note Editor & Collider Jump
    const panel = document.getElementById('detailPanel');
    const dayEvents = state.selectedDay ? monthEvents.filter(e => e.day === state.selectedDay) : [];
    let ev = allEvs.find(e => e.id === state.selectedEventId) || monthEvents[0] || allEvs[0];
    if (!ev) { panel.innerHTML = ''; return; }
    const isSaved = savedEvs.has(ev.id);
    const noteObj = notesMap[`ev:${ev.id}`];

    const evVm = getVisMeta(ev);
    const evSm = getScaleMeta(ev);
    const daySwitcher = dayEvents.length > 1 ? `
      <div class="pb-2.5 border-b border-[var(--card-border)] space-y-1.5">
        <div class="text-xs font-semibold text-[var(--muted-foreground)]">${mObj.month}月${state.selectedDay}日 共 ${dayEvents.length} 起事件（点击切换）：</div>
        <div class="flex flex-col gap-1">
          ${dayEvents.map(de => {
            const dvm = getVisMeta(de);
            return `
            <button data-switchid="${de.id}" class="day-sub-btn text-left px-2.5 py-1.5 rounded-lg text-xs border transition-colors truncate ${de.id === ev.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] font-semibold' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">
              ${dvm.icon} [${getScaleMeta(de).label}] ${escHtml(de.title)}
            </button>
          `; }).join('')}
        </div>
      </div>
    ` : '';

    panel.innerHTML = `
      ${daySwitcher}
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <span class="text-xs font-mono px-2 py-0.5 rounded bg-[var(--content)] border border-[var(--card-border)]">📅 ${escHtml(ev.dateDisplay)}</span>
        <div class="flex flex-wrap items-center gap-1">
          <span class="text-xs px-2 py-0.5 rounded-full font-bold ${evSm.badgeCls}">${evSm.label}</span>
          <span class="text-xs px-2 py-0.5 rounded-full font-medium ${evVm.badgeCls}">${evVm.full}</span>
        </div>
      </div>
      <h3 class="text-base font-bold leading-snug pt-1">${escHtml(ev.title)}</h3>
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <span class="badge-cat px-2 py-0.5 rounded-md">${CAT_MAP[ev.cat] || ev.cat}</span>
        <span class="px-2 py-0.5 rounded-md bg-[var(--content)] text-[var(--muted-foreground)] border border-[var(--card-border)]">📍 ${escHtml(ev.location)}</span>
      </div>
      <div class="pt-2 border-t border-[var(--card-border)] space-y-1.5">
        <div class="text-xs font-semibold text-[var(--muted-foreground)]">事件脉络与盲区还原</div>
        <p class="text-xs leading-relaxed">${escHtml(ev.summary)}</p>
      </div>
      <div class="action-box rounded-lg p-3 space-y-1">
        <div class="text-xs font-bold text-[var(--success)]">💡 普通人可挖掘的行动切口</div>
        <p class="text-xs leading-relaxed">${escHtml(ev.action)}</p>
      </div>

      <!-- Module 9: Inline Research Note -->
      <div class="pt-2 border-t border-[var(--card-border)] space-y-1.5">
        <label class="text-xs font-bold flex items-center justify-between">
          <span>📝 我的调研批注笔记</span>
          <span id="noteSaveHint" class="text-xs text-[var(--success)] font-normal">${noteObj ? '✓ 已保存' : '自动保存'}</span>
        </label>
        <textarea id="panelNoteInput" rows="2" placeholder="随手记下您的思考、待查证线索或本地可访谈对象…" class="w-full bg-[var(--content)] border border-[var(--card-border)] rounded-lg p-2 text-xs focus:outline-none focus:border-[var(--primary)]">${escHtml(noteObj ? noteObj.text : '')}</textarea>
      </div>

      <div class="pt-1 flex flex-col gap-1.5">
        <button id="sendToColliderBtn" class="w-full py-2 rounded-lg text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90">
          ⚡ 把这起事件送入「痛点×专业碰撞机」生成方案 →
        </button>
        <button id="panelSaveBtn" class="w-full py-1.5 rounded-lg text-xs font-semibold border transition-colors ${isSaved ? 'bg-[var(--secondary)] text-[var(--secondary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">
          ${isSaved ? '★ 已收藏至方案台（点击取消）' : '☆ 收藏此事件至方案台'}
        </button>
        ${ev.isCustom ? `<button id="deleteCustomEvBtn" class="w-full py-1.5 rounded-lg text-xs text-[var(--error)] border border-[var(--card-border)] hover:bg-[var(--content)]">🗑️ 删除这条自定义事件</button>` : ''}
      </div>
    `;

    document.getElementById('panelNoteInput').addEventListener('input', (e) => {
      saveNote(`ev:${ev.id}`, `[事件] ${ev.dateDisplay} ${ev.title}`, e.target.value);
      document.getElementById('noteSaveHint').textContent = '✓ 已实时保存';
    });
    document.getElementById('sendToColliderBtn').addEventListener('click', () => {
      state.colEventId = ev.id;
      state.colFilter = '';
      document.getElementById('colEvFilter').value = '';
      state.pillar = 'collider';
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.getElementById('panelSaveBtn').addEventListener('click', () => {
      if (savedEvs.has(ev.id)) savedEvs.delete(ev.id); else savedEvs.add(ev.id);
      persistAll(); renderCalendarView();
    });
    const delBtn = document.getElementById('deleteCustomEvBtn');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        customEvents = customEvents.filter(x => x.id !== ev.id);
        state.selectedEventId = defaultEvId;
        persistAll(); renderAll();
      });
    }
    panel.querySelectorAll('.day-sub-btn').forEach(b => b.addEventListener('click', () => {
      state.selectedEventId = b.dataset.switchid;
      renderCalendarView();
    }));
  }

  // MODULE 2: Geo Radar Map View
  function renderMapView() {
    const allEvs = getAllEvents().filter(matchesEv);
    document.querySelectorAll('.mapscope-btn').forEach(b => {
      const active = b.dataset.mapscope === state.mapScope;
      b.className = `mapscope-btn px-3 py-1 rounded text-xs font-medium ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)]'}`;
    });

    const listKeys = state.mapScope === 'domestic' ? PROVINCES : GLOBAL_ZONES;
    if (!listKeys.includes(state.selectedGeo)) state.selectedGeo = listKeys[0];

    const grid = document.getElementById('geoTilesGrid');
    grid.innerHTML = listKeys.map(g => {
      const cnt = allEvs.filter(e => (e.geoTags || []).includes(g)).length;
      const active = state.selectedGeo === g;
      return `
        <button data-geo="${escHtml(g)}" class="geo-tile rounded-lg border p-2 text-left transition-all ${active ? 'day-selected font-bold' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'} ${cnt === 0 && !active ? 'opacity-45' : ''}">
          <div class="text-xs truncate">${escHtml(g)}</div>
          <div class="text-xs font-mono text-[var(--muted-foreground)] mt-0.5">${cnt} 起</div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.geo-tile').forEach(b => b.addEventListener('click', () => {
      state.selectedGeo = b.dataset.geo;
      renderMapView();
    }));

    const geoEvs = allEvs.filter(e => (e.geoTags || []).includes(state.selectedGeo));
    document.getElementById('geoSelectedBanner').innerHTML = `
      <div>
        <h3 class="text-sm md:text-base font-bold">📍 ${escHtml(state.selectedGeo)} · 共匹配 ${geoEvs.length} 起真实事件</h3>
        <p class="text-xs text-[var(--muted-foreground)]">如果在您所在城市或家乡周边，可直接围绕这些已曝光痛点做回访、公共设施实测或同类隐患普法。</p>
      </div>
    `;

    const listWrap = document.getElementById('geoEventsList');
    listWrap.innerHTML = geoEvs.length === 0
      ? `<div class="col-span-2 text-xs text-[var(--muted-foreground)] py-6 text-center">当前筛选下该区域暂无事件。</div>`
      : geoEvs.map(ev => {
        const vm = getVisMeta(ev);
        const sm = getScaleMeta(ev);
        return `
        <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3.5 space-y-2 flex flex-col justify-between">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-mono font-semibold">${escHtml(ev.dateDisplay)} · ${escHtml(ev.location)}</span>
              <span class="flex items-center gap-1">
                <span class="${sm.badgeCls} px-1.5 py-0.5 rounded-full text-xs font-bold">${sm.label}</span>
                <span class="${vm.badgeCls} px-2 py-0.5 rounded-full text-xs">${vm.short}</span>
              </span>
            </div>
            <div class="text-sm font-bold">${escHtml(ev.title)}</div>
            <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escHtml(ev.summary)}</p>
          </div>
          <div class="space-y-2 pt-1">
            <div class="action-box rounded p-2 text-xs"><strong class="text-[var(--success)]">💡 在地行动切口：</strong>${escHtml(ev.action)}</div>
            <button data-coljump="${ev.id}" class="geo-col-btn w-full py-1.5 rounded-lg border border-[var(--primary)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--card)]">⚡ 用这起本地事件去碰撞我的专业方案 →</button>
          </div>
        </div>
      `; }).join('');

    listWrap.querySelectorAll('.geo-col-btn').forEach(b => b.addEventListener('click', () => {
      state.colEventId = b.dataset.coljump;
      state.pillar = 'collider';
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
  }

  function renderTimelineView() {
    const months = getDynamicMonths();
    const tlJump = document.getElementById('timelineMonthJump');
    const curVal = state.timelineMonth;
    tlJump.innerHTML = `<option value="all">显示全部月份</option>` + months.map(m => `<option value="${m.key}">仅看 ${m.label}</option>`).join('');
    tlJump.value = curVal;

    const matched = getAllEvents().filter(ev => (state.timelineMonth === 'all' || ev.month === state.timelineMonth) && matchesEv(ev));
    const resCnt = matched.filter(e => e.vis === 'restricted').length;
    const viralCnt = matched.filter(e => e.vis === 'viral').length;
    document.getElementById('timelineSummaryText').textContent = `当前展示 ${matched.length} 起（💥 ${viralCnt} 起全网沸腾 · 🔇 ${resCnt} 起受限盲区）`;

    const monthsOrder = state.sortAsc ? [...months] : [...months].reverse();
    const container = document.getElementById('timelineContainer');

    container.innerHTML = monthsOrder.map(m => {
      let mEvs = matched.filter(e => e.month === m.key);
      if (!mEvs.length) return '';
      if (!state.sortAsc) mEvs = [...mEvs].reverse();
      return `
        <section class="space-y-3">
          <div class="sticky top-16 z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] text-xs font-bold shadow-sm">
            <span>🗓️ ${m.label}</span><span>(${mEvs.length} 起)</span>
          </div>
          <div class="pl-1">
            ${mEvs.map(ev => {
              const isSaved = savedEvs.has(ev.id);
              const vm = getVisMeta(ev);
              const sm = getScaleMeta(ev);
              const dotCls = ev.vis === 'viral' ? 'bg-[#f97316]' : ev.vis === 'restricted' ? 'bg-[var(--error)]' : 'bg-[var(--primary)]';
              return `
                <div class="relative pl-6 pb-4 last:pb-0">
                  <div class="timeline-line absolute left-[7px] top-2 bottom-0 w-[2px]"></div>
                  <div class="absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 border-[var(--background)] ${dotCls}"></div>
                  <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 space-y-2 hover:border-[var(--primary)] transition-colors shadow-sm">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[var(--content)] border border-[var(--card-border)]">${escHtml(ev.dateDisplay)}</span>
                        <span class="text-xs px-2 py-0.5 rounded-full font-bold ${sm.badgeCls}">${sm.label}</span>
                        <span class="text-xs px-2 py-0.5 rounded-full font-medium ${vm.badgeCls}">${vm.short}</span>
                        <span class="badge-cat text-xs px-2 py-0.5 rounded">${CAT_MAP[ev.cat]}</span>
                        <span class="text-xs text-[var(--muted-foreground)]">📍 ${escHtml(ev.location)}</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <button data-colid="${ev.id}" class="tl-col-btn px-2 py-1 rounded text-xs text-[var(--primary)] border border-[var(--card-border)] hover:border-[var(--primary)]">⚡ 碰撞专业</button>
                        <button data-saveev="${ev.id}" class="tl-save-ev px-2.5 py-1 rounded-md text-xs font-medium border ${isSaved ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">${isSaved ? '★ 已收藏' : '☆ 收藏'}</button>
                      </div>
                    </div>
                    <h3 class="text-sm font-bold">${escHtml(ev.title)}</h3>
                    <p class="text-xs leading-relaxed text-[var(--muted-foreground)]">${escHtml(ev.summary)}</p>
                    <div class="action-box rounded-lg px-3 py-2 text-xs"><strong class="text-[var(--success)]">💡 行动切口：</strong>${escHtml(ev.action)}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    }).filter(Boolean).join('') || `<div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-center text-xs text-[var(--muted-foreground)]">暂无匹配事件。</div>`;

    container.querySelectorAll('.tl-save-ev').forEach(b => b.addEventListener('click', () => {
      if (savedEvs.has(b.dataset.saveev)) savedEvs.delete(b.dataset.saveev); else savedEvs.add(b.dataset.saveev);
      persistAll(); renderTimelineView();
    }));
    container.querySelectorAll('.tl-col-btn').forEach(b => b.addEventListener('click', () => {
      state.colEventId = b.dataset.colid;
      state.pillar = 'collider';
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
  }

  function renderUndergroundView() {
    const grid = document.getElementById('undergroundGrid');
    grid.innerHTML = UNDERGROUND_CURRENTS.map(u => {
      const isSaved = savedEvs.has(u.id);
      return `
        <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-between gap-3 shadow-sm">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="badge-restricted text-xs px-2 py-0.5 rounded-full font-medium">🔇 全周期隐秘发生</span>
              <span class="text-xs text-[var(--muted-foreground)]">${escHtml(u.tag)}</span>
            </div>
            <h3 class="text-sm md:text-base font-bold">${escHtml(u.title)}</h3>
            <p class="text-xs leading-relaxed text-[var(--muted-foreground)]">${escHtml(u.detail)}</p>
          </div>
          <div class="space-y-2">
            <div class="action-box rounded-lg p-2.5 text-xs"><strong class="text-[var(--success)]">💡 </strong>${escHtml(u.action)}</div>
            <button data-ugid="${u.id}" class="ug-save-btn w-full py-1.5 rounded-lg text-xs font-medium border ${isSaved ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">${isSaved ? '★ 已加入方案台' : '☆ 加入方案台'}</button>
          </div>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('.ug-save-btn').forEach(b => b.addEventListener('click', () => {
      if (savedEvs.has(b.dataset.ugid)) savedEvs.delete(b.dataset.ugid); else savedEvs.add(b.dataset.ugid);
      persistAll(); renderUndergroundView();
    }));
  }

  // ==========================================
  // PILLAR 2: ADMISSIONS & PITFALLS (MODULE 3)
  // ==========================================
  function matchesCaseWithoutTrack(c) {
    if (state.school !== 'all' && !(c.schools || []).includes(state.school)) return false;
    if (state.actType !== 'all' && c.activity_type !== state.actType) return false;
    if (state.caseSearch.trim() !== '') {
      const q = state.caseSearch.trim().toLowerCase();
      const hay = `${c.activity_title} ${c.major_detail} ${c.admitted_to} ${c.student_profile} ${c.what_they_did} ${c.tangible_output} ${c.how_to_replicate_with_social_events}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderAdmissionsCases() {
    const sp = document.getElementById('schoolPills');
    sp.innerHTML = SCHOOLS.map(s => {
      const cnt = s.id === 'all' ? CASES.length : CASES.filter(c => (c.schools || []).includes(s.id)).length;
      const active = state.school === s.id;
      return `<button data-sc="${s.id}" class="sc-pill px-3 py-1.5 rounded-lg border text-xs transition-colors ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] font-semibold' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">${s.label} <span class="opacity-75">(${cnt})</span></button>`;
    }).join('');
    sp.querySelectorAll('.sc-pill').forEach(b => b.addEventListener('click', () => {
      state.school = b.dataset.sc; state.caseLimit = 40; renderAdmissionsCases();
    }));

    const baseMatched = CASES.filter(matchesCaseWithoutTrack);
    document.getElementById('caseMatchedLabel').textContent = `命中 ${baseMatched.length} 例`;

    const items = [
      { id: 'all', title: '🌟 全部 14 大专业方向汇总', sub: '跨专业纵览全部 561 个真实录取活动与迁移点子', cnt: baseMatched.length },
      ...TRACKS.map(t => ({ ...t, cnt: baseMatched.filter(c => c.track_id === t.id).length }))
    ];
    const sb = document.getElementById('majorSidebar');
    sb.innerHTML = items.map(it => `
      <button data-tid="${it.id}" class="track-btn w-full text-left rounded-lg border p-2.5 transition-all ${state.track === it.id ? 'track-active font-semibold' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'} ${it.cnt === 0 && state.track !== it.id ? 'opacity-45' : ''}">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold">${it.title}</span>
          <span class="text-xs px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--card-border)] font-mono">${it.cnt}</span>
        </div>
        <div class="text-xs text-[var(--muted-foreground)] mt-0.5 leading-snug">${it.sub}</div>
      </button>
    `).join('');
    sb.querySelectorAll('.track-btn').forEach(b => b.addEventListener('click', () => {
      state.track = b.dataset.tid; state.caseLimit = 40; renderAdmissionsCases();
    }));

    const matched = baseMatched.filter(c => state.track === 'all' || c.track_id === state.track);
    const curTrackObj = state.track === 'all'
      ? { title: '🌟 全部 14 大专业方向', sub: '显示所有符合筛选条件的 SSHI 与 哈耶普斯麻 真实录取活动案例' }
      : TRACKS.find(t => t.id === state.track);

    document.getElementById('currentTrackBanner').innerHTML = `
      <div>
        <h2 class="text-sm md:text-base font-bold">${curTrackObj.title}</h2>
        <p class="text-xs text-[var(--muted-foreground)]">${curTrackObj.sub}</p>
      </div>
      <span class="text-xs px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--card-border)] font-medium">共 ${matched.length} 个案例</span>
    `;

    const slice = matched.slice(0, state.caseLimit);
    const rem = matched.length - slice.length;
    const loadWrap = document.getElementById('loadMoreWrap');
    if (rem > 0) {
      loadWrap.classList.remove('hidden');
      document.getElementById('loadMoreBtn').textContent = `继续加载 40 例（还剩 ${rem} 例）`;
    } else {
      loadWrap.classList.add('hidden');
    }

    const list = document.getElementById('casesList');
    list.innerHTML = slice.length === 0
      ? `<div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-center text-xs text-[var(--muted-foreground)]">暂无匹配案例，请重置筛选或切换左侧专业。</div>`
      : slice.map(c => {
        const isSaved = savedCases.has(c.id);
        const noteObj = notesMap[`case:${c.id}`];
        const tName = (TRACKS.find(t => t.id === c.track_id) || {}).title || c.track_id;
        return `
          <article class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 md:p-5 space-y-3 hover:border-[var(--primary)] transition-colors shadow-sm">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="chip-school text-xs px-2.5 py-0.5 rounded-full font-bold">🏆 ${escHtml(c.admitted_to)}</span>
                <span class="text-xs font-mono px-2 py-0.5 rounded bg-[var(--content)] border border-[var(--card-border)]">${escHtml(c.admit_year)}</span>
                <span class="chip-type text-xs px-2 py-0.5 rounded-md font-medium">${escHtml(c.activity_type)}</span>
              </div>
              <button data-cid="${c.id}" class="save-case-btn px-2.5 py-1 rounded-md text-xs font-medium border ${isSaved ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">${isSaved ? '★ 已收藏范式' : '☆ 收藏范式'}</button>
            </div>
            <div>
              <h3 class="text-base font-bold leading-snug">${escHtml(c.activity_title)}</h3>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-[var(--muted-foreground)]">
                <span>📚 <strong>申请专业：</strong>${escHtml(c.major_detail)} <span class="opacity-75">(${tName})</span></span>
                <span>👤 <strong>背景画像：</strong>${escHtml(c.student_profile)}</span>
              </div>
            </div>
            <div class="space-y-1.5 pt-2 border-t border-[var(--card-border)] text-xs leading-relaxed">
              <div><strong>🛠️ 具体做了什么：</strong><span class="text-[var(--muted-foreground)]">${escHtml(c.what_they_did)}</span></div>
              <div class="box-output rounded px-3 py-2"><strong>📦 硬核可验证产出：</strong><span>${escHtml(c.tangible_output)}</span></div>
              <div><strong>🎯 招生官为何买单：</strong><span class="text-[var(--muted-foreground)]">${escHtml(c.why_admissions_loved_it)}</span></div>
            </div>
            <div class="box-replicate rounded-lg p-3 text-xs leading-relaxed">
              <strong class="text-[var(--success)]">🔗 结合社会事件的迁移复刻点子：</strong><span>${escHtml(c.how_to_replicate_with_social_events)}</span>
            </div>
            <div class="pt-1">
              <input data-noteid="${c.id}" data-notetitle="${escHtml(c.activity_title)}" value="${escHtml(noteObj ? noteObj.text : '')}" type="text" placeholder="📝 在此随手写下对这个案例的借鉴想法（输入自动保存）…" class="case-note-inp w-full bg-[var(--content)] border border-[var(--card-border)] rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[var(--primary)]" />
            </div>
          </article>
        `;
      }).join('');

    list.querySelectorAll('.save-case-btn').forEach(b => b.addEventListener('click', () => {
      if (savedCases.has(b.dataset.cid)) savedCases.delete(b.dataset.cid); else savedCases.add(b.dataset.cid);
      persistAll(); renderAdmissionsCases();
    }));
    list.querySelectorAll('.case-note-inp').forEach(inp => inp.addEventListener('change', e => {
      saveNote(`case:${inp.dataset.noteid}`, `[名校范式] ${inp.dataset.notetitle}`, e.target.value);
    }));
  }

  function renderPitfallsView() {
    const grid = document.getElementById('pitfallsGrid');
    grid.innerHTML = (ECO.pitfalls || []).map(p => `
      <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="badge-cat text-xs px-2.5 py-0.5 rounded-full font-bold">${escHtml(p.domain)}</span>
            <span class="text-xs text-[var(--muted-foreground)]">${escHtml(p.admit_ref)}</span>
          </div>
          <div class="tl-red rounded-lg p-2.5 text-xs space-y-1">
            <div class="font-bold text-[var(--error)]">${escHtml(p.cliche)}</div>
            <div class="text-[var(--muted-foreground)]"><strong>踩雷原因：</strong>${escHtml(p.why_bad)}</div>
          </div>
          <div class="tl-green rounded-lg p-3 text-xs space-y-1">
            <div class="font-bold text-[var(--success)]">✨ 顶配破局改造方案（After）：</div>
            <div class="leading-relaxed font-medium">${escHtml(p.upgrade)}</div>
          </div>
        </div>
      </div>
    `).join('');
  }

  // ==========================================
  // PILLAR 3: MODULE 1 社会痛点 × 14大专业 跨界方案碰撞机
  // ==========================================
  const MAJOR_WEAPONS = {
    sshi_special: {
      lens: "微观史学 / 档案细读 (Close Reading) / 边缘记忆打捞",
      p1: "收集与该事件同类的 5—10 份一手民间文本（如旧账本、处方单、地方志、当事人书信或半结构化口述访谈）。",
      p2: "编纂一本入藏社区/学校图书馆的《微观口述与器物志》，并提炼出一篇 1800 词、具有反常识独立论点（Thesis）的 SSHI Writing Sample 学术论文。",
      outlet: "SSHI 斯坦福人文夏校 / The Concord Review (TCR) / NHD 全美历史日"
    },
    humanities: {
      lens: "哲学伦理审视 / 比较文学叙事 / 在地文化记忆重构",
      p1: "避开宏大口号，锁定本城一条街或一个具体群体的日常语言与器物切片开展深访。",
      p2: "创办一期聚焦该痛点的独立人文评论小志（Zine）或声音朗读微展，将哲学伦理概念转化为公众可感知的叙事空间。",
      outlet: "John Locke 哲学/历史赛道 / Scholastic 批判性写作奖 / TASS"
    },
    classics_arthist: {
      lens: "物质文化溯源 / 空间视觉图像学 / 博物馆触觉无障碍转化",
      p1: "考察该痛点在历史器物、碑刻、民间图像或建筑空间中的历史渊源与视觉规训。",
      p2: "设计一套可触摸的 3D 打印文物/视觉档案盒或线上数字策展厅，面向视障群体或社区公众开展策展导览。",
      outlet: "NHD 展览赛道 / Scholastic 艺术史论文 / 各博物馆青少年策展计划"
    },
    ling_journalism: {
      lens: "语料库偏见分析 / 抢救性语言记录 / 深度调查新闻报道",
      p1: "采集围绕该类事件的新闻措辞、平台审核暗语或弱势方言表达，建立结构化小型语料库，并交叉采访 5 位一线知情人。",
      p2: "发表一篇多信源核实的深度非虚构调查报道（配数据图表），或开源一套面向特定群体的反污名化术语转换指南。",
      outlet: "纽约时报学生社论与播客大赛 / Scholastic Journalism 奖"
    },
    poli_law: {
      lens: "基层裁判文书实证编码 / 公共政策漏洞拆解 / 平民普法赋能",
      p1: "在中国裁判文书网或政务公开库检索近 3 年同类案件 100—200 份判决/答复，统计立案率、量刑标准与举证盲区。",
      p2: "联合公益律师印制一张大白话《一页纸证据留存与维权路径明白卡》投放至20个社区/站点，并撰写一份提交市政12345或人大代表的 Policy Brief。",
      outlet: "Harvard International Review / John Locke 法律与政治赛道 / 模拟立法提案"
    },
    soc_gender_ed: {
      lens: "参与式民族志田野 / 性别与交叉性视角 / 标准化教育工具盒",
      p1: "遵循学术伦理（知情同意+化名保护）走进一线场景蹲点记录，绘制当事人的时间—空间阻隔地图。",
      p2: "把解决方案封装成低成本、可复制的标准化“一公斤教育工具包”（含绘本、互动卡牌与教师指引），在 5—10 所学校/社区试点迭代。",
      outlet: "The Diana Award 戴安娜奖 / Rise Global Winners / YYGS"
    },
    econ_biz: {
      lens: "微观生计账本追踪 / 行为经济学助推实验 (Nudge) / 社会企业商业闭环",
      p1: "收集 30 户受影响个体（如小摊主、农户、零工）的真实成本收益与风险敞口微观账本，找出市场失灵卡点。",
      p2: "设计一项低摩擦的行为助推实验或可持续公平贸易微循环项目，并用双重差分（DID）或回归模型量化评估干预前后的生计改善。",
      outlet: "丘成桐中学科学奖（经济金融建模）/ Prudential 保德信远见奖 / John Locke 经济"
    },
    psych_cogsci: {
      lens: "眼动与交互认知负荷实验 / 创伤去污名化 / 同伴心理急救干预",
      p1: "通过行为观察或认知小实验，测量目标群体在高压、误导界面或偏见环境下的真实认知盲区与情绪卡点。",
      p2: "重构一套认知友好的防诱导界面原型或《同伴危机识别与非说教倾听卡片》，经专业心理老师审核后在校园/社区落地。",
      outlet: "Regeneron ISEF 行为与社会科学赛道 (BEHA) / John Locke 心理赛道"
    },
    cs_ai: {
      lens: "公民科技 (Civic Tech) / 小样本开源模型 / 信息无障碍与隐私保护",
      p1: "绝不做泛泛的套壳聊天网页！实地找 5 位真实边缘用户观察他们用手机时卡在哪一步（如读屏失效、证据难存、信息分散）。",
      p2: "开发一款轻量化、保护隐私的开源小程序/浏览器插件或遥感/文书自动识别脚本，上架 GitHub 并获得真实公益机构或残障社群持续使用。",
      outlet: "MIT THINK / Regeneron STS & ISEF 系统软件赛道 / 开源社区 Star 与机构采纳证明"
    },
    engineering: {
      lens: "超低成本适老助残硬件 / 便携环境与安全传感装置 / 6轮物理原型迭代",
      p1: "深入现场测量物理尺寸、力学痛点与极端工况成本上限（把物料BOM成本死死压在百元人民币以内！）。",
      p2: "利用 3D 打印、开源单片机与廉价传感器手搓迭代至少 4—6 代实物工程样机，完整记录失败日志，交付真实受助人日常试用。",
      outlet: "MIT Maker Portfolio 创客作品集 / Conrad Challenge / ISEF 工程赛道"
    },
    bio_med_ph: {
      lens: "低成本快速筛查试纸 / 职业病与环境流行病学调查 / 社区慢病与急救干预",
      p1: "梳理该事件背后的毒理学、病原学或职业暴露路径，统计高危人群的防护知晓率与就医延迟原因。",
      p2: "研发便携低成本检测方案（如比色卡/试纸盒）或开展标准化健康筛查与防护干预包派发，追踪干预前后生物/行为指标变化。",
      outlet: "Regeneron STS & ISEF 生医与转化医学赛道 / 丘成桐生物奖"
    },
    math_phys_chem: {
      lens: "网络图论与运筹优化建模 / 微量化低成本科学普惠 / 物理化学机制定量还原",
      p1: "将该社会问题抽象为严密的数学优化、流体扩散、声学或微量化学检测模型。",
      p2: "产出硬核建模论文（如救护/校车最优防盲区路径、污染物扩散反演），或用废旧日常材料开发8元微量化科普实验盒推广至县乡中学。",
      outlet: "丘成桐数学/物理/化学奖 / HiMCM / 乡村科学教师工作坊采纳"
    },
    env_animal: {
      lens: "公民科学监测网络 / 科学 TNR 与生态廊道建模 / 供应链环境正义",
      p1: "建立定点、定时的标准化野外/社区巡护采样协议（记录经纬度、物种频次、污染指标或动物伤亡热力分布）。",
      p2: "完成可量化的物理微改造（如防鸟撞贴膜、两栖通道、防投毒普法栏）并形成前后对比生态数据报告提交环保/林业部门。",
      outlet: "The Earth Prize 地球奖 / Bow Seat 环保大赛 / 全国防鸟撞网络公民科学认证"
    },
    art_arch_media: {
      lens: "针灸式城市空间微更新 / 多声部独立纪实影像 / 跨感官社会艺术策展",
      p1: "带着测绘尺、录音笔与平视尊重的伦理准则进入现场，记录空间尺度缺陷与人物真实生命质感。",
      p2: "落地一处1平米社区共享微改造装置、一部10分钟入围青年影展的独立纪录短片，或一场把边缘者真名与声音带回公共视野的互动微展。",
      outlet: "AAHSFF 全美高中生电影节 / Scholastic 艺术作品集 / Yale & Stanford 艺术补充作品集"
    }
  };

  function renderCollider() {
    const allEvs = getAllEvents();
    const q = state.colFilter.trim().toLowerCase();
    const filteredEvs = q
      ? allEvs.filter(e => `${e.title} ${e.location} ${e.dateDisplay}`.toLowerCase().includes(q))
      : allEvs;

    const evSel = document.getElementById('colEventSelect');
    evSel.innerHTML = filteredEvs.slice(0, 200).map(e => `
      <option value="${e.id}" ${e.id === state.colEventId ? 'selected' : ''}>
        [${e.dateDisplay}] ${getVisMeta(e).icon}[${getScaleMeta(e).label.replace(/^[^ ]+ /, '')}] ${escHtml(e.title)} (${escHtml(e.location)})
      </option>
    `).join('');

    const majSel = document.getElementById('colMajorSelect');
    majSel.innerHTML = TRACKS.map(t => `
      <option value="${t.id}" ${t.id === state.colMajorId ? 'selected' : ''}>${t.title}</option>
    `).join('');

    const ev = allEvs.find(e => e.id === state.colEventId) || filteredEvs[0] || allEvs[0];
    const track = TRACKS.find(t => t.id === state.colMajorId) || TRACKS[0];
    const weapon = MAJOR_WEAPONS[track.id] || MAJOR_WEAPONS.sshi_special;

    // Match top 4 most relevant real cases in that major track
    const catKeywords = {
      tech_society: ['AI', '算法', '平台', '开源', '模型', '消费', '医保', '数据中心', '智驾', '数字'],
      animal: ['动物', '鸟', '猫', '犬', '狗', '生态', '野生', '物种'],
      women: ['女', '性别', '母', '家暴', '产妇', '月经', '婚'],
      youth: ['童', '学生', '校园', '青少年', '乡村中学', '特教', '自闭', '抑郁', '师范'],
      labor: ['工', '骑手', '摊', '老', '农', '租客', '残障', '盲', '视障', '尘肺', '医', '社保'],
      safety: ['安全', '灾', '火', '急救', '盲道', '轮椅', '监测', '泄漏', '食安'],
      eco: ['水', '污染', '林', '碳', '垃圾', '壁画', '酸', '农', '矿', '气候'],
      global_crisis: ['难民', '战', '移民', '跨国', '断网', '方言', '口述', '选', '抗议']
    }[ev.cat] || [];

    const scoredCases = CASES.filter(c => c.track_id === track.id).map(c => {
      let score = 1;
      const txt = `${c.activity_title} ${c.what_they_did} ${c.how_to_replicate_with_social_events}`;
      catKeywords.forEach(kw => { if (txt.includes(kw)) score += 3; });
      if (ev.location && txt.includes(ev.location.slice(0, 2))) score += 2;
      return { c, score };
    }).sort((a, b) => b.score - a.score).slice(0, 4).map(x => x.c);

    // Match recommended theory
    const matchedTheory = (ECO.theories || [])[
      ev.cat === 'women' ? 2 : ev.cat === 'animal' ? 6 : ev.cat === 'eco' ? 4 : ev.cat === 'youth' ? 7 : ev.cat === 'global_crisis' ? 3 : ev.cat === 'tech_society' ? 8 : 0
    ] || (ECO.theories || [])[0];

    const blueprintKey = `col:${ev.id}:${track.id}`;
    const savedColNote = notesMap[blueprintKey];

    const resArea = document.getElementById('colliderResultArea');
    resArea.innerHTML = `
      <div class="bg-[var(--card)] border-2 border-[var(--primary)] rounded-xl p-5 space-y-4 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--card-border)]">
          <div>
            <div class="text-xs font-bold text-[var(--primary)]">⚡ 跨界化学反应生成结果</div>
            <h3 class="text-base md:text-lg font-bold mt-0.5">当「${escHtml(ev.title)}」遇上【${escHtml(track.title)}】</h3>
          </div>
          <button id="saveBlueprintBtn" class="px-3.5 py-2 rounded-lg text-xs font-bold ${savedColNote ? 'bg-[var(--secondary)] text-[var(--secondary-foreground)]' : 'bg-[var(--primary)] text-[var(--primary-foreground)]'}">
            ${savedColNote ? '✓ 已存入我的笔记与方案台' : '⭐ 将这套定制方案存入我的工作台'}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3.5 space-y-1.5">
            <div class="font-bold text-[var(--primary)]">Phase 1 · 1厘米破题与一手调研（第1—3周）</div>
            <p class="leading-relaxed"><strong>专业透镜：</strong>${escHtml(weapon.lens)}</p>
            <p class="text-[var(--muted-foreground)] leading-relaxed">${escHtml(weapon.p1)}</p>
          </div>
          <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3.5 space-y-1.5">
            <div class="font-bold text-[var(--success)]">Phase 2 · 核心实体产出物 Artifact（第4—9周）</div>
            <p class="leading-relaxed"><strong>结合本事件切口：</strong>${escHtml(ev.action)}</p>
            <p class="text-[var(--muted-foreground)] leading-relaxed">${escHtml(weapon.p2)}</p>
          </div>
          <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3.5 space-y-1.5">
            <div class="font-bold text-[var(--warning)]">Phase 3 · 理论升华与高含金量出口（第10—12周）</div>
            <p class="leading-relaxed"><strong>推荐学术理论武器：</strong>${matchedTheory ? escHtml(matchedTheory.book) : ''}</p>
            <p class="text-[var(--muted-foreground)] leading-relaxed"><strong>推荐冲刺出口：</strong>${escHtml(weapon.outlet)}</p>
          </div>
        </div>

        <div class="pt-2 space-y-2.5">
          <h4 class="text-xs font-bold text-[var(--muted-foreground)]">🏆 库内同专业最相似的 4 个 SSHI / 哈耶普斯麻 真实录取先例参考：</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${scoredCases.map(c => `
              <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3.5 space-y-1.5 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="chip-school px-2 py-0.5 rounded font-bold">🏆 ${escHtml(c.admitted_to)}</span>
                  <span class="text-[var(--muted-foreground)]">${escHtml(c.major_detail)}</span>
                </div>
                <div class="font-bold text-sm">${escHtml(c.activity_title)}</div>
                <div class="text-[var(--muted-foreground)] leading-relaxed">${escHtml(c.what_they_did)}</div>
                <div class="box-output rounded px-2 py-1"><strong>产出：</strong>${escHtml(c.tangible_output)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('saveBlueprintBtn').addEventListener('click', () => {
      const text = `【目标赛道】${track.title}\n【专业透镜】${weapon.lens}\n【Phase 1】${weapon.p1}\n【Phase 2】结合切口（${ev.action}）➔ ${weapon.p2}\n【Phase 3 出口】${weapon.outlet} | 理论参考：${matchedTheory ? matchedTheory.book : ''}`;
      saveNote(blueprintKey, `⚡ [碰撞方案] ${ev.title} × ${track.title}`, text);
      savedEvs.add(ev.id);
      persistAll();
      renderCollider();
    });
  }

  // ==========================================
  // PILLAR 4: OUTLETS, DIRECTORY, THEORIES (MODULES 4, 5, 6)
  // ==========================================
  function renderResources() {
    document.querySelectorAll('.ressub-btn').forEach(b => {
      const active = b.dataset.ressub === state.resSub;
      b.className = `ressub-btn px-3 py-1.5 rounded-lg text-xs font-medium ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
    });
    ['outlets', 'directory', 'theories'].forEach(k => {
      document.getElementById(`ressub-${k}`).classList.toggle('hidden', state.resSub !== k);
    });

    if (state.resSub === 'outlets') {
      const list = (ECO.outlets || []).filter(o => state.outletType === 'all' || o.type.includes(state.outletType) || (state.outletType === '人文社科顶赛' && (o.type.includes('写作') || o.type.includes('媒体') || o.type.includes('诗歌'))));
      document.getElementById('outletsList').innerHTML = list.map(o => `
        <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-2 shadow-sm flex flex-col justify-between">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="px-2.5 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] font-bold">🗓️ ${escHtml(o.month)}</span>
              <span class="chip-type px-2 py-0.5 rounded font-medium">${escHtml(o.type)}</span>
            </div>
            <h3 class="text-sm md:text-base font-bold">${escHtml(o.name)}</h3>
            <div class="text-xs text-[var(--muted-foreground)]"><strong>适用方向：</strong>${escHtml(o.majors)} ｜ <strong>关键截稿：</strong>${escHtml(o.deadline)}</div>
            <p class="text-xs leading-relaxed bg-[var(--content)] p-2.5 rounded-lg border border-[var(--card-border)]">${escHtml(o.highlight)}</p>
          </div>
          <div class="pt-1">
            <a href="${escHtml(o.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--link)] hover:underline">🔗 访问官方网站核对最新简章 ↗</a>
          </div>
        </div>
      `).join('');
    } else if (state.resSub === 'directory') {
      document.querySelectorAll('.dirkind-btn').forEach(b => {
        const active = b.dataset.dirkind === state.dirKind;
        b.className = `dirkind-btn px-3 py-1 rounded text-xs font-medium ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)]'}`;
      });
      const items = (ECO.directory || []).filter(d => state.dirKind === 'all' || d.kind === state.dirKind);
      document.getElementById('directoryGrid').innerHTML = items.map(d => `
        <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-2.5 shadow-sm flex flex-col justify-between">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="${d.kind === 'ngo' ? 'badge-cat' : 'badge-public'} px-2 py-0.5 rounded font-bold">${d.kind === 'ngo' ? '🤝 一线专业机构' : '📊 免费硬核数据库'}</span>
              <span class="text-[var(--muted-foreground)]">${escHtml(d.topic)}</span>
            </div>
            <h3 class="text-sm md:text-base font-bold">${escHtml(d.name)}</h3>
            <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escHtml(d.desc)}</p>
            <div class="action-box rounded-lg p-2.5 text-xs leading-relaxed"><strong class="text-[var(--success)]">💡 青年行动者借力方法：</strong>${escHtml(d.how_to_use)}</div>
          </div>
          <a href="${escHtml(d.link)}" target="_blank" rel="noopener noreferrer" class="inline-flex text-xs font-semibold text-[var(--link)] hover:underline pt-1">🔗 打开平台入口 ↗</a>
        </div>
      `).join('');
    } else if (state.resSub === 'theories') {
      document.getElementById('theoriesGrid').innerHTML = (ECO.theories || []).map(th => `
        <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-2.5 shadow-sm">
          <div class="text-xs font-semibold text-[var(--muted-foreground)]">📌 对应痛点：${escHtml(th.issue)}</div>
          <h3 class="text-sm md:text-base font-bold text-[var(--primary)]">📖 ${escHtml(th.book)}</h3>
          <div class="text-xs"><span class="chip-type px-2 py-0.5 rounded font-bold">核心概念：${escHtml(th.concept)}</span></div>
          <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-lg p-3 text-xs leading-relaxed">
            <strong>🎓 如何把活动拔高成 SSHI / 藤校文书论点：</strong><br/>${escHtml(th.how_to_elevate)}
          </div>
        </div>
      `).join('');
    }
  }

  // ==========================================
  // PILLAR 5: TOOLKIT SOPs & SAFETY & AUTO-UPDATE (MODULES 7, 8, 10)
  // ==========================================
  function renderToolkit() {
    document.querySelectorAll('.tksub-btn').forEach(b => {
      const active = b.dataset.tksub === state.tkSub;
      b.className = `tksub-btn px-3 py-1.5 rounded-lg text-xs font-medium ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
    });
    ['sops', 'safety', 'autoupdate'].forEach(k => {
      document.getElementById(`tksub-${k}`).classList.toggle('hidden', state.tkSub !== k);
    });

    if (state.tkSub === 'sops') {
      const sops = ECO.sops || [];
      const sb = document.getElementById('sopSidebar');
      sb.innerHTML = sops.map(s => `
        <button data-sid="${s.id}" class="sop-nav-btn w-full text-left rounded-lg border p-2.5 transition-all ${state.sopId === s.id ? 'track-active font-bold' : 'bg-[var(--content)] border-[var(--card-border)] hover:border-[var(--primary)]'}">
          <div class="text-xs text-[var(--primary)]">${escHtml(s.tag)}</div>
          <div class="text-xs mt-0.5 leading-snug">${escHtml(s.title)}</div>
        </button>
      `).join('');
      sb.querySelectorAll('.sop-nav-btn').forEach(b => b.addEventListener('click', () => {
        state.sopId = b.dataset.sid; renderToolkit();
      }));

      const cur = sops.find(s => s.id === state.sopId) || sops[0];
      const uName = document.getElementById('sopName').value.trim() || '[你的姓名]';
      const uSchool = document.getElementById('sopSchool').value.trim() || '[你的学校与年级]';
      const uCity = document.getElementById('sopCity').value.trim() || '[所在城市/区]';
      const uTopic = document.getElementById('sopTopic').value.trim() || '[你的具体微观课题]';
      const startStr = document.getElementById('sopStartDate').value || '2026-12-01';

      let bodyText = cur.content
        .replace(/\[你的姓名\]|\[姓名\]/g, uName)
        .replace(/\[你的学校\/独立项目名称\]|\[学校名称\] \[年级\]|\[你的年级与学校\]/g, uSchool)
        .replace(/\[所在城市\]|\[社区\/场馆名称\]|\[XX区XX路[^\]]*\]/g, uCity)
        .replace(/\[填入你的具体微观课题[^\]]*\]|\[具体课题关键词\]|\[项目名[^\]]*\]/g, uTopic);

      // Dynamic 12-week exact date calculation for sop-08
      if (cur.id === 'sop-08') {
        const baseD = new Date(startStr + 'T00:00:00');
        const fmt = (d) => `${d.getMonth() + 1}月${d.getDate()}日`;
        const wRange = (wStart, wEnd) => {
          const s = new Date(baseD); s.setDate(s.getDate() + (wStart - 1) * 7);
          const e = new Date(baseD); e.setDate(e.getDate() + wEnd * 7 - 1);
          return `（${fmt(s)}—${fmt(e)}）`;
        };
        bodyText = bodyText
          .replace('第 1 周', `第 1 周${wRange(1,1)}`)
          .replace('第 2 周', `第 2 周${wRange(2,2)}`)
          .replace('第 3 周', `第 3 周${wRange(3,3)}`)
          .replace('第 4 周', `第 4 周${wRange(4,4)}`)
          .replace('第 5 周', `第 5 周${wRange(5,5)}`)
          .replace('第 6—7 周', `第 6—7 周${wRange(6,7)}`)
          .replace('第 8—9 周', `第 8—9 周${wRange(8,9)}`)
          .replace('第 10 周', `第 10 周${wRange(10,10)}`)
          .replace('第 11 周', `第 11 周${wRange(11,11)}`)
          .replace('第 12 周', `第 12 周${wRange(12,12)}`);
      }

      const viewer = document.getElementById('sopViewer');
      viewer.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--card-border)]">
          <div>
            <h3 class="text-base font-bold">${escHtml(cur.title)}</h3>
            <p class="text-xs text-[var(--muted-foreground)] mt-0.5">${escHtml(cur.when)}</p>
          </div>
          <button id="copySopBtn" class="px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold hover:opacity-90">📋 一键复制此专属模板</button>
        </div>
        <pre id="sopPreContent" class="whitespace-pre-wrap bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-4 text-xs leading-relaxed font-sans">${escHtml(bodyText)}</pre>
      `;

      document.getElementById('copySopBtn').addEventListener('click', async (e) => {
        try {
          await navigator.clipboard.writeText(bodyText);
          e.target.textContent = '✓ 已复制到剪贴板！';
        } catch (err) {}
      });
    } else if (state.tkSub === 'safety') {
      document.getElementById('safetyList').innerHTML = (ECO.safety || []).map(s => `
        <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-2.5 shadow-sm">
          <h3 class="text-sm md:text-base font-bold">${escHtml(s.topic)}</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs leading-relaxed">
            <div class="tl-red rounded-lg p-3">${escHtml(s.red)}</div>
            <div class="tl-yellow rounded-lg p-3">${escHtml(s.yellow)}</div>
            <div class="tl-green rounded-lg p-3">${escHtml(s.green)}</div>
          </div>
        </div>
      `).join('');
    }
  }

  // ==========================================
  // PILLAR 6: MODULE 9 WORKBENCH (NOTES, CUSTOM EVENTS, BACKUP)
  // ==========================================
  function renderWorkbench() {
    const allEvs = getAllEvents();
    const sEvs = allEvs.filter(e => savedEvs.has(e.id));
    const sUgs = UNDERGROUND_CURRENTS.filter(u => savedEvs.has(u.id));
    const sCases = CASES.filter(c => savedCases.has(c.id));
    const noteEntries = Object.entries(notesMap).filter(([, v]) => v && v.text && v.text.trim());

    document.getElementById('wbNotesCount').textContent = noteEntries.length;
    document.getElementById('wbCustomCount').textContent = customEvents.length;
    document.getElementById('wbEvCount').textContent = sEvs.length + sUgs.length;
    document.getElementById('wbCaseCount').textContent = sCases.length;

    const notesWrap = document.getElementById('wbNotesList');
    notesWrap.innerHTML = noteEntries.length === 0
      ? `<div class="text-xs text-[var(--muted-foreground)] py-3">暂无批注或保存的碰撞方案。在「月历右侧面板」、「名校案例卡片底部」或「⚡碰撞机」中写下的任何笔记都会自动汇总在这里。</div>`
      : noteEntries.map(([k, v]) => `
        <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3.5 space-y-1.5 text-xs">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-[var(--primary)]">${escHtml(v.title)}</span>
            <div class="flex items-center gap-2">
              <span class="text-[var(--muted-foreground)] font-mono">${escHtml(v.updatedAt || '')}</span>
              <button data-delnote="${escHtml(k)}" class="del-note-btn text-[var(--error)] hover:underline">删除</button>
            </div>
          </div>
          <pre class="whitespace-pre-wrap font-sans leading-relaxed">${escHtml(v.text)}</pre>
        </div>
      `).join('');
    notesWrap.querySelectorAll('.del-note-btn').forEach(b => b.addEventListener('click', () => {
      delete notesMap[b.dataset.delnote]; persistAll(); renderWorkbench();
    }));

    const customWrap = document.getElementById('wbCustomList');
    customWrap.innerHTML = customEvents.length === 0
      ? `<div class="text-xs text-[var(--muted-foreground)] py-2">暂未手动新增事件。点击右上角「＋ 随手记新事件」可随时补充您新看到的社会动态。</div>`
      : customEvents.map(ce => `
        <div class="bg-[var(--content)] border border-[var(--card-border)] rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
          <div><span class="font-mono font-bold">${escHtml(ce.dateDisplay)}</span> · <strong>${escHtml(ce.title)}</strong> (${escHtml(ce.location)})</div>
          <button data-delce="${ce.id}" class="del-ce-btn text-[var(--error)] hover:underline shrink-0">删除</button>
        </div>
      `).join('');
    customWrap.querySelectorAll('.del-ce-btn').forEach(b => b.addEventListener('click', () => {
      customEvents = customEvents.filter(x => x.id !== b.dataset.delce); persistAll(); renderWorkbench();
    }));

    const evWrap = document.getElementById('wbEventsList');
    evWrap.innerHTML = (sEvs.length + sUgs.length === 0)
      ? `<div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-xs text-[var(--muted-foreground)] text-center">暂未收藏社会事件。</div>`
      : [
        ...sEvs.map(ev => `
          <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 shadow-sm">
            <div class="flex justify-between text-xs"><span class="font-mono font-bold">${escHtml(ev.dateDisplay)} · ${escHtml(ev.location)}</span><button data-rmev="${ev.id}" class="rm-ev text-[var(--error)] hover:underline">移除</button></div>
            <div class="text-sm font-bold">${escHtml(ev.title)}</div>
            <div class="action-box rounded p-2 text-xs"><strong class="text-[var(--success)]">💡 切口：</strong>${escHtml(ev.action)}</div>
          </div>
        `),
        ...sUgs.map(u => `
          <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 shadow-sm">
            <div class="flex justify-between text-xs"><span class="font-bold">${escHtml(u.tag)}</span><button data-rmev="${u.id}" class="rm-ev text-[var(--error)] hover:underline">移除</button></div>
            <div class="text-sm font-bold">${escHtml(u.title)}</div>
            <div class="action-box rounded p-2 text-xs">${escHtml(u.action)}</div>
          </div>
        `)
      ].join('');
    evWrap.querySelectorAll('.rm-ev').forEach(b => b.addEventListener('click', () => { savedEvs.delete(b.dataset.rmev); persistAll(); renderWorkbench(); }));

    const csWrap = document.getElementById('wbCasesList');
    csWrap.innerHTML = sCases.length === 0
      ? `<div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-xs text-[var(--muted-foreground)] text-center">暂未收藏名校活动范式。</div>`
      : sCases.map(c => `
        <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 shadow-sm">
          <div class="flex justify-between text-xs"><span class="font-bold text-[var(--primary)]">🏆 ${escHtml(c.admitted_to)} · ${escHtml(c.major_detail)}</span><button data-rmcs="${c.id}" class="rm-cs text-[var(--error)] hover:underline">移除</button></div>
          <div class="text-sm font-bold">${escHtml(c.activity_title)}</div>
          <div class="box-output rounded px-2.5 py-1.5 text-xs"><strong>产出：</strong>${escHtml(c.tangible_output)}</div>
          <div class="box-replicate rounded p-2 text-xs"><strong class="text-[var(--success)]">迁移点子：</strong>${escHtml(c.how_to_replicate_with_social_events)}</div>
        </div>
      `).join('');
    csWrap.querySelectorAll('.rm-cs').forEach(b => b.addEventListener('click', () => { savedCases.delete(b.dataset.rmcs); persistAll(); renderWorkbench(); }));
  }

  // ==========================================
  // MASTER RENDER ROUTER
  // ==========================================
  function renderAll() {
    persistAll();
    document.querySelectorAll('.pillar-btn').forEach(b => {
      const active = b.dataset.pillar === state.pillar;
      b.className = `pillar-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
    });

    ['events', 'admissions', 'collider', 'resources', 'toolkit', 'workbench'].forEach(p => {
      document.getElementById(`pillar-${p}`).classList.toggle('hidden', state.pillar !== p);
    });

    if (state.pillar === 'events') {
      document.querySelectorAll('.evsub-btn').forEach(b => {
        const active = b.dataset.evsub === state.evSub;
        b.className = `evsub-btn px-3 py-1.5 rounded-lg text-xs font-medium ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
      });
      ['calendar', 'map', 'timeline', 'underground'].forEach(s => {
        document.getElementById(`evsub-${s}`).classList.toggle('hidden', state.evSub !== s);
      });
      document.getElementById('eventsFilterBar').classList.toggle('hidden', state.evSub === 'underground');
      renderEvFilterBar();
      if (state.evSub === 'calendar') renderCalendarView();
      else if (state.evSub === 'map') renderMapView();
      else if (state.evSub === 'timeline') renderTimelineView();
      else if (state.evSub === 'underground') renderUndergroundView();
    } else if (state.pillar === 'admissions') {
      document.querySelectorAll('.admsub-btn').forEach(b => {
        const active = b.dataset.admsub === state.admSub;
        b.className = `admsub-btn px-3 py-1.5 rounded-lg text-xs font-medium ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
      });
      ['cases', 'pitfalls', 'formula'].forEach(s => {
        document.getElementById(`admsub-${s}`).classList.toggle('hidden', state.admSub !== s);
      });
      if (state.admSub === 'cases') renderAdmissionsCases();
      else if (state.admSub === 'pitfalls') renderPitfallsView();
    } else if (state.pillar === 'collider') {
      renderCollider();
    } else if (state.pillar === 'resources') {
      renderResources();
    } else if (state.pillar === 'toolkit') {
      renderToolkit();
    } else if (state.pillar === 'workbench') {
      renderWorkbench();
    }
  }

  // ==========================================
  // GLOBAL EVENT BINDINGS
  // ==========================================
  document.querySelectorAll('.pillar-btn').forEach(b => b.addEventListener('click', () => { state.pillar = b.dataset.pillar; renderAll(); }));
  document.querySelectorAll('.evsub-btn').forEach(b => b.addEventListener('click', () => { state.evSub = b.dataset.evsub; renderAll(); }));
  document.querySelectorAll('.admsub-btn').forEach(b => b.addEventListener('click', () => { state.admSub = b.dataset.admsub; renderAll(); }));
  document.querySelectorAll('.ressub-btn').forEach(b => b.addEventListener('click', () => { state.resSub = b.dataset.ressub; renderResources(); }));
  document.querySelectorAll('.tksub-btn').forEach(b => b.addEventListener('click', () => { state.tkSub = b.dataset.tksub; renderToolkit(); }));
  document.querySelectorAll('.mapscope-btn').forEach(b => b.addEventListener('click', () => { state.mapScope = b.dataset.mapscope; renderMapView(); }));
  document.querySelectorAll('.dirkind-btn').forEach(b => b.addEventListener('click', () => { state.dirKind = b.dataset.dirkind; renderResources(); }));

  document.getElementById('prevMonthBtn').addEventListener('click', () => {
    const ms = getDynamicMonths();
    const i = ms.findIndex(m => m.key === state.monthKey);
    if (i > 0) {
      state.monthKey = ms[i - 1].key;
      const fe = getAllEvents().find(e => e.month === state.monthKey && matchesEv(e));
      if (fe) { state.selectedEventId = fe.id; state.selectedDay = fe.day; }
      renderCalendarView();
    }
  });
  document.getElementById('nextMonthBtn').addEventListener('click', () => {
    const ms = getDynamicMonths();
    const i = ms.findIndex(m => m.key === state.monthKey);
    if (i >= 0 && i < ms.length - 1) {
      state.monthKey = ms[i + 1].key;
      const fe = getAllEvents().find(e => e.month === state.monthKey && matchesEv(e));
      if (fe) { state.selectedEventId = fe.id; state.selectedDay = fe.day; }
      renderCalendarView();
    }
  });

  document.getElementById('evSearchInput').addEventListener('input', e => { state.evSearch = e.target.value; renderAll(); });
  document.getElementById('evScaleFilter').addEventListener('change', e => { state.evScale = e.target.value; renderAll(); });
  document.getElementById('evVisFilter').addEventListener('change', e => { state.evVis = e.target.value; renderAll(); });
  document.getElementById('evRegionFilter').addEventListener('change', e => { state.evRegion = e.target.value; renderAll(); });
  document.getElementById('evResetBtn').addEventListener('click', () => {
    state.evCat = 'all'; state.evScale = 'all'; state.evVis = 'all'; state.evRegion = 'all'; state.evSearch = ''; state.timelineMonth = 'all';
    document.getElementById('evSearchInput').value = '';
    document.getElementById('evScaleFilter').value = 'all';
    document.getElementById('evVisFilter').value = 'all';
    document.getElementById('evRegionFilter').value = 'all';
    renderAll();
  });

  document.getElementById('timelineMonthJump').addEventListener('change', e => { state.timelineMonth = e.target.value; renderTimelineView(); });
  document.getElementById('sortOrderBtn').addEventListener('click', e => {
    state.sortAsc = !state.sortAsc;
    e.target.textContent = state.sortAsc ? '当前：正序 (2025.09 → 最新) ⇅' : '当前：倒序 (最新 → 2025.09) ⇅';
    renderTimelineView();
  });

  document.getElementById('caseSearchInput').addEventListener('input', e => { state.caseSearch = e.target.value; state.caseLimit = 40; renderAdmissionsCases(); });
  document.getElementById('caseTypeSelect').addEventListener('change', e => { state.actType = e.target.value; state.caseLimit = 40; renderAdmissionsCases(); });
  document.getElementById('caseResetBtn').addEventListener('click', () => {
    state.school = 'all'; state.track = 'all'; state.actType = 'all'; state.caseSearch = ''; state.caseLimit = 40;
    document.getElementById('caseSearchInput').value = '';
    document.getElementById('caseTypeSelect').value = 'all';
    renderAdmissionsCases();
  });
  document.getElementById('loadMoreBtn').addEventListener('click', () => { state.caseLimit += 40; renderAdmissionsCases(); });
  document.getElementById('loadAllBtn').addEventListener('click', () => { state.caseLimit = 9999; renderAdmissionsCases(); });

  // Collider bindings
  document.getElementById('colEvFilter').addEventListener('input', e => {
    state.colFilter = e.target.value;
    const allEvs = getAllEvents();
    const f = allEvs.find(x => `${x.title} ${x.location}`.toLowerCase().includes(state.colFilter.trim().toLowerCase()));
    if (f) state.colEventId = f.id;
    renderCollider();
  });
  document.getElementById('colEventSelect').addEventListener('change', e => { state.colEventId = e.target.value; renderCollider(); });
  document.getElementById('colMajorSelect').addEventListener('change', e => { state.colMajorId = e.target.value; renderCollider(); });
  document.getElementById('randomCollideBtn').addEventListener('click', () => {
    const pool = getAllEvents();
    const pick = pool[Math.floor(Math.random() * pool.length)] || pool[0];
    state.colEventId = pick.id;
    state.colFilter = '';
    document.getElementById('colEvFilter').value = '';
    renderCollider();
  });

  document.getElementById('outletTypeFilter').addEventListener('change', e => { state.outletType = e.target.value; renderResources(); });
  ['sopName', 'sopSchool', 'sopCity', 'sopTopic', 'sopStartDate'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => renderToolkit());
  });

  // Add Custom Event Modal (Module 9)
  const modal = document.getElementById('addEventModal');
  function openModal() { modal.classList.remove('hidden'); }
  function closeModal() { modal.classList.add('hidden'); }
  document.getElementById('openAddEventBtnMobile').addEventListener('click', openModal);
  document.getElementById('openAddEventBtnDesktop').addEventListener('click', openModal);
  document.getElementById('wbAddEvBtn').addEventListener('click', openModal);
  document.getElementById('closeModalBtn').addEventListener('click', closeModal);

  document.getElementById('saveNewEvBtn').addEventListener('click', () => {
    const dt = document.getElementById('newEvDate').value || '2026-12-01';
    const title = document.getElementById('newEvTitle').value.trim();
    if (!title) { alert('请填写事件标题'); return; }
    const loc = document.getElementById('newEvLoc').value.trim() || '未注明地点';
    const cat = document.getElementById('newEvCat').value;
    const scale = document.getElementById('newEvScale').value;
    const region = document.getElementById('newEvRegion').value;
    const vis = document.getElementById('newEvVis').value;
    const summary = document.getElementById('newEvSummary').value.trim() || title;
    const action = document.getElementById('newEvAction').value.trim() || '待进一步深挖一手信源与行动切口。';

    const mKey = dt.slice(0, 7);
    const dayNum = parseInt(dt.slice(8, 10), 10) || 1;
    const newItem = {
      id: `custom-${Date.now()}`,
      month: mKey,
      day: dayNum,
      dateDisplay: dt,
      title,
      cat,
      scale,
      region,
      location: loc,
      vis,
      geoTags: autoGeoTag(loc, title, region),
      summary,
      action,
      isCustom: true
    };
    customEvents.push(newItem);
    state.monthKey = mKey;
    state.selectedDay = dayNum;
    state.selectedEventId = newItem.id;
    state.pillar = 'events';
    state.evSub = 'calendar';
    document.getElementById('newEvTitle').value = '';
    document.getElementById('newEvSummary').value = '';
    document.getElementById('newEvAction').value = '';
    closeModal();
    renderAll();
  });

  // Workbench Export & Backup (Module 9)
  document.getElementById('exportMdBtn').addEventListener('click', async () => {
    const allEvs = getAllEvents();
    const sEvs = allEvs.filter(e => savedEvs.has(e.id));
    const sCases = CASES.filter(c => savedCases.has(c.id));
    const noteEntries = Object.entries(notesMap).filter(([, v]) => v && v.text && v.text.trim());
    const fb = document.getElementById('wbFeedback');
    let md = `# 我的社会事件挖掘 × 名校行动孵化方案\n\n`;
    if (noteEntries.length) {
      md += `## 一、 我的调研批注与跨界碰撞方案\n\n`;
      noteEntries.forEach(([, v]) => { md += `### ${v.title}\n${v.text}\n\n`; });
    }
    if (sEvs.length) {
      md += `## 二、 选定的核心社会痛点事件\n\n`;
      sEvs.forEach((e, i) => { md += `### ${i+1}. [${e.dateDisplay}] ${e.title} (${e.location})\n- **脉络**：${e.summary}\n- **切口**：${e.action}\n\n`; });
    }
    if (sCases.length) {
      md += `## 三、 对标的 SSHI & 哈耶普斯麻 活动范式\n\n`;
      sCases.forEach((c, i) => { md += `### ${i+1}. ${c.activity_title} (${c.admitted_to} · ${c.major_detail})\n- **做法**：${c.what_they_did}\n- **产出**：${c.tangible_output}\n- **迁移**：${c.how_to_replicate_with_social_events}\n\n`; });
    }
    try {
      await navigator.clipboard.writeText(md);
      fb.innerHTML = `<span class="text-[var(--success)] font-semibold">✓ 已成功复制完整 Markdown 行动方案至剪贴板！</span>`;
    } catch (err) {
      fb.innerHTML = `<textarea class="w-full h-32 bg-[var(--content)] p-2 rounded border text-xs font-mono">${escHtml(md)}</textarea>`;
    }
    fb.classList.remove('hidden');
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      savedEvs: [...savedEvs],
      savedCases: [...savedCases],
      notesMap,
      customEvents
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `social-impact-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });

  document.getElementById('importJsonInput').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data.savedEvs)) savedEvs = new Set(data.savedEvs);
        if (Array.isArray(data.savedCases)) savedCases = new Set(data.savedCases);
        if (data.notesMap && typeof data.notesMap === 'object') notesMap = { ...notesMap, ...data.notesMap };
        if (Array.isArray(data.customEvents)) customEvents = data.customEvents;
        persistAll();
        renderAll();
        const fb = document.getElementById('wbFeedback');
        fb.innerHTML = `<span class="text-[var(--success)] font-semibold">✓ JSON 备份恢复成功！</span>`;
        fb.classList.remove('hidden');
      } catch (err) {
        alert('JSON 文件格式有误，无法导入');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('clearAllBtn').addEventListener('click', () => {
    if (!confirm('确认清空当前浏览器收藏与笔记吗？（建议先点下载 JSON 备份）')) return;
    savedEvs.clear(); savedCases.clear(); notesMap = {}; customEvents = [];
    persistAll(); renderAll();
  });

  renderAll();
})();
