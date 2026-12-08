(function () {
  'use strict';

  var C = window.SITE_CONFIG || {};
  var MODE_KEY = 'knsh-tech-link-mode';
  var WHOLE_BOOK = '全冊資源';

  /* ---------- 資源類型：顏色、圖示、經典模式歸屬分頁 ---------- */
  var ICONS = {
    plan: '<path d="M9 3h6v3H9z"/><path d="M8 4.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-2"/><path d="M9 11h6M9 15h4"/>',
    guide: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19"/><path d="M9 8h6M9 12h4"/>',
    sheet: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/><path d="m9 15 2 2 4-4"/>',
    video: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    sim: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1.5 14h5M9.5 8h5M17.5 16h5"/>',
    screen: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    lang: '<path d="M4 5h8M8 3v2M5.5 5c.5 3 2.5 5.5 5.5 7M10.5 5C10 8 8 10.5 4.5 12.5"/><path d="m13 21 4-9 4 9M14.5 18h5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>'
  };
  var TYPES = {
    '教案':     { color: '#2f6fde', icon: 'plan',     tab: 'FILE' },
    '說明書':   { color: '#7656d4', icon: 'guide',    tab: 'FILE' },
    '學習單':   { color: '#d9731c', icon: 'sheet',    tab: 'FILE' },
    '影片':     { color: '#dc4545', icon: 'video',    tab: 'VIDEO' },
    '互動模擬': { color: '#1f9257', icon: 'sim',      tab: 'VIDEO' },
    '數位高手': { color: '#0a78ad', icon: 'screen',   tab: 'VIDEO' },
    '雙語':     { color: '#b24d8c', icon: 'lang',     tab: 'BILINGUAL' },
    '下載包':   { color: '#56636b', icon: 'download', tab: 'FILE' }
  };
  var TYPE_ORDER = Object.keys(TYPES);
  function typeInfo(t) { return TYPES[t] || { color: '#56636b', icon: 'link', tab: 'FILE' }; }
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.link) + '</svg>'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- 讀取資料 ---------- */
  function parseCSV(text) {
    text = text.replace(/^﻿/, '');
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  function toItems(text) {
    var rows = parseCSV(text);
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim(); });
    var col = function (name) { return head.indexOf(name); };
    var idx = {
      book: col('冊次'), chapter: col('章節'), section: col('小節'), type: col('類型'),
      name: col('名稱'), page: col('頁碼'), dur: col('長度'), url: col('連結')
    };
    if (idx.name < 0 || idx.url < 0) throw new Error('試算表缺少「名稱」或「連結」欄位');
    var get = function (r, k) { return idx[k] >= 0 && r[idx[k]] != null ? r[idx[k]].trim() : ''; };
    return rows.slice(1).map(function (r) {
      return {
        book: get(r, 'book'), chapter: get(r, 'chapter') || '其他', section: get(r, 'section'),
        type: get(r, 'type') || '連結', name: get(r, 'name'), page: get(r, 'page'),
        dur: get(r, 'dur'), url: get(r, 'url')
      };
    }).filter(function (it) {
      return it.name && it.url && (!C.book || !it.book || it.book === String(C.book));
    });
  }

  function load() {
    var useFallback = function (why) {
      if (!window.FALLBACK_CSV) throw new Error('沒有可用的資料');
      return { items: toItems(window.FALLBACK_CSV), source: why };
    };
    if (!C.sheetCsvUrl) return Promise.resolve(useFallback('內建資料'));
    var url = C.sheetCsvUrl + (C.sheetCsvUrl.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now();
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) {
        var items = toItems(t);
        if (!items.length) throw new Error('empty');
        return { items: items, source: 'Google 試算表' };
      })
      .catch(function () { return useFallback('內建備份資料（暫時無法連到試算表）'); });
  }

  /* ---------- 整理成 章節 → 小節 ---------- */
  function buildModel(items) {
    var chapters = [], byName = {};
    items.forEach(function (it, i) {
      it.id = i;
      var ch = byName[it.chapter];
      if (!ch) {
        ch = byName[it.chapter] = { name: it.chapter, items: [], sections: [], secBy: {} };
        var m = it.chapter.match(/^(\S+)\s+(.+)$/);
        ch.kicker = m ? m[1] : (it.chapter === WHOLE_BOOK ? '全冊' : '');
        ch.title = m ? m[2] : it.chapter;
        chapters.push(ch);
      }
      ch.items.push(it);
      var sk = it.section || '';
      var sec = ch.secBy[sk];
      if (!sec) { sec = ch.secBy[sk] = { name: sk, items: [] }; ch.sections.push(sec); }
      sec.items.push(it);
      it.hay = [it.name, it.section, it.chapter, it.type, it.page ? 'p' + it.page + ' p.' + it.page + ' ' + it.page : ''].join(' ').toLowerCase();
    });
    // 「全冊資源」固定排在最後
    chapters.sort(function (a, b) { return (a.name === WHOLE_BOOK) - (b.name === WHOLE_BOOK); });
    chapters.forEach(function (ch, i) {
      ch.anchor = 'ch' + i;
      var pages = ch.items.map(function (it) { return parseInt(it.page, 10); }).filter(function (n) { return !isNaN(n); });
      ch.pages = pages.length ? 'P.' + Math.min.apply(null, pages) + (Math.max.apply(null, pages) > Math.min.apply(null, pages) ? '–' + Math.max.apply(null, pages) : '') : '';
      if (ch.name === WHOLE_BOOK) ch.pages = '電子書・打包下載・雙語';
    });
    return chapters;
  }

  /* ---------- 狀態 ---------- */
  var state = { items: [], chapters: [], types: {}, q: '', mode: 'map', tab: '' };

  function matches(it, ignoreType) {
    var typeOk = ignoreType || !Object.keys(state.types).length || state.types[it.type];
    if (!typeOk) return false;
    if (!state.q) return true;
    return state.q.split(/\s+/).every(function (w) { return it.hay.indexOf(w) >= 0; });
  }
  function highlight(text) {
    var s = esc(text);
    if (!state.q) return s;
    state.q.split(/\s+/).forEach(function (w) {
      if (!w) return;
      var re = new RegExp('(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      s = s.replace(re, '<mark>$1</mark>');
    });
    return s;
  }
  function countByType(list) {
    var c = {};
    list.forEach(function (it) { c[it.type] = (c[it.type] || 0) + 1; });
    return c;
  }
  function orderedTypes(counts) {
    var known = TYPE_ORDER.filter(function (t) { return counts[t]; });
    Object.keys(counts).forEach(function (t) { if (known.indexOf(t) < 0) known.push(t); });
    return known;
  }

  /* ---------- 資源地圖模式 ---------- */
  function renderChips() {
    var counts = countByType(state.items.filter(function (it) { return matches(it, true); }));
    var all = countByType(state.items);
    var html = orderedTypes(all).map(function (t) {
      var ti = typeInfo(t), on = !!state.types[t];
      return '<button class="chip" style="--c:' + ti.color + '" data-type="' + esc(t) + '" aria-pressed="' + on + '"' +
        (!counts[t] && !on ? ' disabled' : '') + '>' + svg(ti.icon) + esc(t) + '<span class="n">' + (counts[t] || 0) + '</span></button>';
    }).join('');
    if (Object.keys(state.types).length) html += '<button class="chip clear" data-clear>清除篩選</button>';
    $('chips').innerHTML = html;
  }

  function renderRoute() {
    $('route').innerHTML = state.chapters.map(function (ch) {
      var vis = ch.items.filter(function (it) { return matches(it); });
      var counts = countByType(vis);
      var countsHtml = orderedTypes(counts).map(function (t) {
        var ti = typeInfo(t);
        return '<span style="--c:' + ti.color + '" title="' + esc(t) + '">' + svg(ti.icon) + counts[t] + '</span>';
      }).join('');
      return '<a class="station' + (vis.length ? '' : ' dim') + '" href="#' + ch.anchor + '">' +
        '<span class="node"></span>' +
        (ch.kicker ? '<span class="kicker">' + esc(ch.kicker) + '</span>' : '') +
        '<span class="name">' + esc(ch.title) + '</span>' +
        (ch.pages ? '<span class="pages">' + esc(ch.pages) + '</span>' : '') +
        '<span class="counts">' + countsHtml + '</span>' +
        '<span class="total">' + vis.length + ' 個資源</span></a>';
    }).join('');
    $('jumpNav').innerHTML = state.chapters.map(function (ch) {
      return '<a href="#' + ch.anchor + '" data-anchor="' + ch.anchor + '">' + esc(ch.kicker && ch.kicker !== '全冊' ? ch.kicker + ' ' + ch.title : ch.title) + '</a>';
    }).join('');
  }

  function card(it) {
    var ti = typeInfo(it.type);
    var meta = '<span class="tag">' + esc(it.type) + '</span>';
    if (it.page) meta += '<span>課本 P.' + esc(it.page) + '</span>';
    if (it.dur) meta += '<span>' + esc(it.dur) + '</span>';
    return '<a class="card" style="--c:' + ti.color + '" href="' + esc(it.url) + '" target="_blank" rel="noopener">' +
      '<span class="ic">' + svg(ti.icon) + '</span>' +
      '<span class="body"><span class="name">' + highlight(it.name) + '</span><span class="meta">' + meta + '</span></span>' +
      '<span class="ext">' + svg('ext') + '</span></a>';
  }

  function renderChapters() {
    var total = 0;
    var html = state.chapters.map(function (ch) {
      var vis = ch.items.filter(function (it) { return matches(it); });
      if (!vis.length) return '';
      total += vis.length;
      var counts = countByType(vis);
      var summary = orderedTypes(counts).map(function (t) { return t + ' ' + counts[t]; }).join('・');
      var groups = ch.sections.map(function (sec) {
        var sv = sec.items.filter(function (it) { return matches(it); });
        if (!sv.length) return '';
        var title = sec.name || (ch.sections.length > 1 ? '章節導入' : '');
        return '<div class="group">' + (title ? '<h3>' + esc(title) + '</h3>' : '') +
          '<div class="grid">' + sv.map(card).join('') + '</div></div>';
      }).join('');
      return '<section class="chapter" id="' + ch.anchor + '">' +
        '<div class="chapter-head">' + (ch.kicker ? '<span class="kicker">' + esc(ch.kicker) + '</span>' : '') +
        '<h2>' + esc(ch.title) + '</h2><span class="summary">' + vis.length + ' 個資源：' + esc(summary) + '</span>' +
        '<a class="top" href="#route">' + svg('up') + ' 回到地圖</a></div>' + groups + '</section>';
    }).join('');
    $('chapters').innerHTML = html;

    var empty = $('empty');
    if (!total) {
      empty.hidden = false;
      empty.innerHTML = '<strong>找不到符合條件的資源</strong>換個關鍵字，或清除篩選再試試看。<br><button data-reset>清除搜尋與篩選</button>';
    } else empty.hidden = true;

    var filtered = state.q || Object.keys(state.types).length;
    $('greeting').innerHTML = filtered
      ? '找到 <em>' + total + '</em> 個符合的資源'
      : '這一冊共有 <em>' + state.items.length + '</em> 個備課資源';
  }

  function renderMap() { renderChips(); renderRoute(); renderChapters(); updateJump(); }

  /* ---------- 經典模式（沿用原網站的四個分頁） ---------- */
  var CLASSIC_TABS = [
    { id: '', label: '總覽', icon: 'list' },
    { id: 'FILE', label: '教學檔案', icon: 'folder' },
    { id: 'VIDEO', label: '影片資源', icon: 'play' },
    { id: 'BILINGUAL', label: '雙語教學', icon: 'lang' }
  ];
  function isFileType(it) { return ['教案', '說明書', '學習單', '下載包'].indexOf(it.type) >= 0; }
  function tabOf(it) {
    if (it.chapter === WHOLE_BOOK && it.type === '數位高手') return 'FILE';
    return typeInfo(it.type).tab;
  }
  function li(it, withPage) {
    var act = isFileType(it) ? '下載' : '連結';
    return '<li>' + (withPage ? '<span class="pg">' + (it.page ? 'P.' + esc(it.page) : '') + '</span>' : '<span class="act">' + act + '</span>') +
      '<span><a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.name) + '</a>' +
      (it.dur ? ' <span class="dur">(' + esc(it.dur) + ')</span>' : '') + '</span></li>';
  }
  function chapterBlocks(tab, withPage) {
    return state.chapters.filter(function (ch) { return ch.name !== WHOLE_BOOK; }).map(function (ch) {
      var secs = ch.sections.map(function (sec) {
        var list = sec.items.filter(function (it) { return tabOf(it) === tab; });
        if (!list.length) return '';
        return (sec.name ? '<h4>' + esc(sec.name) + '</h4>' : '') + '<ul>' + list.map(function (it) { return li(it, withPage); }).join('') + '</ul>';
      }).join('');
      return secs ? '<h3>【' + esc(ch.name) + '】</h3>' + secs : '';
    }).join('');
  }
  function renderClassic() {
    var tab = state.tab;
    $('classicTabs').innerHTML = CLASSIC_TABS.map(function (t) {
      return '<a href="#' + t.id + '" data-tab="' + t.id + '" class="' + (t.id === tab ? 'active' : '') + '">' + svg(t.icon) + t.label + '</a>';
    }).join('');
    var whole = state.items.filter(function (it) { return it.chapter === WHOLE_BOOK; });
    var html = '';
    if (tab === 'FILE') {
      var ebook = whole.filter(function (it) { return it.type === '數位高手'; });
      var pack = whole.filter(function (it) { return it.section === '全冊打包下載'; });
      html = '<h2>教學檔案下載</h2>' +
        (ebook.length ? '<p class="label">◤電子書、PPT</p><ul>' + ebook.map(function (it) { return li(it); }).join('') + '</ul>' : '') +
        (pack.length ? '<p class="label">◤全冊打包下載</p><ul>' + pack.map(function (it) { return li(it); }).join('') + '</ul>' : '') +
        '<p class="label">◤各章檔案</p>' + chapterBlocks('FILE', false);
    } else if (tab === 'VIDEO') {
      html = '<h2>影片資源清單</h2>' + chapterBlocks('VIDEO', true);
    } else if (tab === 'BILINGUAL') {
      var bi = state.items.filter(function (it) { return tabOf(it) === 'BILINGUAL'; });
      html = '<h2>雙語教學資源</h2><ul>' + bi.map(function (it) { return li(it); }).join('') + '</ul>';
    } else {
      var six = whole.filter(function (it) { return it.section === '六冊補充資源彙整'; });
      html = '<div class="overview"><div>' +
        '<p class="label">《快速連結》</p>' +
        '<a class="big" href="#FILE">教學檔案下載</a><a class="big" href="#VIDEO">影片資源清單</a><a class="big" href="#BILINGUAL">雙語教學資源</a>' +
        (six.length ? '<p class="label">《六冊補充資源彙整》</p>' + six.map(function (it) {
          return '<a class="big teal" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.name.replace(/（六冊彙整）$/, '')) + '</a>';
        }).join('') : '') +
        '</div>' + (C.mascot ? '<img src="' + esc(C.mascot) + '" alt="">' : '') + '</div>';
    }
    $('classicPanel').innerHTML = html;
  }

  /* ---------- 模式切換 ---------- */
  function setMode(mode, persist) {
    state.mode = mode;
    if (persist) { try { localStorage.setItem(MODE_KEY, mode); } catch (e) { /* ignore */ } }
    $('mapView').hidden = mode !== 'map';
    $('classicView').hidden = mode !== 'classic';
    document.querySelectorAll('.mode-switch button').forEach(function (b) {
      b.setAttribute('aria-selected', String(b.getAttribute('data-mode') === mode));
    });
    document.body.classList.toggle('show-jump', false);
    if (mode === 'map') renderMap(); else renderClassic();
  }

  /* ---------- 黏性章節列：路線圖捲出畫面後出現 ---------- */
  var ticking = false;
  function updateJump() {
    if (state.mode !== 'map') return;
    var route = $('route');
    var show = route.getBoundingClientRect().bottom < 70;
    document.body.classList.toggle('show-jump', show);
    var current = '';
    state.chapters.forEach(function (ch) {
      var el = document.getElementById(ch.anchor);
      if (el && el.getBoundingClientRect().top < 220) current = ch.anchor;
    });
    var nav = $('jumpNav');
    nav.querySelectorAll('a').forEach(function (a) {
      var on = a.getAttribute('data-anchor') === current;
      a.classList.toggle('active', on);
      // 只橫向捲動章節列本身；不可用 scrollIntoView，否則會打斷頁面正在進行的平滑捲動
      if (on && show) {
        var l = a.offsetLeft, r = l + a.offsetWidth;
        if (l < nav.scrollLeft) nav.scrollLeft = l - 24;
        else if (r > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = r - nav.clientWidth + 24;
      }
    });
  }

  /* 章節連結：自己處理捲動，不改網址列，也不和經典模式的 #FILE 等網址衝突 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#ch"], a[href="#route"]');
    if (!a || state.mode !== 'map') return;
    var el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; updateJump(); }); }
  }, { passive: true });

  /* ---------- 事件 ---------- */
  document.querySelector('.mode-switch').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-mode]');
    if (!b) return;
    var mode = b.getAttribute('data-mode');
    if (mode === 'map' && /^#(FILE|VIDEO|BILINGUAL)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    setMode(mode, true);
    window.scrollTo(0, 0);
  });
  function syncThemeBtn() {
    var dim = document.documentElement.getAttribute('data-theme') === 'dim';
    $('themeBtn').querySelector('.lbl').textContent = dim ? '一般模式' : '護眼模式';
    $('themeBtn').setAttribute('aria-pressed', String(dim));
  }
  $('themeBtn').addEventListener('click', function () {
    var dim = document.documentElement.getAttribute('data-theme') !== 'dim';
    if (dim) document.documentElement.setAttribute('data-theme', 'dim');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('knsh-tech-link-theme', dim ? 'dim' : 'light'); } catch (e) { /* ignore */ }
    syncThemeBtn();
  });
  syncThemeBtn();

  var searchTimer;
  $('search').addEventListener('input', function (e) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.q = e.target.value.trim().toLowerCase(); renderMap(); }, 120);
  });
  $('chips').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-clear')) state.types = {};
    else {
      var t = b.getAttribute('data-type');
      if (state.types[t]) delete state.types[t]; else state.types[t] = true;
    }
    renderMap();
  });
  $('empty').addEventListener('click', function (e) {
    if (!e.target.closest('[data-reset]')) return;
    state.types = {}; state.q = ''; $('search').value = ''; renderMap();
  });
  window.addEventListener('hashchange', function () {
    var h = location.hash.replace('#', '');
    if (/^(FILE|VIDEO|BILINGUAL)?$/.test(h) && state.mode === 'classic') {
      state.tab = h; renderClassic(); window.scrollTo(0, 0);
    } else if (/^(FILE|VIDEO|BILINGUAL)$/.test(h)) {
      state.tab = h; setMode('classic', false); window.scrollTo(0, 0);
    }
  });

  /* ---------- 啟動 ---------- */
  document.title = '【康軒】' + (C.subject || '') + ' ' + (C.title || '') + ' 備課資源';
  $('subject').textContent = (C.subject || '') + '・備課資源';
  $('bookTitle').textContent = C.title || '';
  if (C.logo) $('logo').src = C.logo;
  ['homeLink', 'footerHome'].forEach(function (id) { $(id).href = C.homeUrl || '#'; });

  load().then(function (res) {
    state.items = res.items;
    state.chapters = buildModel(res.items);
    $('sourceNote').textContent = '共 ' + res.items.length + ' 個資源・資料來源：' + res.source;
    document.body.classList.remove('loading');

    // 舊網址（…/book5/#VIDEO 等）直接開啟經典模式的對應分頁，舊書籤不會失效
    var h = location.hash.replace('#', '');
    var saved = null;
    try { saved = localStorage.getItem(MODE_KEY); } catch (e) { /* ignore */ }
    if (/^(FILE|VIDEO|BILINGUAL)$/.test(h)) { state.tab = h; setMode('classic', false); }
    else setMode(saved === 'classic' ? 'classic' : 'map', false);
  }).catch(function (err) {
    document.body.classList.remove('loading');
    $('greeting').textContent = '資料載入失敗：' + err.message;
  });
})();
