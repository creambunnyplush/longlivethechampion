/* =========================================================
   script.js — 홈페이지의 "화면과 움직임" 담당
   · 데이터를 저장하고 꺼내는 일은 store.js가 맡아요 (인터넷 저장소 Supabase).
   · 맨 아래 "✎ 주인장 편집"을 누르면 주인장 로그인 창이 뜨고,
     로그인하면 편집 모드가 켜져요.
   ========================================================= */


/* ---------- 0. 처음 내용 ----------
   아직 아무것도 저장하지 않았을 때 보여 줄 기본 내용이에요. */

const DEFAULTS = {
  ownerName: '크림',
  ownerSub: 'since 2026.03.28',
  side: '안녕하세요, 크림이에요 ^_^\n놀러 와 줘서 고마워요.',
  welcome: 'longlivethechampion에 놀러 온 걸 환영해요.\n천천히 구경하고, 나가기 전에 방명록에 한 줄 남겨 주면 정말 기뻐요 ^_^',
  now: [
    { id: 'now-1', label: '듣는 노래', value: '' },
    { id: 'now-2', label: '보는 것', value: '' },
    { id: 'now-3', label: '먹고 싶은 것', value: '' },
  ],
  profileRows: [
    { id: 'pr-1', label: '별명', value: '크림' },
    { id: 'pr-2', label: '생일', value: '' },
    { id: 'pr-3', label: '좋아하는 것', value: '' },
    { id: 'pr-4', label: '싫어하는 것', value: '' },
    { id: 'pr-5', label: '요즘 목표', value: '내 홈페이지 완성하기!' },
  ],
  profileIntro: '여기에 나를 소개하는 글을 자유롭게 적어요.',
  profilePhoto: null,
  diary: [
    {
      id: 'diary-1',
      date: '2026-12-14',
      meta: '날씨 맑음 · 기분 설렘',
      title: '홈페이지를 만들기 시작했다',
      body: '오늘부터 내 홈페이지를 만들기 시작했다. 아직은 아무것도 모르지만 하나씩 배워 가는 중!\n완성되면 친구들한테 제일 먼저 보여 줘야지.',
      createdAt: '2026-12-14T09:00:00.000Z',
    },
  ],
  photos: [],
  board: {
    cats: [{ id: 'cat-1', name: '자유' }],
    posts: [
      {
        id: 'post-1',
        catId: 'cat-1',
        title: '게시판을 열었어요',
        body: '여기는 하고 싶은 이야기를 자유롭게 적는 게시판이에요.',
        createdAt: '2026-12-14T09:00:00.000Z',
      },
    ],
  },
  bgm: { title: '', artist: '', cover: null },
};
// (방명록은 따로 된 표에 저장돼서 여기 없어요)

const state = {};          // 지금 화면에 보이는 모든 내용
let editing = false;       // 편집 모드인지
let diaryEditId = null;    // 다이어리: null = 닫힘, 'new' = 새 글, 그 밖 = 고치는 글 id
let boardFilter = 'all';   // 게시판: 지금 고른 카테고리
let boardView = { mode: 'list' };  // 게시판: list(목록) / read(글 보기) / write(글쓰기)
let catManagerOpen = false;


/* ---------- 1. 작은 도우미 함수들 ---------- */

const $ = (id) => document.getElementById(id);

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "2026.12.14"
function formatDay(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.replaceAll('-', '.');
  const d = new Date(value);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

// "2026.12.14 15:30"
function formatDateTime(value) {
  const d = new Date(value);
  return `${formatDay(value)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// "12.14"
function formatShort(value) {
  return formatDay(value).slice(5);
}

// 글자는 항상 textContent로 넣어요 (누가 이상한 코드를 써도 실행되지 않게)
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, className, onClick) {
  const b = el('button', className, label);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

// 지우기처럼 되돌릴 수 없는 버튼은 한 번 더 눌러야 실행돼요 (실수 방지)
// 첫 번째로 누르면 글자가 "정말 삭제?"로 바뀌고, 3초 안에 다시 누르면 실행돼요.
function armButton(b, confirmLabel, onConfirm) {
  const label = b.textContent;
  let timer = null;
  b.addEventListener('click', () => {
    if (b.classList.contains('is-armed')) {
      clearTimeout(timer);
      b.classList.remove('is-armed');
      b.textContent = label;
      onConfirm();
      return;
    }
    b.classList.add('is-armed');
    b.textContent = confirmLabel;
    timer = setTimeout(() => {
      b.classList.remove('is-armed');
      b.textContent = label;
    }, 3000);
  });
  return b;
}

function confirmButton(label, className, confirmLabel, onConfirm) {
  const b = el('button', className, label);
  b.type = 'button';
  return armButton(b, confirmLabel, onConfirm);
}

function textInput(value, placeholder, onInput) {
  const input = el('input', 'edit-input');
  input.type = 'text';
  input.value = value;
  input.placeholder = placeholder;
  input.addEventListener('input', () => onInput(input.value));
  return input;
}

function textArea(value, placeholder, onInput, rows = 4) {
  const area = el('textarea', 'edit-area');
  area.value = value;
  area.placeholder = placeholder;
  area.rows = rows;
  area.addEventListener('input', () => onInput(area.value));
  return area;
}

function field(labelText, control) {
  const label = el('label', 'field');
  label.append(el('span', 'field-label', labelText), control);
  return label;
}

function moveItem(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return false;
  [list[index], list[target]] = [list[target], list[index]];
  return true;
}


/* ---------- 다이어리·게시판 본문 (HTML 쓰기) ----------
   본문에 HTML이 있으면 꾸밈으로 보여 줘요.
   안전 필터: 허락한 태그·꾸밈만 새로 만들어 옮겨 담고,
   스크립트·클릭하면 실행되는 코드·화면을 덮는 꾸밈 같은 위험한 건 버려요.
   (방명록은 여기를 쓰지 않아서 계속 글자만 보여요) */
const RichText = (() => {
  // 그대로 살려 주는 태그
  const KEEP = new Set([
    'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del', 'ins', 'mark', 'small', 'big', 'sub', 'sup',
    'br', 'wbr', 'p', 'div', 'span', 'font', 'center', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'blockquote', 'pre', 'code', 'kbd', 'q', 'cite', 'abbr', 'hr', 'ul', 'ol', 'li', 'dl', 'dt', 'dd',
    'a', 'img', 'figure', 'figcaption', 'details', 'summary', 'marquee', 'ruby', 'rt', 'rp',
    'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'iframe',
  ]);
  // 안에 든 것까지 통째로 버리는 태그 (나머지 모르는 태그는 껍데기만 벗기고 글자는 남겨요)
  const DROP = new Set([
    'script', 'style', 'noscript', 'template', 'object', 'embed', 'applet', 'frame', 'frameset',
    'form', 'input', 'button', 'select', 'textarea', 'svg', 'math', 'link', 'meta', 'base', 'title', 'head',
  ]);
  // 줄 단위로 놓이는 태그 (이 앞뒤의 엔터는 줄바꿈으로 치지 않아요)
  const BLOCK = new Set([
    'p', 'div', 'center', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'hr', 'ul', 'ol', 'li',
    'dl', 'dt', 'dd', 'figure', 'figcaption', 'details', 'summary', 'marquee', 'iframe',
    'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
  ]);
  // 안에 글자가 오면 안 되는 태그 (줄맞춤용 빈칸·엔터는 버려요)
  const NO_TEXT = new Set(['ul', 'ol', 'dl', 'table', 'thead', 'tbody', 'tfoot', 'tr']);

  // 태그별로 남겨 주는 속성
  const ATTRS = {
    '*': ['title', 'style', 'align', 'dir', 'lang'],
    a: ['href'],
    img: ['src', 'alt', 'width', 'height'],
    font: ['color', 'size', 'face'],
    table: ['width', 'border', 'cellpadding', 'cellspacing', 'bgcolor'],
    tr: ['bgcolor', 'valign'],
    td: ['colspan', 'rowspan', 'width', 'bgcolor', 'valign'],
    th: ['colspan', 'rowspan', 'width', 'bgcolor', 'valign'],
    ol: ['start', 'type', 'reversed'],
    li: ['value'],
    details: ['open'],
    marquee: ['direction', 'behavior', 'scrollamount', 'scrolldelay', 'loop', 'width', 'height', 'bgcolor'],
    iframe: ['src', 'width', 'height', 'title'],
  };
  const VALUE_OK = {
    width: /^\d+(\.\d+)?%?$/,
    height: /^\d+(\.\d+)?%?$/,
    border: /^\d+$/, cellpadding: /^\d+$/, cellspacing: /^\d+$/,
    colspan: /^\d+$/, rowspan: /^\d+$/, start: /^-?\d+$/, value: /^-?\d+$/,
    scrollamount: /^\d+$/, scrolldelay: /^\d+$/, loop: /^-?\d+$/,
    size: /^[+-]?[1-7]$/,
    color: /^[#\w\s(),.%-]+$/, bgcolor: /^[#\w\s(),.%-]+$/,
    face: /^[^<>(){};:]+$/,
    align: /^(left|right|center|justify|top|middle|bottom)$/i,
    valign: /^(top|middle|bottom|baseline)$/i,
    direction: /^(left|right|up|down)$/i,
    behavior: /^(scroll|slide|alternate)$/i,
    type: /^[1aAiI]$/,
    dir: /^(ltr|rtl|auto)$/i,
  };

  // style="..." 안에서 허락하는 꾸밈 (position처럼 화면을 덮을 수 있는 건 빠져 있어요)
  const CSS_PREFIX = [
    'color', 'background', 'font', 'text-', 'line-height', 'letter-spacing', 'word-spacing', 'white-space',
    'margin', 'padding', 'border', 'outline', 'width', 'height', 'min-', 'max-', 'display', 'vertical-align',
    'float', 'clear', 'opacity', 'box-shadow', 'list-style', 'overflow', 'image-rendering', 'object-fit',
    'aspect-ratio', 'gap', 'row-gap', 'column-gap', 'justify-content', 'align-items', 'flex', 'writing-mode',
    'box-sizing', 'filter', 'word-break', 'overflow-wrap',
  ];
  // 바깥 사진·파일을 몰래 불러오거나 코드를 끼워 넣을 수 있는 값은 버려요
  const CSS_BAD = /url\s*\(|image-set|image\s*\(|expression|javascript:|@import|\\|<|>/i;

  // 영상은 유튜브·스포티파이 '퍼가기' 주소만 받아요
  const EMBEDS = [
    { re: /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\/[\w-]+([?#][^\s"'<>]*)?$/i, cls: 'rich-video' },
    { re: /^https:\/\/open\.spotify\.com\/embed\/[\w/-]+([?#][^\s"'<>]*)?$/i, cls: 'rich-music' },
  ];

  const looksLikeHTML = (text) => /<[a-z!/][^>]*>|&(#\d+|#x[\da-f]+|[a-z]+\d*);/i.test(text);

  const tagOf = (node) => (node && node.nodeType === 1 ? node.localName : '');
  const isBlock = (node) => BLOCK.has(tagOf(node)) || DROP.has(tagOf(node));

  // 주석(<!-- -->)은 건너뛰고 옆 노드를 찾아요
  function sibling(node, dir) {
    let n = node[dir];
    while (n && n.nodeType === 8) n = n[dir];
    return n;
  }

  function copyStyle(from, to) {
    const st = from.style;
    if (!st) return;
    for (let i = 0; i < st.length; i += 1) {
      const prop = st[i];
      const value = st.getPropertyValue(prop);
      if (!CSS_PREFIX.some((p) => prop.startsWith(p))) continue;
      if (CSS_BAD.test(value)) continue;
      to.style.setProperty(prop, value, st.getPropertyPriority(prop));
    }
  }

  function safeLink(href) {
    const url = href.trim();
    if (url.startsWith('#')) return { url, outside: false };
    if (/^(https?:|mailto:)/i.test(url)) return { url, outside: true };
    return null;
  }

  function copyElement(src) {
    const tag = src.localName;
    let dst;

    if (tag === 'iframe') {
      const url = (src.getAttribute('src') || '').trim();
      const embed = EMBEDS.find((e) => e.re.test(url));
      if (!embed) return null;
      dst = document.createElement('iframe');
      dst.src = url;
      dst.className = embed.cls;
      dst.title = src.getAttribute('title') || '퍼온 영상';
      dst.loading = 'lazy';
      dst.referrerPolicy = 'strict-origin-when-cross-origin';
      dst.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
      dst.setAttribute('allowfullscreen', '');
      dst.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox');
      if (embed.cls === 'rich-music') {
        const h = src.getAttribute('height');
        dst.height = h && /^\d+$/.test(h) ? h : '152';
      }
      return dst;
    }

    dst = document.createElement(tag);
    const allowed = [...ATTRS['*'], ...(ATTRS[tag] || [])];

    for (const name of allowed) {
      if (!src.hasAttribute(name)) continue;
      const value = src.getAttribute(name);

      if (name === 'style') { copyStyle(src, dst); continue; }

      if (name === 'href') {
        const link = safeLink(value);
        if (!link) continue;
        dst.setAttribute('href', link.url);
        if (link.outside) {
          dst.target = '_blank';
          dst.rel = 'noopener noreferrer nofollow';
        }
        continue;
      }

      if (name === 'src') {
        if (!/^https?:\/\//i.test(value.trim())) continue;
        dst.setAttribute('src', value.trim());
        dst.loading = 'lazy';
        dst.decoding = 'async';
        dst.referrerPolicy = 'no-referrer';
        continue;
      }

      if (VALUE_OK[name] && !VALUE_OK[name].test(value.trim())) continue;
      dst.setAttribute(name, value);
    }

    if (tag === 'img' && !dst.hasAttribute('src')) return null;
    return dst;
  }

  // 글자 속 엔터를 줄바꿈(<br>)으로 바꿔요. 태그로 줄이 이미 나뉘는 자리의 엔터는 빼요.
  function copyText(src, parentTag, out) {
    let text = src.data;
    if (NO_TEXT.has(parentTag)) {
      if (text.trim()) out.append(text.trim());
      return;
    }
    const prev = sibling(src, 'previousSibling');
    const next = sibling(src, 'nextSibling');
    const atStart = prev ? (isBlock(prev) || tagOf(prev) === 'br') : true;
    const atEnd = next ? isBlock(next) : true;
    if (atStart) text = text.replace(/^[ \t]*\r?\n/, '');
    if (atEnd) text = text.replace(/\r?\n[ \t]*$/, '');

    text.split(/\r?\n/).forEach((line, i) => {
      if (i > 0) out.append(document.createElement('br'));
      if (line) out.append(line);
    });
  }

  function copyChildren(from, to, inPre) {
    for (const node of from.childNodes) {
      if (node.nodeType === 3) {
        if (inPre) to.append(node.data);
        else copyText(node, tagOf(from), to);
        continue;
      }
      if (node.nodeType !== 1) continue;

      const tag = node.localName;
      if (DROP.has(tag)) continue;
      if (!KEEP.has(tag)) {
        copyChildren(node, to, inPre);  // 모르는 태그는 껍데기만 벗겨요
        continue;
      }
      const copy = copyElement(node);
      if (!copy) continue;
      if (tag !== 'iframe') copyChildren(node, copy, inPre || tag === 'pre');
      to.append(copy);
    }
  }

  // 본문 글을 화면에 붙일 상자로 만들어요
  function render(text, className = 'post-text') {
    const box = el('div', className);
    const body = String(text ?? '');
    if (!looksLikeHTML(body)) {
      box.textContent = body;  // HTML이 없으면 예전처럼 글자 그대로
      return box;
    }
    box.classList.add('rich');
    const doc = new DOMParser().parseFromString(body, 'text/html');  // 화면 밖에서만 읽어서, 이 단계에선 아무것도 실행되지 않아요
    copyChildren(doc.body, box, false);
    return box;
  }

  return { render };
})();

// 본문 쓰는 칸 위에 붙는 꾸미기 단추 + 미리보기
function richToolbar(area) {
  const SNIPPETS = [
    ['굵게', '<b>', '</b>', '글자'],
    ['기울임', '<i>', '</i>', '글자'],
    ['밑줄', '<u>', '</u>', '글자'],
    ['보라색', '<span style="color:#7b5ae0">', '</span>', '글자'],
    ['크게', '<span style="font-size:20px">', '</span>', '글자'],
    ['가운데', '<center>', '</center>', '글자'],
    ['흐르는 글씨', '<marquee>', '</marquee>', '글자'],
    ['링크', '<a href="https://">', '</a>', '글자'],
    ['사진', '<img src="', '">', '사진 주소'],
  ];

  const wrap = el('div', 'rich-tools');
  const buttons = el('div', 'rich-buttons');
  SNIPPETS.forEach(([label, before, after, sample]) => {
    buttons.append(button(label, 'mini-btn', () => {
      const { selectionStart: s, selectionEnd: e, value } = area;
      const inner = value.slice(s, e) || sample;
      area.setRangeText(before + inner + after, s, e, 'end');
      area.setSelectionRange(s + before.length, s + before.length + inner.length);
      area.focus();
      area.dispatchEvent(new Event('input'));
    }));
  });

  const preview = el('div', 'rich-preview');
  preview.hidden = true;
  const update = () => {
    preview.replaceChildren(
      el('span', 'rich-preview-label', '미리보기'),
      RichText.render(area.value || '(아직 비어 있어요)'),
    );
  };
  const toggle = button('미리보기', 'mini-btn', () => {
    preview.hidden = !preview.hidden;
    toggle.classList.toggle('is-on', !preview.hidden);
    if (!preview.hidden) update();
  });
  area.addEventListener('input', () => { if (!preview.hidden) update(); });
  buttons.append(toggle);

  const hint = el('p', 'rich-hint',
    'HTML을 쓸 수 있어요. 엔터를 치면 그대로 줄이 바뀌어요. '
    + '유튜브 영상은 영상 아래 [공유 → 퍼가기]에 나오는 코드를 그대로 붙여 넣으면 돼요. '
    + '사진 주소는 사진 위에서 오른쪽 클릭 → [이미지 주소 복사]로 얻을 수 있어요.');

  wrap.append(buttons, hint);
  return { tools: wrap, preview };
}


/* ---------- 2. 저장하기 ---------- */

const saveTimers = {};
let savesInFlight = 0;  // 지금 인터넷으로 보내는 중인 저장 개수

function showSaveStatus(ok) {
  if (!editing) return;
  $('save-status').textContent =
    ok === null ? '저장 중…'
      : ok ? '저장했어요 ✓'
        : '저장하지 못했어요 ✕ 인터넷 연결을 확인하고 다시 고쳐 주세요.';
}

async function saveNow(key) {
  clearTimeout(saveTimers[key]);
  delete saveTimers[key];
  savesInFlight += 1;
  showSaveStatus(null);
  const ok = await Store.save(key, state[key]);
  savesInFlight -= 1;
  showSaveStatus(ok);
  return ok;
}

// 글자를 칠 때마다 저장하지 않고, 손을 멈추면 잠시 뒤에 저장해요
function saveLater(key) {
  clearTimeout(saveTimers[key]);
  showSaveStatus(null);
  saveTimers[key] = setTimeout(() => saveNow(key), 500);
}

function flushSaves() {
  Object.keys(saveTimers).forEach((key) => saveNow(key));
}

window.addEventListener('pagehide', flushSaves);

// 아직 저장이 안 끝났는데 창을 닫으려 하면 한 번 붙잡아요
window.addEventListener('beforeunload', (event) => {
  if (Object.keys(saveTimers).length === 0 && savesInFlight === 0) return;
  flushSaves();
  event.preventDefault();
  event.returnValue = '';
});


/* ---------- 3. 메뉴 탭 ---------- */

const tabs = document.querySelectorAll('.tab');
const pages = document.querySelectorAll('.page');
const contentPanel = document.querySelector('.content-panel');

// 창 위 주소창에 보이는 이름
const ADDRESS = {
  home: 'home', profile: 'profile', diary: 'diary',
  photos: 'album', board: 'board', guestbook: 'guestbook',
};

function showPage(name) {
  $('address-page').textContent = ADDRESS[name] || name;
  tabs.forEach((tab) => {
    tab.setAttribute('aria-current', tab.dataset.page === name ? 'true' : 'false');
  });
  pages.forEach((page) => {
    page.classList.toggle('is-active', page.id === `page-${name}`);
  });
  contentPanel.scrollTop = 0;
  try {
    history.replaceState(null, '', `#${name}`);
  } catch {
    // 주소를 못 바꿔도 페이지는 잘 바뀌어요
  }
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    // 게시판 탭을 누르면 글 보기에서 목록으로 돌아가요
    if (tab.dataset.page === 'board' && boardView.mode === 'read') {
      boardView = { mode: 'list' };
      renderBoard();
    }
    showPage(tab.dataset.page);
  });
});


/* ---------- 4. 편집 모드 켜고 끄기 ---------- */

let leaveArmed = false;

function setEditing(on) {
  // 쓰던 글이 있으면 한 번은 멈추고 알려 줘요. 한 번 더 누르면 그냥 끝내요.
  const hasDraft = diaryEditId !== null || boardView.mode === 'write';
  if (!on && hasDraft && !leaveArmed) {
    leaveArmed = true;
    $('save-status').textContent = '쓰던 글이 아직 저장되지 않았어요. 한 번 더 누르면 저장하지 않고 끝내요.';
    setTimeout(() => { leaveArmed = false; }, 4000);
    return;
  }
  leaveArmed = false;

  if (!on) {
    flushSaves();
    diaryEditId = null;
    if (boardView.mode === 'write') boardView = { mode: 'list' };
    catManagerOpen = false;
  }

  editing = on;
  document.body.classList.toggle('editing', on);
  $('edit-bar').hidden = !on;
  $('edit-toggle').textContent = on ? '✎ 편집 중' : '✎ 주인장 편집';
  $('save-status').textContent = '';
  renderAll();
}

let loadFailed = false;  // 처음에 저장소에서 못 불러왔으면 편집을 막아요 (빈 내용으로 덮어쓰지 않게)

$('edit-toggle').addEventListener('click', async () => {
  if (editing) {
    setEditing(false);
    return;
  }
  if (loadFailed) {
    showNotice('인터넷 저장소에 연결되지 않아서 지금은 편집할 수 없어요. 새로고침해 주세요.');
    return;
  }
  if (await Store.isOwner()) setEditing(true);
  else openLogin();
});

$('edit-done').addEventListener('click', () => setEditing(false));

// 로그아웃: 편집을 끝내고 로그인도 풀어요
$('logout').addEventListener('click', async () => {
  setEditing(false);
  if (!editing) await Store.signOut();  // 쓰던 글이 있어서 편집이 안 끝났으면 로그아웃도 안 해요
});

// 주인장 로그인 창
const loginDialog = $('login');

function openLogin() {
  $('login-msg').textContent = '';
  loginDialog.showModal();
  $('login-email').focus();
}

$('login-cancel').addEventListener('click', () => loginDialog.close());

$('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  $('login-msg').textContent = '확인하는 중…';

  const result = await Store.signIn(form.elements.email.value.trim(), form.elements.password.value);
  submit.disabled = false;
  if (!result.ok) {
    $('login-msg').textContent = result.message;
    return;
  }
  form.reset();
  loginDialog.close();
  setEditing(true);
});

// 화면 맨 위 알림 띠 (연결 문제 같은 것)
function showNotice(message) {
  $('notice').textContent = message;
  $('notice').hidden = !message;
}


/* ---------- 5. 자유롭게 쓰는 글 상자 (왼쪽 소개, 환영 인사, 자기소개 한마디) ---------- */

function renderFreeText(boxId, key, placeholder) {
  const box = $(boxId);
  box.replaceChildren();
  if (editing) {
    const rows = Math.max(3, state[key].split('\n').length + 1);
    box.append(textArea(state[key], placeholder, (value) => {
      state[key] = value;
      saveLater(key);
    }, rows));
  } else {
    box.textContent = state[key];
  }
}

// 한 줄짜리 글 (이름, 이름 아래 한 줄, 오늘의 기분)
function renderInlineText(boxId, key, placeholder, maxLength = 30) {
  const box = $(boxId);
  box.replaceChildren();
  if (editing) {
    const input = textInput(state[key], placeholder, (value) => {
      state[key] = value;
      saveLater(key);
    });
    input.classList.add('inline-input');
    input.maxLength = maxLength;
    box.append(input);
  } else {
    box.textContent = state[key];
  }
}

// 제목 아래 바로가기 (+ 방명록 남기기, + 사진첩 구경)
document.querySelectorAll('[data-go]').forEach((link) => {
  link.addEventListener('click', () => {
    showPage(link.dataset.go);
    if (link.dataset.go === 'guestbook') $('gb-writer').focus();
  });
});


/* ---------- 6. 항목 목록 (프로필 항목, 요즘 나는) ----------
   편집 모드에서 항목 이름과 내용을 고치고, 순서를 바꾸고, 지우고, 추가할 수 있어요. */

function renderRows(boxId, key, style) {
  const box = $(boxId);
  const rows = state[key];
  box.replaceChildren();

  if (!editing) {
    if (rows.length === 0) {
      box.append(el('p', 'empty', '아직 적은 내용이 없어요'));
      return;
    }
    if (style === 'table') {
      const table = el('table', 'qa');
      rows.forEach((row) => {
        const tr = el('tr');
        tr.append(el('th', '', row.label), el('td', '', row.value || '-'));
        table.append(tr);
      });
      box.append(table);
    } else {
      const ul = el('ul', 'now');
      rows.forEach((row) => {
        const li = el('li');
        li.append(el('span', 'label', row.label), document.createTextNode(row.value || '-'));
        ul.append(li);
      });
      box.append(ul);
    }
    return;
  }

  const rerender = () => renderRows(boxId, key, style);
  const list = el('div', 'row-editor');

  rows.forEach((row, index) => {
    const line = el('div', 'row-edit');

    const label = textInput(row.label, '항목 이름', (value) => {
      row.label = value;
      saveLater(key);
    });
    label.classList.add('row-label');

    const value = textInput(row.value, '내용', (text) => {
      row.value = text;
      saveLater(key);
    });
    value.classList.add('row-value');

    const up = button('▲', 'mini-btn', () => {
      if (moveItem(rows, index, -1)) { saveNow(key); rerender(); }
    });
    up.disabled = index === 0;
    up.setAttribute('aria-label', '위로 올리기');

    const down = button('▼', 'mini-btn', () => {
      if (moveItem(rows, index, 1)) { saveNow(key); rerender(); }
    });
    down.disabled = index === rows.length - 1;
    down.setAttribute('aria-label', '아래로 내리기');

    const del = confirmButton('삭제', 'mini-btn danger', '정말 삭제?', () => {
      rows.splice(rows.indexOf(row), 1);
      saveNow(key);
      rerender();
    });

    line.append(label, value, up, down, del);
    list.append(line);
  });

  const add = button('+ 항목 추가', 'mini-btn add', () => {
    rows.push({ id: uid(), label: '', value: '' });
    saveNow(key);
    rerender();
    box.querySelector('.row-edit:last-child .row-label')?.focus();
  });

  box.append(list, add);
}


/* ---------- 7. 사진 줄이기 ----------
   사진첩: 원본은 그대로 저장하고, 목록에 띄울 작은 미리보기를 따로 만들어요.
           (목록은 미리보기로 빠르게, 누르면 원본으로 크게)
   프로필 사진·앨범 표지: 작게 보이는 자리라 알맞은 크기로 줄여서 저장해요. */

const MAX_PHOTO_MB = 50;  // 사진 한 장 최대 크기

// 어느 브라우저에서나 보이는 사진 형식. 이 밖의 형식(HEIC 등)은 크기는 그대로 두고 JPG로 바꿔서 올려요.
const WEB_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/bmp'];

async function shrinkImage(file, maxSize = 1600, quality = 0.85) {
  if (!file.type.startsWith('image/')) throw new Error('사진 파일이 아니에요');

  // 움직이는 GIF는 줄이면 멈춰 버려서 그대로 올려요
  if (file.type === 'image/gif') {
    if (file.size > 10 * 1024 * 1024) throw new Error('GIF가 너무 커요');
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';  // 투명한 부분은 흰색으로
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!blob) throw new Error('사진을 바꾸지 못했어요');
  return blob;
}

const PHOTO_HELP = '사진을 열지 못했어요. 아이폰의 HEIC 사진이라면 JPG로 바꿔서 올려 주세요.';
const UPLOAD_HELP = '사진을 올리지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.';

// 프로필 사진·앨범 표지처럼 "줄여서 한 장" 올리는 경우
async function uploadSmall(file, maxSize) {
  let blob;
  try {
    blob = await shrinkImage(file, maxSize);
  } catch {
    throw new Error(PHOTO_HELP);
  }
  try {
    return await Store.addPhoto(blob);
  } catch {
    throw new Error(UPLOAD_HELP);
  }
}


/* ---------- 8. 프로필 사진 ---------- */

async function renderProfilePhoto() {
  const box = $('profile-photo');
  const id = state.profilePhoto;
  const url = id ? await Store.photoURL(id) : '';

  box.replaceChildren();
  if (url) {
    const img = el('img');
    img.src = url;
    img.alt = '프로필 사진';
    box.append(img);
  } else {
    box.textContent = editing ? '사진을 올려 주세요' : '';
  }
  $('profile-photo-remove').hidden = !id;
}

$('profile-photo-btn').addEventListener('click', () => $('profile-photo-input').click());

$('profile-photo-input').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    $('save-status').textContent = '사진 올리는 중…';
    const id = await uploadSmall(file, 800);
    const old = state.profilePhoto;
    state.profilePhoto = id;
    if (await saveNow('profilePhoto') && old) Store.removePhoto(old);
    renderProfilePhoto();
  } catch (error) {
    $('save-status').textContent = error.message;
  }
});

armButton($('profile-photo-remove'), '정말 지울까요?', async () => {
  if (!state.profilePhoto) return;
  const old = state.profilePhoto;
  state.profilePhoto = null;
  if (await saveNow('profilePhoto')) Store.removePhoto(old);
  renderProfilePhoto();
});


/* ---------- 9. 사진첩 ---------- */

async function renderGallery() {
  const box = $('gallery');
  const photos = state.photos;

  const cards = await Promise.all(photos.map(async (photo, index) => {
    const { full, small } = await photoURLs(photo);
    const caption = photo.caption || formatDay(photo.createdAt);

    const img = el('img', 'photo-media');
    img.src = small;
    img.alt = caption;
    img.loading = 'lazy';

    if (!editing) {
      const card = button('', 'photo-card', () => openLightbox(full, caption, small));
      card.append(img, el('span', 'photo-cap', caption));
      return card;
    }

    const card = el('div', 'photo-card is-editing');
    const captionInput = textInput(photo.caption, '사진 제목', (value) => {
      photo.caption = value;
      saveLater('photos');
    });

    const tools = el('div', 'item-tools');
    const left = button('◀', 'mini-btn', () => {
      if (moveItem(photos, index, -1)) { saveNow('photos'); renderGallery(); }
    });
    left.disabled = index === 0;
    left.setAttribute('aria-label', '앞으로');

    const right = button('▶', 'mini-btn', () => {
      if (moveItem(photos, index, 1)) { saveNow('photos'); renderGallery(); }
    });
    right.disabled = index === photos.length - 1;
    right.setAttribute('aria-label', '뒤로');

    const del = confirmButton('삭제', 'mini-btn danger', '정말 삭제?', async () => {
      state.photos = state.photos.filter((p) => p.id !== photo.id);
      if (await saveNow('photos')) {
        Store.removePhoto(photo.id);
        if (photo.thumb) Store.removePhoto(photo.thumb);
      }
      renderGallery();
      renderNews();
    });

    tools.append(left, right, del);
    card.append(img, captionInput, tools);
    return card;
  }));

  box.replaceChildren(...cards);
  if (photos.length === 0) {
    box.append(el('p', 'empty', editing ? '"+ 사진 올리기"를 눌러 첫 사진을 올려 보세요.' : '아직 사진이 없어요.'));
  }
  renderRecentPhotos();
}

// 원본 주소와 미리보기 주소 (미리보기가 없는 옛 사진은 원본을 같이 써요)
async function photoURLs(photo) {
  const full = await Store.photoURL(photo.id);
  const small = photo.thumb ? await Store.photoURL(photo.thumb) : full;
  return { full, small };
}

// 홈: 사진첩 맨 앞의 사진 4장
async function renderRecentPhotos() {
  const box = $('recent-photos');
  const recent = state.photos.slice(0, 4);
  if (recent.length === 0) {
    box.replaceChildren(el('p', 'empty', '아직 사진이 없어요.'));
    return;
  }
  const thumbs = await Promise.all(recent.map(async (photo) => {
    const { full, small } = await photoURLs(photo);
    const caption = photo.caption || formatDay(photo.createdAt);
    const thumb = button('', 'thumb', () => openLightbox(full, caption, small));
    thumb.setAttribute('aria-label', caption);
    const img = el('img');
    img.src = small;
    img.alt = caption;
    thumb.append(img);
    return thumb;
  }));
  box.replaceChildren(...thumbs);
}

$('photo-add').addEventListener('click', () => $('photo-input').click());

$('photo-input').addEventListener('change', async (event) => {
  const files = [...event.target.files];
  event.target.value = '';
  if (files.length === 0) return;

  const status = $('photo-status');
  let tooBig = 0;
  let unreadable = 0;
  let failed = 0;

  for (const [i, file] of files.entries()) {
    status.textContent = `사진 올리는 중… (${i + 1}/${files.length})`;
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      tooBig += 1;
      continue;
    }

    // 1) 미리보기 만들기 — 이때 브라우저가 열 수 있는 사진인지도 확인돼요
    //    (움직이는 GIF는 미리보기도 원본 그대로 써요)
    let original;
    let small;
    try {
      original = WEB_TYPES.includes(file.type) ? file : await shrinkImage(file, Infinity, 0.92);
      small = original.type === 'image/gif' ? original : await shrinkImage(original, 600);
    } catch {
      unreadable += 1;
      continue;
    }

    // 2) 인터넷 저장소에 원본과 미리보기 올리기
    try {
      const id = await Store.addPhoto(original);  // 원본 크기 그대로
      const thumb = small === original ? null : await Store.addPhoto(small);
      state.photos.unshift({ id, thumb, caption: '', createdAt: new Date().toISOString() });
      if (!(await saveNow('photos'))) throw new Error('목록 저장 실패');
    } catch {
      failed += 1;
    }
  }

  const done = files.length - tooBig - unreadable - failed;
  const notes = [`${done}장 올렸어요.`];
  if (tooBig) notes.push(`${tooBig}장은 ${MAX_PHOTO_MB}MB보다 커서 못 올렸어요.`);
  if (unreadable) notes.push(`${unreadable}장은 ${PHOTO_HELP}`);
  if (failed) notes.push(`${failed}장은 ${UPLOAD_HELP}`);
  status.textContent = notes.join(' ');
  renderGallery();
  renderNews();
});

// 사진 크게 보기
const lightbox = $('lightbox');

// 작은 미리보기를 먼저 보여 주고, 원본이 다 불러와지면 바꿔요
function openLightbox(url, caption, preview) {
  const img = el('img', 'photo-media');
  img.src = preview || url;
  img.alt = caption;
  if (preview && preview !== url) {
    const original = new Image();
    original.onload = () => { if (img.isConnected) img.src = url; };
    original.src = url;
  }
  $('lightbox-body').replaceChildren(img, el('p', 'lightbox-cap', caption));
  lightbox.showModal();
}

$('lightbox-close').addEventListener('click', () => lightbox.close());

// 사진 바깥(어두운 부분)을 눌러도 닫혀요
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});


/* ---------- 10. 다이어리 ---------- */

function renderDiary() {
  const editorBox = $('diary-editor');
  editorBox.replaceChildren();
  if (editing && diaryEditId) editorBox.append(makeDiaryForm());

  const entries = [...state.diary].sort((a, b) =>
    b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)));

  const list = $('diary-list');
  list.replaceChildren(...entries.map((entry, index) => {
    const details = el('details', 'diary-entry');
    details.open = index === 0;

    const summary = el('summary');
    summary.append(
      el('span', 'diary-date', formatDay(entry.date)),
      el('span', 'diary-title', entry.title || '(제목 없음)'),
    );

    const body = el('div', 'diary-body');
    if (entry.meta) body.append(el('p', 'diary-meta', entry.meta));
    body.append(RichText.render(entry.body));

    if (editing) {
      const tools = el('div', 'item-tools');
      tools.append(
        button('수정', 'mini-btn', () => {
          diaryEditId = entry.id;
          renderDiary();
          $('diary-editor').scrollIntoView({ block: 'nearest' });
        }),
        confirmButton('삭제', 'mini-btn danger', '정말 삭제?', () => {
          state.diary = state.diary.filter((d) => d.id !== entry.id);
          saveNow('diary');
          renderDiary();
          renderNews();
        }),
      );
      body.append(tools);
    }

    details.append(summary, body);
    return details;
  }));

  if (entries.length === 0) list.append(el('p', 'empty', '아직 일기가 없어요.'));
}

function makeDiaryForm() {
  const existing = state.diary.find((d) => d.id === diaryEditId);
  const form = el('form', 'post-form');

  const date = el('input', 'edit-input');
  date.type = 'date';
  date.value = existing?.date || todayISO();
  date.required = true;

  const meta = textInput(existing?.meta || '', '예: 날씨 맑음 · 기분 설렘', () => {});
  const title = textInput(existing?.title || '', '제목', () => {});
  title.required = true;
  title.maxLength = 100;
  const body = textArea(existing?.body || '', '오늘 있었던 일을 적어요', () => {}, 8);

  const actions = el('div', 'form-actions');
  const submit = el('button', 'btn', existing ? '수정하기' : '올리기');
  submit.type = 'submit';
  actions.append(
    button('취소', 'mini-btn', () => { diaryEditId = null; renderDiary(); }),
    submit,
  );

  const rich = richToolbar(body);
  form.append(field('날짜', date), field('날씨·기분 (안 써도 돼요)', meta), field('제목', title), rich.tools, field('내용', body), rich.preview, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = { date: date.value, meta: meta.value.trim(), title: title.value.trim(), body: body.value };
    if (existing) {
      Object.assign(existing, data, { updatedAt: new Date().toISOString() });
    } else {
      state.diary.push({ id: uid(), createdAt: new Date().toISOString(), ...data });
    }
    saveNow('diary');
    diaryEditId = null;
    renderDiary();
    renderNews();
  });

  setTimeout(() => title.focus(), 0);
  return form;
}

$('diary-new').addEventListener('click', () => {
  diaryEditId = 'new';
  renderDiary();
});


/* ---------- 11. 게시판 (카테고리별 글) ---------- */

function catExists(id) {
  return state.board.cats.some((c) => c.id === id);
}

function catName(id) {
  return state.board.cats.find((c) => c.id === id)?.name || '분류 없음';
}

function renderBoard() {
  if (boardFilter !== 'all' && boardFilter !== 'none' && !catExists(boardFilter)) boardFilter = 'all';
  renderCatChips();

  const manager = $('board-cat-manager');
  manager.replaceChildren();
  if (editing && catManagerOpen) manager.append(makeCatManager());

  const view = $('board-view');
  if (boardView.mode === 'read') view.replaceChildren(makePostView(boardView.id));
  else if (boardView.mode === 'write' && editing) view.replaceChildren(makePostForm(boardView.id));
  else view.replaceChildren(makePostList());
}

// 카테고리 버튼 줄
function renderCatChips() {
  const bar = $('board-cats');
  const posts = state.board.posts;
  bar.replaceChildren();

  const chip = (id, name, count) => {
    const b = button(`${name} (${count})`, 'cat-chip', () => {
      boardFilter = id;
      boardView = { mode: 'list' };
      renderBoard();
    });
    b.setAttribute('aria-pressed', String(boardFilter === id));
    return b;
  };

  bar.append(chip('all', '전체', posts.length));
  state.board.cats.forEach((cat) => {
    bar.append(chip(cat.id, cat.name || '(이름 없음)', posts.filter((p) => p.catId === cat.id).length));
  });

  const uncategorized = posts.filter((p) => !catExists(p.catId)).length;
  if (uncategorized) bar.append(chip('none', '분류 없음', uncategorized));

  if (editing) {
    bar.append(button(catManagerOpen ? '카테고리 관리 닫기' : '⚙ 카테고리 관리', 'mini-btn', () => {
      catManagerOpen = !catManagerOpen;
      renderBoard();
    }));
  }
}

// 카테고리 추가·이름 바꾸기·순서·삭제
function makeCatManager() {
  const box = el('div', 'cat-manager');
  const cats = state.board.cats;
  box.append(el('p', 'field-label', '카테고리 이름을 고치거나, 순서를 바꾸거나, 지울 수 있어요.'));

  cats.forEach((cat, index) => {
    const line = el('div', 'row-edit');

    const name = textInput(cat.name, '카테고리 이름', (value) => {
      cat.name = value;
      saveLater('board');
      renderCatChips();
    });
    name.classList.add('row-value');
    name.maxLength = 20;

    const up = button('▲', 'mini-btn', () => {
      if (moveItem(cats, index, -1)) { saveNow('board'); renderBoard(); }
    });
    up.disabled = index === 0;
    up.setAttribute('aria-label', '위로 올리기');

    const down = button('▼', 'mini-btn', () => {
      if (moveItem(cats, index, 1)) { saveNow('board'); renderBoard(); }
    });
    down.disabled = index === cats.length - 1;
    down.setAttribute('aria-label', '아래로 내리기');

    const count = state.board.posts.filter((p) => p.catId === cat.id).length;
    const confirmLabel = count ? `정말 삭제? (글 ${count}개는 "분류 없음"으로)` : '정말 삭제?';
    const del = confirmButton('삭제', 'mini-btn danger', confirmLabel, () => {
      cats.splice(cats.indexOf(cat), 1);
      state.board.posts.forEach((p) => { if (p.catId === cat.id) p.catId = null; });
      saveNow('board');
      renderBoard();
    });

    line.append(name, up, down, del);
    box.append(line);
  });

  box.append(button('+ 카테고리 추가', 'mini-btn add', () => {
    cats.push({ id: uid(), name: '새 카테고리' });
    saveNow('board');
    renderBoard();
    const inputs = $('board-cat-manager').querySelectorAll('.row-value');
    inputs[inputs.length - 1]?.select();
  }));

  return box;
}

function filteredPosts() {
  const posts = [...state.board.posts].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  if (boardFilter === 'all') return posts;
  if (boardFilter === 'none') return posts.filter((p) => !catExists(p.catId));
  return posts.filter((p) => p.catId === boardFilter);
}

// 글 목록
function makePostList() {
  const wrap = el('div');

  if (editing) {
    const top = el('div', 'board-top');
    top.append(button('+ 글쓰기', 'btn', () => {
      boardView = { mode: 'write', id: null };
      renderBoard();
    }));
    wrap.append(top);
  }

  const posts = filteredPosts();
  if (posts.length === 0) {
    wrap.append(el('p', 'empty', '아직 글이 없어요.'));
    return wrap;
  }

  const list = el('ul', 'post-list');
  posts.forEach((post, index) => {
    const li = el('li');
    li.append(
      el('span', 'post-no', String(posts.length - index)),
      el('span', 'tag', catName(post.catId)),
      button(post.title || '(제목 없음)', 'post-title', () => {
        boardView = { mode: 'read', id: post.id };
        renderBoard();
        contentPanel.scrollTop = 0;
      }),
      el('span', 'post-date', formatShort(post.createdAt)),
    );
    list.append(li);
  });
  wrap.append(list);
  return wrap;
}

// 글 하나 보기
function makePostView(id) {
  const post = state.board.posts.find((p) => p.id === id);
  if (!post) {
    boardView = { mode: 'list' };
    return makePostList();
  }

  const article = el('article', 'post-view');
  const head = el('div', 'post-head');
  head.append(
    el('span', 'tag', catName(post.catId)),
    el('h3', 'post-view-title', post.title || '(제목 없음)'),
    el('span', 'post-date', formatDateTime(post.createdAt)),
  );

  const actions = el('div', 'form-actions');
  actions.append(button('← 목록', 'mini-btn', () => {
    boardView = { mode: 'list' };
    renderBoard();
  }));

  if (editing) {
    actions.append(
      button('수정', 'mini-btn', () => {
        boardView = { mode: 'write', id: post.id };
        renderBoard();
      }),
      confirmButton('삭제', 'mini-btn danger', '정말 삭제?', () => {
        state.board.posts = state.board.posts.filter((p) => p.id !== post.id);
        saveNow('board');
        boardView = { mode: 'list' };
        renderBoard();
        renderNews();
      }),
    );
  }

  article.append(head, RichText.render(post.body), actions);
  return article;
}

// 글쓰기·글 고치기
function makePostForm(id) {
  const existing = id ? state.board.posts.find((p) => p.id === id) : null;
  const form = el('form', 'post-form');

  const cat = el('select', 'edit-input');
  [{ id: '', name: '분류 없음' }, ...state.board.cats].forEach((c) => {
    const option = el('option', '', c.name || '(이름 없음)');
    option.value = c.id;
    cat.append(option);
  });
  if (existing) cat.value = catExists(existing.catId) ? existing.catId : '';
  else if (catExists(boardFilter)) cat.value = boardFilter;
  else cat.value = state.board.cats[0]?.id ?? '';

  const title = textInput(existing?.title || '', '제목', () => {});
  title.required = true;
  title.maxLength = 100;
  const body = textArea(existing?.body || '', '내용을 적어요', () => {}, 12);

  const actions = el('div', 'form-actions');
  const submit = el('button', 'btn', existing ? '수정하기' : '올리기');
  submit.type = 'submit';
  actions.append(
    button('취소', 'mini-btn', () => {
      boardView = existing ? { mode: 'read', id: existing.id } : { mode: 'list' };
      renderBoard();
    }),
    submit,
  );

  const rich = richToolbar(body);
  form.append(field('카테고리', cat), field('제목', title), rich.tools, field('내용', body), rich.preview, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = { catId: cat.value || null, title: title.value.trim(), body: body.value };
    let postId;
    if (existing) {
      Object.assign(existing, data, { updatedAt: new Date().toISOString() });
      postId = existing.id;
    } else {
      postId = uid();
      state.board.posts.push({ id: postId, createdAt: new Date().toISOString(), ...data });
    }
    saveNow('board');
    boardView = { mode: 'read', id: postId };
    renderBoard();
    renderNews();
  });

  setTimeout(() => title.focus(), 0);
  return form;
}


/* ---------- 12. 홈: 최근 소식 (다이어리·게시판·사진첩에서 자동으로 모아요) ---------- */

function renderNews() {
  const items = [
    ...state.diary.map((d) => ({
      type: '다이어리', title: d.title, at: d.createdAt || d.date,
      go: () => showPage('diary'),
    })),
    ...state.board.posts.map((p) => ({
      type: '게시판', title: p.title, at: p.createdAt,
      go: () => { boardView = { mode: 'read', id: p.id }; renderBoard(); showPage('board'); },
    })),
    ...state.photos.map((ph) => ({
      type: '사진첩', title: ph.caption || '새 사진', at: ph.createdAt,
      go: () => showPage('photos'),
    })),
  ]
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, 5);

  const list = $('news-list');
  list.replaceChildren();
  if (items.length === 0) {
    list.append(el('li', 'empty', '아직 소식이 없어요.'));
    return;
  }
  items.forEach((item) => {
    const li = el('li');
    li.append(
      el('span', 'tag', item.type),
      button(item.title || '(제목 없음)', 'news-link', item.go),
      el('span', 'date', formatShort(item.at)),
    );
    list.append(li);
  });
}


/* ---------- 13. 방명록 ----------
   누구나 쓸 수 있고, 지우기는 주인장이 편집 모드에서만 할 수 있어요. */

async function reloadGuestbook() {
  try {
    state.guestbook = await Store.listGuestbook();
  } catch {
    $('gb-status').textContent = '방명록을 불러오지 못했어요. 새로고침해 주세요.';
  }
  renderGuestbook();
}

function renderGuestbook() {
  const entries = [...state.guestbook].reverse();  // 새 글이 위로
  $('gb-list').replaceChildren(...entries.map((entry) => {
    const article = el('article', 'gb-entry');
    const head = el('div', 'gb-head');
    const info = el('span', '', entry.createdAt ? formatDateTime(entry.createdAt) : entry.date || '');

    if (editing) {
      info.append(confirmButton('삭제', 'gb-del', '정말 삭제?', async () => {
        if (await Store.removeGuestbook(entry.id)) {
          state.guestbook = state.guestbook.filter((e) => e.id !== entry.id);
          renderGuestbook();
        } else {
          $('save-status').textContent = '방명록 글을 지우지 못했어요 ✕';
        }
      }));
    }

    head.append(el('strong', '', entry.name), info);
    article.append(head, el('p', 'gb-body', entry.message));
    return article;
  }));
}

$('gb-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.writer.value.trim();
  const message = form.elements.message.value.trim();
  if (!name || !message) return;

  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  $('gb-status').textContent = '남기는 중…';
  const ok = await Store.addGuestbook(name, message);
  submit.disabled = false;

  if (!ok) {
    $('gb-status').textContent = '방명록을 남기지 못했어요. 잠시 뒤에 다시 해 주세요.';
    return;
  }
  $('gb-status').textContent = '남겼어요. 고마워요 ^_^';
  form.reset();
  reloadGuestbook();
});


/* ---------- 14. 방문자 수 (TODAY / TOTAL) ----------
   한 브라우저에서 하루에 한 번만 세요. 숫자는 인터넷 저장소에 쌓여요. */

async function countVisit() {
  const today = todayISO();
  const isNew = localStorage.getItem('minihome:lastVisit') !== today;
  try {
    const visits = await Store.countVisit(isNew);
    if (isNew) localStorage.setItem('minihome:lastVisit', today);
    $('today-count').textContent = visits.today;
    $('total-count').textContent = visits.total;
  } catch {
    // 숫자를 못 불러와도 홈페이지는 그대로 보여요
  }
}


/* ---------- 15. 미니 BGM 창 ----------
   곡 제목·가수·앨범 표지는 편집 모드에서 바꿀 수 있어요.
   음악 파일 자체는 index.html의 <audio> 줄에 연결해요. */

const bgm = $('bgm');
const bgmPlay = $('bgm-play');
let bgmNoteTimer = null;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '00:00';
  const s = Math.floor(seconds);
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

function showBgmNote(message) {
  clearTimeout(bgmNoteTimer);
  $('bgm-note').textContent = message;
  bgmNoteTimer = setTimeout(() => { $('bgm-note').textContent = ''; }, 2500);
}

function hasMusic() {
  return Boolean(bgm.getAttribute('src'));
}

async function renderBgm() {
  // 앨범 표지
  const cover = $('bgm-cover');
  const url = state.bgm.cover ? await Store.photoURL(state.bgm.cover) : '';
  cover.replaceChildren();
  if (url) {
    const img = el('img');
    img.src = url;
    img.alt = '앨범 표지';
    cover.append(img);
  } else {
    cover.append(el('span', 'bgm-cover-empty', '♪'));
  }
  $('bgm-cover-remove').hidden = !state.bgm.cover;

  // 곡 제목·가수
  const fields = [
    ['bgm-song', 'title', '곡 제목', '배경음악 없음'],
    ['bgm-artist', 'artist', '가수', '-'],
  ];
  for (const [boxId, field, placeholder, empty] of fields) {
    const box = $(boxId);
    box.replaceChildren();
    if (editing) {
      box.append(textInput(state.bgm[field], placeholder, (value) => {
        state.bgm[field] = value;
        saveLater('bgm');
      }));
    } else {
      box.textContent = state.bgm[field] || empty;
    }
  }
}

bgmPlay.addEventListener('click', async () => {
  if (!hasMusic()) {
    showBgmNote('음악 파일이 아직 없어요');
    return;
  }
  if (bgm.paused) {
    try {
      await bgm.play();
    } catch {
      showBgmNote('음악을 재생하지 못했어요');
    }
  } else {
    bgm.pause();
  }
});

$('bgm-prev').addEventListener('click', () => {
  if (hasMusic()) bgm.currentTime = 0;
});

$('bgm-next').addEventListener('click', () => {
  if (hasMusic() && Number.isFinite(bgm.duration)) {
    bgm.currentTime = Math.min(bgm.duration, bgm.currentTime + 10);
  }
});

$('bgm-repeat').addEventListener('click', (event) => {
  bgm.loop = !bgm.loop;
  event.currentTarget.setAttribute('aria-pressed', String(bgm.loop));
});

$('bgm-mute').addEventListener('click', (event) => {
  bgm.muted = !bgm.muted;
  event.currentTarget.setAttribute('aria-pressed', String(bgm.muted));
  event.currentTarget.textContent = bgm.muted ? '✕' : '♪';
  event.currentTarget.setAttribute('aria-label', bgm.muted ? '소리 켜기' : '소리 끄기');
});

bgm.addEventListener('play', () => {
  bgmPlay.textContent = '❚❚';
  bgmPlay.setAttribute('aria-label', '멈춤');
});

bgm.addEventListener('pause', () => {
  bgmPlay.textContent = '▶';
  bgmPlay.setAttribute('aria-label', '재생');
});

// 재생 막대와 시간
function updateBgmProgress() {
  const ratio = bgm.duration ? bgm.currentTime / bgm.duration : 0;
  $('bgm-bar').style.width = `${ratio * 100}%`;
  $('bgm-cur').textContent = formatTime(bgm.currentTime);
  $('bgm-dur').textContent = formatTime(bgm.duration);
}

bgm.addEventListener('timeupdate', updateBgmProgress);
bgm.addEventListener('loadedmetadata', updateBgmProgress);

// 앨범 표지 바꾸기·지우기
$('bgm-cover-btn').addEventListener('click', () => $('bgm-cover-input').click());

$('bgm-cover-input').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    $('save-status').textContent = '사진 올리는 중…';
    const id = await uploadSmall(file, 600);
    const old = state.bgm.cover;
    state.bgm.cover = id;
    if (await saveNow('bgm') && old) Store.removePhoto(old);
    renderBgm();
  } catch (error) {
    $('save-status').textContent = error.message;
  }
});

armButton($('bgm-cover-remove'), '정말 지울까요?', async () => {
  if (!state.bgm.cover) return;
  const old = state.bgm.cover;
  state.bgm.cover = null;
  if (await saveNow('bgm')) Store.removePhoto(old);
  renderBgm();
});


/* ---------- 16. 시작하기 ---------- */

function renderAll() {
  renderInlineText('owner-name', 'ownerName', '이름', 20);
  renderInlineText('owner-sub', 'ownerSub', '이름 아래 한 줄', 30);
  renderFreeText('side-text', 'side', '나를 자유롭게 소개해요');
  renderProfilePhoto();
  renderFreeText('welcome-text', 'welcome', '손님에게 하고 싶은 인사');
  renderNews();
  renderRows('now-rows', 'now', 'list');
  renderRows('profile-rows', 'profileRows', 'table');
  renderFreeText('profile-intro', 'profileIntro', '나를 소개하는 글');
  renderDiary();
  renderGallery();
  renderBoard();
  renderGuestbook();
  renderBgm();
}

// 저장된 내용의 모양이 기본 내용과 같은지 확인해요 (망가진 데이터 대비)
function sameShape(value, fallback) {
  if (fallback === null) return value === null || typeof value === 'string';
  if (Array.isArray(fallback)) return Array.isArray(value);
  return value !== null && typeof value === typeof fallback && !Array.isArray(value);
}

async function init() {
  // 인터넷 저장소에서 내용을 불러와요
  try {
    await Store.init();
  } catch {
    loadFailed = true;
    showNotice('인터넷 저장소에 연결하지 못해서 기본 내용을 보여 주고 있어요. 잠시 뒤에 새로고침해 주세요.');
  }

  for (const [key, fallback] of Object.entries(DEFAULTS)) {
    const loaded = await Store.load(key, undefined);
    state[key] = loaded !== undefined && sameShape(loaded, fallback) ? loaded : structuredClone(fallback);
  }
  if (!Array.isArray(state.board.cats) || !Array.isArray(state.board.posts)) {
    state.board = structuredClone(DEFAULTS.board);
  }
  state.guestbook = [];

  // 주소 끝에 #board 처럼 붙어 있으면 그 페이지부터 열어요
  const startPage = location.hash.slice(1);
  if (startPage && document.getElementById(`page-${startPage}`)) showPage(startPage);

  renderAll();
  countVisit();
  reloadGuestbook();
}

init();
