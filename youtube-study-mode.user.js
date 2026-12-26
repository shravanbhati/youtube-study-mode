// ==UserScript==
// @name        YouTube Study Mode
// @description Control panel to hide recommendations, Shorts, comments and more
// @version     7.1
// @match       *://www.youtube.com/*
// @match       *://m.youtube.com/*
// @run-at      document-start
// @inject-into content
// @noframes
// ==/UserScript==

(function () {
  const OPTIONS = [
    ['home', 'Hide home feed', [
      'ytd-browse[page-subtype="home"]',
      'ytm-browse ytm-rich-grid-renderer'
    ], true],
    ['sidebar', 'Hide video sidebar', [
      'ytd-watch-flexy #secondary'
    ], false],
    ['related', 'Hide recommended', [
      'ytd-watch-flexy #related',
      'ytm-item-section-renderer[section-identifier="related-items"]'
    ], true, true],
    ['chat', 'Hide live chat', [
      'ytd-live-chat-frame',
      'ytm-live-chat-renderer'
    ], true, true],
    ['playlist', 'Hide playlist', [
      'ytd-watch-flexy ytd-playlist-panel-renderer',
      'ytm-playlist-panel-renderer',
      'ytm-playlist-engagement-panel'
    ], false, true],
    ['shorts', 'Hide Shorts', [
      'ytd-rich-shelf-renderer[is-shorts]',
      'ytd-reel-shelf-renderer',
      'ytm-reel-shelf-renderer',
      'ytm-shorts-lockup-view-model',
      'ytd-guide-entry-renderer:has(a[title="Shorts"])',
      'ytd-mini-guide-entry-renderer[aria-label="Shorts"]',
      'ytm-pivot-bar-item-renderer:has(.pivot-shorts)'
    ], true],
    ['endscreen', 'Hide end screen video wall', [
      '.ytp-endscreen-content',
      '.ytp-fullscreen-grid'
    ], true],
    ['cards', 'Hide end screen cards', [
      '.ytp-ce-element'
    ], true],
    ['comments', 'Hide comments', [
      'ytd-comments',
      'ytm-comment-section-renderer',
      'ytm-comments-entry-point-header-renderer'
    ], true],
    ['mixes', 'Hide mixes', [
      'ytd-radio-renderer',
      'ytd-compact-radio-renderer',
      'ytm-compact-radio-renderer',
      'ytd-rich-item-renderer:has(a[href*="start_radio="])',
      'yt-lockup-view-model:has(a[href*="start_radio="])'
    ], true],
    ['merch', 'Hide merch, tickets, offers', [
      'ytd-merch-shelf-renderer',
      'ytd-ticket-shelf-renderer',
      '#ticket-shelf',
      '#offer-module',
      '.ytp-suggested-action'
    ], true],
    ['info', 'Hide video info', [
      'ytd-watch-metadata',
      'ytm-slim-video-metadata-section-renderer'
    ], false],
    ['buttons', 'Hide buttons bar', [
      'ytd-watch-metadata #actions',
      'ytm-slim-video-action-bar-renderer'
    ], false, true],
    ['channel', 'Hide channel', [
      'ytd-watch-metadata #owner',
      'ytm-slim-owner-renderer'
    ], false, true],
    ['description', 'Hide description', [
      'ytd-watch-metadata #description',
      'ytm-expandable-video-description-body-renderer'
    ], false, true],
    ['header', 'Hide top header', [
      '#masthead-container',
      'ytm-mobile-topbar-renderer'
    ], false],
    ['bell', 'Hide notification bell', [
      'ytd-notification-topbar-button-renderer',
      'ytm-notification-topbar-button-renderer'
    ], true, true],
    ['search', 'Hide irrelevant search results', [
      'ytd-search ytd-shelf-renderer',
      'ytd-search ytd-horizontal-card-list-renderer'
    ], true],
    ['explore', 'Hide Explore and Trending', [
      'ytd-guide-section-renderer:has(a[href*="/feed/trending"])',
      'ytd-guide-entry-renderer:has(a[href*="/feed/trending"])',
      'ytd-guide-entry-renderer:has(a[href*="/feed/explore"])'
    ], true],
    ['more', 'Hide More from YouTube', [
      'ytd-guide-section-renderer:has(a[href*="youtubekids.com"])'
    ], true],
    ['subs', 'Hide and redirect subscriptions', [
      'ytd-guide-entry-renderer:has(a[href="/feed/subscriptions"])',
      'ytd-mini-guide-entry-renderer:has(a[href="/feed/subscriptions"])',
      'ytm-pivot-bar-item-renderer:has(.pivot-subs)'
    ], false],
    ['native', 'Safari full screen player', [], false],
    ['idle', 'Auto-hide controls', [], true],
    ['hold', 'Hold for 2x speed', [], true],
    ['autoplay', 'Disable autoplay', [], true],
    ['annotations', 'Disable annotations', [
      '.video-annotations',
      '.annotation',
      '.iv-branding'
    ], true]
  ];

  const KEY = 'studyModeSettings';
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const DEFAULTS = Object.fromEntries(OPTIONS.map((o) => [o[0], o[3]]));
  DEFAULTS.master = true;
  DEFAULTS.tools = true;
  const isOn = (id) => (id in settings ? settings[id] : DEFAULTS[id]);
  // Two independent main switches: Study Mode blocks, Player tools adds controls
  const TOOLS = ['idle', 'hold', 'native', 'autoplay', 'annotations', 'header', 'bell'];
  const active = (id) => isOn(TOOLS.includes(id) ? 'tools' : 'master') && isOn(id);

  const style = document.createElement('style');
  function apply() {
    // One rule per selector, so one unsupported selector cannot break the rest
    style.textContent = OPTIONS
      .filter(([id]) => active(id))
      .flatMap(([, , selectors]) => selectors)
      .map((s) => s + ' { display: none !important; }')
      .join('\n');
    if (isOn('tools')) {
      style.textContent += '\nhtml.study-full #masthead-container, ' +
        'html.study-full ytm-mobile-topbar-renderer { display: none !important; }';
    }
  }
  apply();
  document.documentElement.appendChild(style);

  // Line icons, drawn on a 24 x 24 grid
  const ICONS = {
    book: 'M12 6C10 4.5 7 4 3 4.5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5v-14c-4-.5-7 0-9 1.5zM12 6v14',
    eyeoff: 'M3 3l18 18M10.6 6.2A9 9 0 0112 6c6 0 9.5 6 9.5 6a17 17 0 01-2.7 3.300M6.500 7.500C4 9.300 2.500 12 2.500 12s3.500 6 9.500 6a9 9 0 003.500-.7',
    moon: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z',
    chevron: 'M6 9l6 6 6-6',
    home: 'M4 11l8-7 8 7M6 10v10h12V10',
    sidebar: 'M3 5h18v14H3zM15 5v14',
    related: 'M4 5h7v5H4zM4 14h7v5H4zM14 7h6M14 16h6',
    chat: 'M4 5h16v11H9l-5 4z',
    playlist: 'M4 7h11M4 12h11M4 17h7M17 13l4 3-4 3z',
    shorts: 'M8 3h8v18H8zM10.5 9l4 3-4 3z',
    endscreen: 'M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z',
    cards: 'M3 5h18v14H3zM12 12h6v4h-6z',
    comments: 'M4 4h16v12H10l-6 5zM8 9h8M8 12h5',
    mixes: 'M5 12a7 7 0 0114 0M2 12a10 10 0 0120 0M12 11v7',
    merch: 'M5 8h14l-1 12H6zM9 8a3 3 0 016 0',
    info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7v1',
    buttons: 'M7 11v9H4v-9zM7 11l4-7c2 0 2 2 1.500 5H19l-2 11H7',
    channel: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21a8 6 0 0116 0',
    description: 'M5 6h14M5 10h14M5 14h14M5 18h8',
    header: 'M3 5h18v14H3zM3 9h18',
    bell: 'M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
    explore: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.500 8.500l-2 5-5 2 2-5z',
    more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    subs: 'M5 4h14M4 8h16M3 12h18v8H3z',
    native: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    idle: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
    hold: 'M4 6l8 6-8 6zM13 6l8 6-8 6z',
    autoplay: 'M7 5l11 7-11 7z',
    annotations: 'M4 4h10l6 8-6 8H4z'
  };

  // Short names for the panel: a switch that is on means hidden
  const LABELS = {
    home: 'Home feed',
    shorts: 'Shorts',
    mixes: 'Mixes',
    explore: 'Explore and Trending',
    subs: 'Subscriptions',
    more: 'More from YouTube',
    search: 'Search extras',
    related: 'Recommended videos',
    comments: 'Comments',
    chat: 'Live chat',
    endscreen: 'End screen videos',
    cards: 'End screen cards',
    sidebar: 'Whole sidebar',
    playlist: 'Playlist',
    info: 'All video details',
    buttons: 'Like and share buttons',
    channel: 'Channel',
    description: 'Description',
    merch: 'Merch and offers',
    native: 'Safari player',
    idle: 'Auto-hide controls',
    hold: 'Hold for 2x speed',
    autoplay: 'Stop autoplay',
    annotations: 'Hide annotations',
    header: 'Hide top bar',
    bell: 'Hide notification bell'
  };

  const GROUPS = [
    ['Feeds', ['home', 'shorts', 'mixes', 'explore', 'subs', 'more', 'search']],
    ['Watch page', ['related', 'comments', 'chat', 'endscreen', 'cards', 'sidebar', 'playlist']],
    ['Video details', ['info', 'buttons', 'channel', 'description', 'merch']],
    ['Player and header', TOOLS]
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(name) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.appendChild(path);
    return svg;
  }

  // A little chick with round glasses, ready to study
  function chick() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.setAttribute('class', 'chick');
    const draw = (tag, attributes) => {
      const shape = document.createElementNS(NS, tag);
      Object.entries(attributes).forEach(([k, v]) => shape.setAttribute(k, v));
      svg.appendChild(shape);
    };
    const line = { fill: 'none', stroke: '#5b3a1e', 'stroke-width': 1.8, 'stroke-linecap': 'round' };
    draw('path', { d: 'M24 9c-1-4 1-6 4-6M24 9c0-3-2-5-5-4', ...line, stroke: '#e8a200' });
    draw('circle', { cx: 24, cy: 27, r: 18, fill: '#ffd84d' });
    draw('circle', { cx: 12.5, cy: 32, r: 3.2, fill: '#ff9e8a' });
    draw('circle', { cx: 35.5, cy: 32, r: 3.2, fill: '#ff9e8a' });
    draw('circle', { cx: 17, cy: 25, r: 6, ...line });
    draw('circle', { cx: 31, cy: 25, r: 6, ...line });
    draw('path', { d: 'M23 25h2', ...line });
    draw('circle', { cx: 17, cy: 25, r: 2.4, fill: '#3b2614' });
    draw('circle', { cx: 31, cy: 25, r: 2.4, fill: '#3b2614' });
    draw('circle', { cx: 17.9, cy: 24, r: 0.8, fill: '#fff' });
    draw('circle', { cx: 31.9, cy: 24, r: 0.8, fill: '#fff' });
    draw('path', { d: 'M20.500 32.500h7L24 37z', fill: '#f58a1f' });
    return svg;
  }

  // The shadow root keeps YouTube's styles and the panel's styles apart
  const host = el('div');
  const shadow = host.attachShadow({ mode: 'open' });
  const look = el('style');
  look.textContent = `
    .root { position: fixed; z-index: 2147483647; display: flex; flex-direction: column;
      align-items: flex-end; text-align: left;
      font: 15px -apple-system, BlinkMacSystemFont, sans-serif;
      --glass: rgba(242,242,247,.72); --card: rgba(255,255,255,.66); --text: #111;
      --soft: rgba(60,60,67,.62); --line: rgba(60,60,67,.12);
      --spring: cubic-bezier(.32,1.25,.5,1);
      --off: rgba(120,120,128,.3); --rim: rgba(255,255,255,.65); --pick: #fff; }
    .root.dark { --glass: rgba(28,28,30,.68); --card: rgba(255,255,255,.08); --text: #f5f5f7;
      --soft: rgba(235,235,245,.58); --line: rgba(255,255,255,.1);
      --off: rgba(120,120,128,.46); --rim: rgba(255,255,255,.14); --pick: rgba(255,255,255,.18); }
    .root.left { align-items: flex-start; }
    .root.below { flex-direction: column-reverse; }
    button { font: inherit; color: inherit; border: 0; padding: 0; background: none; cursor: pointer; }
    svg { width: 20px; height: 20px; flex: none; fill: none; stroke: currentColor;
      stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    svg.chick { fill: initial; stroke: none; width: 30px; height: 30px; }
    .panel, .float, .tab { background: var(--glass); color: var(--text); border: 1px solid var(--rim);
      -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%); }
    .panel { position: absolute; right: 0; bottom: 58px; box-sizing: border-box; width: 310px; max-width: calc(100vw - 32px);
      overflow-y: auto; overscroll-behavior: contain; padding: 14px;
      border-radius: 26px; box-shadow: 0 18px 50px rgba(0,0,0,.3), inset 0 1px 0 var(--rim); }
    .panel { visibility: hidden; opacity: 0; transform: scale(.9) translateY(10px);
      transform-origin: bottom right;
      transition: transform .35s var(--spring), opacity .2s, visibility .35s; }
    .root.left .panel { right: auto; left: 0; transform-origin: bottom left; }
    .root.below .panel { bottom: auto; top: 58px; transform: scale(.9) translateY(-10px);
      transform-origin: top right; }
    .root.below.left .panel { transform-origin: top left; }
    .root.open .panel { visibility: visible; opacity: 1; transform: none; }
    .head { display: flex; align-items: center; gap: 10px; padding: 0 2px 12px; }
    .head b { flex: 1; font-size: 17px; }
    .round { width: 32px; height: 32px; border-radius: 16px; background: var(--card);
      display: flex; align-items: center; justify-content: center; }
    .round svg { width: 17px; height: 17px; }
    .tabs { position: relative; display: flex; gap: 2px; padding: 3px; border-radius: 12px; background: var(--line); }
    .tabs button { flex: 1; padding: 7px 0; border-radius: 9px; font-size: 14px; font-weight: 600; }
    .tabs button { position: relative; }
    .tabs::before { content: ''; position: absolute; top: 3px; bottom: 3px; left: 3px;
      width: calc(50% - 4px); border-radius: 9px; background: var(--pick);
      box-shadow: 0 1px 4px rgba(0,0,0,.18); transition: transform .4s var(--spring); }
    .tabs.second::before { transform: translateX(calc(100% + 2px)); }
    .page { --from: -18px; animation: slide .3s ease-out; }
    .page + .page { --from: 18px; }
    @keyframes slide { from { opacity: 0; transform: translateX(var(--from)); } }
    .card { margin-top: 10px; border-radius: 16px; background: var(--card); overflow: hidden; }
    .card > * + * { border-top: 1px solid var(--line); }
    .row, .group { display: flex; align-items: center; gap: 12px; width: 100%;
      box-sizing: border-box; min-height: 46px; padding: 8px 12px; text-align: left; transition: background .25s; }
    .row:active, .group:active { background: var(--line); transition: none; }
    .row span, .group span { flex: 1; }
    .main { font-weight: 600; }
    .main small { display: block; font-weight: 400; font-size: 12px; color: var(--soft); }
    .group { font-weight: 500; }
    .group em { font-style: normal; font-size: 13px; color: var(--soft); }
    .group svg { width: 16px; height: 16px; color: var(--soft); transition: transform .2s; }
    .items { display: grid; grid-template-rows: 0fr; visibility: hidden; border: 0 !important;
      transition: grid-template-rows .3s ease, visibility .3s; }
    .items > div { overflow: hidden; min-height: 0; }
    .items > div > * { border-top: 1px solid var(--line); }
    .expanded .items { grid-template-rows: 1fr; visibility: visible; }
    .expanded .group svg { transform: rotate(180deg); }
    .row i { position: relative; flex: none; width: 44px; height: 26px; border-radius: 13px;
      background: var(--off); transition: background .3s ease; }
    .row i::after { content: ''; position: absolute; top: 2px; left: 2px; width: 22px; height: 22px;
      border-radius: 11px; background: #fff; box-shadow: 0 2px 5px rgba(0,0,0,.25);
      transition: left .35s var(--spring), width .2s ease; }
    .row:active i::after { width: 27px; }
    .row[aria-checked="true"]:active i::after { left: 15px; }
    .row[aria-checked="true"] i { background: #34c759; }
    .row[aria-checked="true"] i::after { left: 20px; }
    .card { transition: opacity .25s; }
    .dim { opacity: .4; pointer-events: none; }
    .float, .round { transition: transform .25s var(--spring); }
    .float:active, .round:active { transform: scale(.9); }
    .float { width: 48px; height: 48px; padding: 3px; border-radius: 24px;
      box-shadow: 0 6px 20px rgba(0,0,0,.25), inset 0 1px 0 var(--rim);
      touch-action: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .float svg.chick { width: 40px; height: 40px; vertical-align: middle; }
    .tab { display: none; width: 14px; height: 48px; opacity: .7;
      border-radius: 10px 0 0 10px; box-shadow: 0 2px 8px rgba(0,0,0,.3); }
    .left .tab { border-radius: 0 10px 10px 0; }
    .hidden .tab { display: block; }
    .hidden .float, .hidden .panel { display: none; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  `;

  const root = el('div', 'root');
  const panel = el('div', 'panel');

  // Follows the iPad's appearance until you tap the moon
  const isDark = () => ('dark' in settings)
    ? settings.dark
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const applyTheme = () => root.classList.toggle('dark', isDark());

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {}
  }

  function makeRow(id, label, iconName) {
    const row = el('button', 'row');
    row.setAttribute('role', 'switch');
    row.setAttribute('aria-checked', String(isOn(id)));
    row.append(icon(iconName), el('span', '', label), el('i'));
    row.addEventListener('click', () => {
      settings[id] = !isOn(id);
      row.setAttribute('aria-checked', String(isOn(id)));
      save();
      apply();
    });
    return row;
  }

  function roundButton(label, iconName) {
    const b = el('button', 'round');
    b.setAttribute('aria-label', label);
    b.appendChild(icon(iconName));
    return b;
  }

  const head = el('div', 'head');
  const hide = roundButton('Hide the floating button', 'eyeoff');
  const theme = roundButton('Light or dark', 'moon');
  theme.addEventListener('click', () => {
    settings.dark = !isDark();
    save();
    applyTheme();
  });
  head.append(chick(), el('b', '', 'Study Mode'), hide, theme);

  const tabs = el('div', 'tabs');
  const pages = [];
  panel.append(head, tabs);

  // One page per tab: its main switch on top, its options underneath
  function addPage(name, mainId, title, note) {
    const pick = el('button', '', name);
    pick.setAttribute('role', 'tab');
    const page = el('div', 'page');
    const mainCard = el('div', 'card');
    const main = makeRow(mainId, title, mainId === 'master' ? 'book' : 'autoplay');
    main.classList.add('main');
    main.querySelector('span').appendChild(el('small', '', note));
    mainCard.appendChild(main);
    const list = el('div', 'card');
    const dim = () => list.classList.toggle('dim', !isOn(mainId));
    main.addEventListener('click', dim);
    dim();
    page.append(mainCard, list);
    panel.appendChild(page);
    pages.push({ pick, page });
    pick.addEventListener('click', () => show(pick));
    tabs.appendChild(pick);
    return list;
  }

  function show(pick) {
    tabs.classList.toggle('second', pick !== pages[0].pick);
    pages.forEach((p) => {
      p.page.hidden = p.pick !== pick;
      p.pick.setAttribute('aria-selected', String(p.pick === pick));
    });
  }

  const blockList = addPage('Block', 'master', 'Block distractions', 'Switch on what to hide');
  const toolList = addPage('Player', 'tools', 'Player tools', 'Works without blocking');

  GROUPS.forEach(([title, ids]) => {
    if (ids === TOOLS) {
      ids.forEach((id) => toolList.appendChild(makeRow(id, LABELS[id], id)));
      return;
    }
    const section = el('div');
    const heading = el('button', 'group');
    const count = el('em');
    const tally = () => {
      count.textContent = ids.filter(isOn).length + ' of ' + ids.length;
    };
    heading.append(el('span', '', title), count, icon('chevron'));
    // Only one section open at a time keeps the list short
    heading.addEventListener('click', () => {
      const open = !section.classList.contains('expanded');
      Array.from(blockList.children).forEach((c) => c.classList.remove('expanded'));
      section.classList.toggle('expanded', open);
    });
    const items = el('div', 'items');
    const inner = el('div');
    items.appendChild(inner);
    ids.forEach((id) => {
      const row = makeRow(id, LABELS[id], id);
      row.addEventListener('click', tally);
      inner.appendChild(row);
    });
    tally();
    section.append(heading, items);
    blockList.appendChild(section);
  });
  show(pages[0].pick);

  const button = el('button', 'float');
  button.setAttribute('aria-label', 'Study Mode');
  button.appendChild(chick());
  // Small edge tab that brings a hidden button back
  const tab = el('button', 'tab');
  tab.setAttribute('aria-label', 'Show Study Mode');

  // Where the button sits: which side, and how far up the screen (0 to 1)
  function place() {
    const pos = settings.pos || { side: 'right', y: 0.12 };
    const height = window.innerHeight;
    const up = Math.min(Math.max(pos.y * height, 8), height - 60);
    const topHalf = up > height / 2;
    const edge = settings.hidden ? '0px' : '16px';
    root.style.left = pos.side === 'left' ? edge : 'auto';
    root.style.right = pos.side === 'right' ? edge : 'auto';
    // The menu opens toward the middle of the screen
    root.style.top = topHalf ? (height - up - 48) + 'px' : 'auto';
    root.style.bottom = topHalf ? 'auto' : up + 'px';
    root.classList.toggle('below', topHalf);
    root.classList.toggle('left', pos.side === 'left');
    root.classList.toggle('hidden', !!settings.hidden);
    const room = topHalf ? up : height - up - 48;
    panel.style.maxHeight = Math.max(room - 24, 160) + 'px';
  }

  hide.addEventListener('click', () => {
    settings.hidden = true;
    root.classList.remove('open');
    save();
    place();
  });
  tab.addEventListener('click', () => {
    settings.hidden = false;
    save();
    place();
  });

  // Drag the button anywhere; it settles on the nearer side
  let drag = null;
  let dragged = false;
  button.addEventListener('pointerdown', (event) => {
    const r = button.getBoundingClientRect();
    drag = { x: event.clientX, y: event.clientY,
      dx: event.clientX - r.left, dy: event.clientY - r.top };
    dragged = false;
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', (event) => {
    if (!drag) return;
    if (!dragged && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    dragged = true;
    root.classList.remove('open', 'below');
    const x = event.clientX - drag.dx;
    const y = event.clientY - drag.dy;
    root.style.left = x + 'px';
    root.style.right = 'auto';
    root.style.top = 'auto';
    root.style.bottom = (window.innerHeight - y - 48) + 'px';
  });
  const drop = (event) => {
    if (drag && dragged) {
      settings.pos = {
        side: event.clientX < window.innerWidth / 2 ? 'left' : 'right',
        y: (window.innerHeight - (event.clientY - drag.dy) - 48) / window.innerHeight
      };
      save();
      place();
    }
    drag = null;
  };
  button.addEventListener('pointerup', drop);
  button.addEventListener('pointercancel', drop);
  button.addEventListener('click', () => {
    if (!dragged) root.classList.toggle('open');
    dragged = false;
  });
  window.addEventListener('resize', place);

  applyTheme();
  root.append(panel, button, tab);
  // Safari on iPad only shows the pressed state if something listens for touches
  root.addEventListener('touchstart', () => {}, { passive: true });
  place();
  shadow.append(look, root);

  // Make YouTube's full screen button open Safari's own video player
  document.addEventListener('click', (event) => {
    if (!active('native')) return;
    if (!event.target.closest('.ytp-fullscreen-button, .fullscreen-icon')) return;
    const video = document.querySelector('video');
    if (!video || !video.webkitEnterFullscreen) return;
    try {
      video.webkitEnterFullscreen();
      event.preventDefault();
      event.stopImmediatePropagation();
    } catch (e) {} // not ready yet: YouTube's own full screen takes over
  }, true);

  const isFull = () =>
    !!(document.fullscreenElement || document.webkitFullscreenElement) ||
    !!document.querySelector('ytd-watch-flexy[fullscreen]');
  function markFull() {
    document.documentElement.classList.toggle('study-full', isFull());
    host.style.display = isFull() ? 'none' : 'block';
  }
  document.addEventListener('fullscreenchange', markFull);
  document.addEventListener('webkitfullscreenchange', markFull);

  // Press and hold on the video to play at 2x until you lift your finger
  const holdStyle = document.createElement('style');
  holdStyle.textContent =
    'html.study-hold .ytp-contextmenu { display: none !important; }' +
    '#study-badge { position: fixed; top: 24px; left: 50%; transform: translateX(-50%);' +
    'z-index: 2147483647; padding: 6px 16px; border-radius: 16px; color: #fff;' +
    'background: rgba(0,0,0,.7); font: 600 15px -apple-system, sans-serif;' +
    'pointer-events: none; }' +
    '.html5-video-player, .html5-video-player video {' +
    '-webkit-touch-callout: none; -webkit-user-select: none; }' +
    '.study-speed > :not(.html5-video-container):not(.ytp-caption-window-container)' +
    ' { opacity: 0 !important; }';
  document.documentElement.appendChild(holdStyle);

  const CONTROLS = 'button, a, input, .ytp-chrome-bottom, .ytp-chrome-top, ' +
    '.ytp-popup, [role="slider"]';
  let timer = null;
  let held = null; // { video, player, rate } while 2x is active
  let start = null;
  let swallowUntil = 0;
  const badge = document.createElement('div');
  badge.id = 'study-badge';
  badge.textContent = '2x speed';

  // Is the finger over a video? Works even when something lies on top of it
  function videoAt(x, y) {
    return Array.from(document.querySelectorAll('video')).find((v) => {
      const r = v.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
  }

  function keepPlaying() {
    if (held && held.video.paused) {
      const started = held.video.play();
      if (started) started.catch(() => {});
    }
  }
  // Nothing may pause the video while the finger is down
  document.addEventListener('pause', keepPlaying, true);

  function release() {
    clearTimeout(timer);
    if (!held) return;
    held.video.playbackRate = held.rate;
    held.player.classList.remove('study-speed');
    document.documentElement.classList.remove('study-2x');
    badge.remove();
    held = null;
    swallowUntil = Date.now() + 500;
  }

  window.addEventListener('touchstart', (event) => {
    release();
    const on = active('hold');
    document.documentElement.classList.toggle('study-hold', on);
    if (!on || event.touches.length !== 1) return;
    if (event.target === host || event.target.closest(CONTROLS)) return;
    start = event.touches[0];
    const video = videoAt(start.clientX, start.clientY);
    if (!video) return;
    const player = video.closest('.html5-video-player') || video.parentElement;
    timer = setTimeout(() => {
      held = { video, player, rate: video.playbackRate };
      video.playbackRate = 2;
      player.classList.add('study-speed');
      document.documentElement.classList.add('study-2x');
      keepPlaying();
      (document.fullscreenElement || document.webkitFullscreenElement ||
        document.body).appendChild(badge);
    }, 300);
  }, { capture: true, passive: true });

  // A swipe is not a hold
  window.addEventListener('touchmove', (event) => {
    const t = event.touches[0];
    if (!held && start &&
        Math.hypot(t.clientX - start.clientX, t.clientY - start.clientY) > 12) {
      clearTimeout(timer);
    }
  }, { capture: true, passive: true });

  function end(event) {
    const wasHeld = !!held;
    if (event.type === 'touchend') keepPlaying();
    release();
    if (wasHeld) { // lifting your finger must not also pause the video
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  window.addEventListener('touchend', end, { capture: true, passive: false });
  window.addEventListener('touchcancel', end, { capture: true, passive: false });

  ['click', 'contextmenu'].forEach((type) => {
    window.addEventListener(type, (event) => {
      if (event.target === host || !videoAt(event.clientX, event.clientY)) return;
      if (event.target.closest(CONTROLS)) return;
      if (held || Date.now() < swallowUntil ||
          (type === 'contextmenu' && active('hold'))) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
  });

  // In full screen, hide everything on the video 4 seconds after the last touch
  const idleStyle = document.createElement('style');
  idleStyle.textContent =
    'html.study-idle *, html.study-full.study-2x * { visibility: hidden !important; }' +
    ['video', '.ytp-caption-window-container', '.ytp-caption-window-container *', '#study-badge']
      .flatMap((k) => ['html.study-idle ' + k, 'html.study-full.study-2x ' + k])
      .join(', ') + ' { visibility: visible !important; }' +
    'html.study-idle .html5-video-player > ' +
    ':not(.html5-video-container):not(.ytp-caption-window-container)' +
    ' { opacity: 0 !important; pointer-events: none !important; }';
  document.documentElement.appendChild(idleStyle);

  const root_ = document.documentElement;
  let lastTouch = Date.now();
  let waking = false;

  function wake() {
    lastTouch = Date.now();
    root_.classList.remove('study-idle');
  }
  // The first tap only brings the controls back; it does not pause the video
  window.addEventListener('touchstart', () => {
    waking = root_.classList.contains('study-idle');
    wake();
  }, { capture: true, passive: true });
  window.addEventListener('touchend', (event) => {
    lastTouch = Date.now();
    if (waking) {
      event.preventDefault();
      event.stopImmediatePropagation();
      waking = false;
    }
  }, { capture: true, passive: false });
  window.addEventListener('touchmove', wake, { capture: true, passive: true });
  window.addEventListener('mousemove', wake, true);

  setInterval(function () {
    const video = document.querySelector('video');
    const idle = active('idle') && isFull() &&
      video && !video.paused && Date.now() - lastTouch > 4000;
    root_.classList.toggle('study-idle', !!idle);
  }, 500);

  setInterval(function () {
    // Keep the button on the page and out of the way in full screen
    if (document.body && !host.isConnected) document.body.appendChild(host);
    markFull();
    const path = location.pathname;
    // Leave pages that are switched off
    if ((active('shorts') && path.startsWith('/shorts')) ||
        (active('subs') && path === '/feed/subscriptions')) {
      location.replace('/');
    }
    // Switch the player's autoplay button off
    if (active('autoplay')) {
      const toggle = document.querySelector(
        '.ytp-autonav-toggle-button[aria-checked="true"], ' +
        '.ytm-autonav-toggle-button-container[aria-pressed="true"]');
      if (toggle) toggle.click();
    }
  }, 500);
})();
