// 原型框架与通用控件

const artSrc = (k) => {
  const bg = ['#a25541', '#344d3c', '#9b5840'][k],
    dish = ['#d7d5a6', '#262d24', '#e8d8ae'][k];
  const spots = Array.from({ length: k === 0 ? 23 : 28 }, (_, i) => {
    const a = i * 2.39996,
      r = 12 + Math.sqrt(i) * 20,
      x = 196 + Math.cos(a) * r,
      y = 128 + Math.sin(a) * r * 0.78;
    const colors =
      k === 0
        ? ['#e65731', '#ce3c2b', '#649066', '#eeab68']
        : ['#e17e39', '#efb858', '#c34e33', '#e5bf77', '#698353'];
    return (
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      (10 + (i % 8)) +
      '" ry="' +
      (6 + (i % 6)) +
      '" fill="' +
      colors[i % colors.length] +
      '" transform="rotate(' +
      i * 26 +
      ' ' +
      x +
      ' ' +
      y +
      ')"/>'
    );
  }).join('');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="270" viewBox="0 0 400 270"><defs><pattern id="grain" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 3l15 4M-4 12l12 3" stroke="#edcf9c" stroke-opacity=".18" stroke-width=".8"/></pattern><radialGradient id="light"><stop stop-color="#ffdfb0" stop-opacity=".21"/><stop offset="1" stop-color="#0b1e17" stop-opacity=".18"/></radialGradient></defs><rect width="400" height="270" fill="' +
    bg +
    '"/><rect width="400" height="270" fill="url(#grain)"/><ellipse cx="194" cy="147" rx="139" ry="106" fill="#151a13" opacity=".28"/><ellipse cx="195" cy="130" rx="134" ry="103" fill="' +
    dish +
    '"/><ellipse cx="195" cy="129" rx="118" ry="91" fill="none" stroke="' +
    (k === 1 ? '#626858' : '#fbebc4') +
    '" stroke-width="3"/>' +
    (k === 1
      ? '<path d="M294 108l111-15 3 20-109 22" fill="#262d24"/>'
      : '<path d="M312 238l71-128m-60 134 70-129" stroke="#e4bb78" stroke-width="4" stroke-linecap="round"/>') +
    spots +
    '<path d="M153 104q14 4 22-1m49 48q10 12 19 12m-44-69q5-8 18-10m-59 65q10-2 14-9" fill="none" stroke="#526744" stroke-width="3" stroke-linecap="round"/><rect width="400" height="270" fill="url(#light)"/></svg>'
  );
};
const $ = (s) => document.querySelector(s);
const get = (id) => db.recipes.find((r) => r.id === id);
const E = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const iconPaths = {
  home: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',
  book: 'M4 4h7a3 3 0 0 1 3 3v14H7a3 3 0 0 0-3 1z M14 7a3 3 0 0 1 3-3h3v17h-6',
  plan: 'M4 6h16v15H4z M4 10h16 M8 3v5 M16 3v5 M8 14h3 M13 14h3 M8 17h3',
  shop: 'M3 4h2l3 11h10l3-8H6 M9 19h.01 M17 19h.01',
  me: 'M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  back: 'M15 18l-6-6 6-6',
  plus: 'M12 5v14M5 12h14',
  mix: 'M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8z M19 13l.7 2.3L22 16l-2.3.7L19 19l-.7-2.3L16 16l2.3-.7z',
  next: 'M9 6l6 6-6 6',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  pan: 'M4 7h16v13H4z M4 12h16 M9 7V4h6v3',
  movie: 'M4 5h16v14H4z M10 9l5 3-5 3z',
};
const svg = (k) =>
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + iconPaths[k] + '"/></svg>';
const art = (k) =>
  '<img alt="示意插画" class="art" src="data:image/svg+xml,' +
  encodeURIComponent(artSrc(k ?? 2)) +
  '">';
const btn = (s, a, t = '') =>
  '<button class="btn ' + t + '" data-do="' + a + '">' + s + '</button>';
const pill = (s, w = false) => '<span class="pill ' + (w ? 'warm' : '') + '">' + E(s) + '</span>';
const note = (s, w = false) => '<div class="note ' + (w ? 'warn' : '') + '">' + s + '</div>';
const heading = (a, b, c) =>
  '<div class="overline">' +
  a +
  '</div><h1 class="title">' +
  b +
  '</h1><p class="sub">' +
  c +
  '</p>';
const section = (s, a = '', l = '') =>
  '<div class="section"><h2>' +
  s +
  '</h2>' +
  (a ? '<button data-do="' + a + '">' + l + '</button>' : '') +
  '</div>';
const card = (x) => '<div class="card">' + x + '</div>';
const empty = (s) => '<div class="empty">' + s + '</div>';
function row(a, b = '', type = '', action = '', tail = '') {
  const tag = action ? 'button' : 'div';
  return (
    '<' +
    tag +
    ' class="listrow ' +
    (action ? 'rowbtn' : '') +
    '" ' +
    (action ? 'data-do="' + action + '"' : '') +
    '>' +
    (typeof type === 'number'
      ? '<span class="thumb">' + art(type) + '</span>'
      : type
        ? '<span class="square">' + svg(type) + '</span>'
        : '') +
    '<span class="grow"><strong>' +
    E(a) +
    '</strong>' +
    (b ? '<small>' + E(b) + '</small>' : '') +
    '</span>' +
    tail +
    (action ? svg('next') : '') +
    '</' +
    tag +
    '>'
  );
}
function hero(k, a, b, c, action) {
  const tag = action ? 'button' : 'div';
  return (
    '<' +
    tag +
    ' class="cover" ' +
    (action
      ? 'style="display:block;width:100%;border:0;text-align:left" data-do="' + action + '"'
      : '') +
    '>' +
    art(k) +
    pill(a) +
    '<span class="over"><span class="smallcaps">' +
    E(b) +
    '</span><strong>' +
    E(c) +
    '</strong></span></' +
    tag +
    '>'
  );
}
const seedRecipes = [
  {
    id: 'r1',
    name: '番茄炒蛋',
    cat: '家常',
    time: 12,
    k: 2,
    source: '我的家常菜',
    kind: '手动菜谱',
    items: [
      ['番茄', 2, '个', '蔬菜'],
      ['鸡蛋', 3, '个', '蛋奶'],
    ],
    steps: [
      '番茄洗净切块，鸡蛋打散。',
      '热锅滑炒鸡蛋，凝固后盛出。',
      '番茄炒出汁，倒回鸡蛋翻匀，按口味调味。',
    ],
    saved: true,
  },
  {
    id: 'r2',
    name: '蒜蓉小青菜',
    cat: '快手',
    time: 8,
    k: 0,
    source: '我的家常菜',
    kind: '手动菜谱',
    items: [
      ['小青菜', 1, '把', '蔬菜'],
      ['大蒜', 3, '瓣', '蔬菜'],
    ],
    steps: ['洗净小青菜，蒜切碎。', '蒜末炒香，加入青菜快炒。', '青菜熟后调味，出锅。'],
    saved: true,
  },
  {
    id: 'r3',
    name: '白菜豆腐汤',
    cat: '汤羹',
    time: 18,
    k: 1,
    source: '我的家常菜',
    kind: '手动菜谱',
    items: [
      ['白菜', 0.5, '颗', '蔬菜'],
      ['豆腐', 1, '盒', '豆制品'],
    ],
    steps: ['白菜洗净分段，豆腐切块。', '煮开清汤，加入豆腐煮透。', '放入白菜煮软，尝味后出锅。'],
    saved: true,
  },
  {
    id: 'r4',
    name: '葱油鸡腿饭',
    cat: '快手',
    time: 25,
    k: 2,
    source: '示例菜谱',
    kind: '示例菜谱',
    items: [
      ['鸡腿', 2, '只', '肉类'],
      ['小葱', 2, '根', '蔬菜'],
    ],
    steps: ['鸡腿去骨并切段。', '鸡腿煎至熟透，小葱炒香。', '米饭盛好，放入鸡腿和葱油。'],
    saved: true,
  },
];
const blank = () => ({
  recipes: [
    ...JSON.parse(JSON.stringify(seedRecipes)).map((r) => ({ ...r, saved: r.id !== 'r2' })),
    {
      id: 'r5',
      name: '番茄鸡蛋面',
      cat: '快手',
      time: 15,
      k: 2,
      source: '我的家常菜',
      photos: ['./yushi-prototype/cooking.webp'],
      saved: true,
      items: [
        ['番茄', 2, '个', '蔬菜'],
        ['鸡蛋', 2, '个', '蛋奶'],
        ['面条', 200, '克', '主食'],
      ],
      steps: ['番茄切块，鸡蛋打散。', '炒熟鸡蛋，加入番茄炒出汁。', '加水煮开，下面条煮熟，调味。'],
    },
  ],
  plans: {
    '0-早餐': {
      ids: [],
      extra: ['燕麦粥', '煮鸡蛋'],
      people: ['我'],
      serves: 1,
      note: '',
      done: 'breakfast',
    },
    '0-晚餐': { ids: ['r4', 'r3'], extra: [], people: ['我', '阿禾'], serves: 2, note: '' },
    '1-午餐': { ids: ['r1'], extra: [], people: ['我'], serves: 1, note: '' },
    '2-晚餐': { ids: ['r3'], extra: [], people: ['我'], serves: 1, note: '' },
  },
  pantry: [
    ['番茄', 2, '个', '蔬菜'],
    ['大蒜', 4, '瓣', '蔬菜'],
    ['白菜', 0.5, '颗', '蔬菜'],
  ],
  picked: {},
  manual: [],
  records: [
    {
      id: 'breakfast',
      planKey: '0-早餐',
      name: '燕麦粥、煮鸡蛋',
      ids: [],
      extra: ['燕麦粥', '煮鸡蛋'],
      serves: 1,
      note: '',
      time: '12 月 14 日 早餐',
    },
  ],
  members: [
    { name: '我', pref: '不放糖', defaultShare: false },
    { name: '阿禾', pref: '少辣', defaultShare: false },
    { name: '小林', pref: '', defaultShare: false },
  ],
  nick: '小满',
});
let db;
try {
  db = JSON.parse(localStorage.getItem('yushiDailyV1')) || blank();
} catch {
  db = blank();
}
if (db.nick === '我的厨房') db.nick = '我';
if (db.members.some((member) => !Object.hasOwn(member, 'defaultShare'))) {
  db.members = db.members.map((member) => ({ defaultShare: false, ...member }));
  // 旧版的小林只出现在共享列表里。
  if (!db.members.some((member) => member.name === '小林'))
    db.members.push({ name: '小林', pref: '', defaultShare: false });
}
if (!db.members.some((member) => member.name === '我'))
  db.members.unshift({ name: '我', pref: '', defaultShare: false });
const persist = () => {
  try {
    for (const p of Object.values(db.plans)) p.uid ??= crypto.randomUUID();
    localStorage.setItem('yushiDailyV1', JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
};
const roots = {
  home: ['今天', 'home'],
  recipes: ['食谱', 'book'],
  plan: ['餐单', 'plan'],
  shop: ['冰箱', 'shop'],
  profile: ['我的', 'me'],
};
const names = {
  home: '今天',
  recipes: '食谱库',
  detail: '食谱详情',
  import: '添加食谱',
  draft: '核对草稿',
  plan: '饮食计划',
  meal: '一顿饭',
  pick: '从食谱挑菜',
  shop: '冰箱',
  pantry: '冰箱',
  profile: '我的',
  prefs: '吃饭搭子',
  records: '做过的饭',
  record: '餐卡回看',
  cook: '跟做',
  finish: '完成一餐',
};
const menu = [
  ['home', '今天'],
  ['recipes', '食谱库'],
  ['detail', '食谱详情'],
  ['import', '导入食谱'],
  ['plan', '周餐单'],
  ['shop', '冰箱'],
  ['profile', '个人中心'],
  ['prefs', '吃饭搭子'],
  ['records', '做过的饭'],
];
const p0 = () => ({ ids: [], extra: [], people: ['我'], serves: 1, note: '' });
function sharingFriendNames() {
  return db.members.filter((m) => m.name !== '我' && buddyAccount(m)).map((m) => m.name);
}

function dinerDisplayName(name) {
  const member = db.members.find((member) => member.name === name);
  return member?.alias || buddyAccount(member)?.nickname || name;
}

function dinerLabel(name, detail = '') {
  const displayName = dinerDisplayName(name);
  const nickname = dinerNickname(name);
  const description = [displayName !== nickname ? '原昵称 ' + nickname : '', detail].filter(
    Boolean,
  );
  return `<span class="grow"><strong>${E(displayName)}</strong>${description.length ? `<small>${E(description.join(' · '))}</small>` : ''}</span>`;
}

function dinerNickname(name) {
  return buddyAccount(db.members.find((member) => member.name === name))?.nickname || name;
}

let page = 'plan',
  tab = 'plan',
  stack = [],
  day = 0,
  slot = '晚餐',
  id = 'r1',
  cat = '全部',
  query = '',
  mode = 'link',
  draft = null,
  imp = '',
  photoName = '',
  shopMode = '本周',
  shopView = 'pantry',
  step = 0,
  finishNote = '',
  recordId = '',
  timer = null,
  seconds = 0,
  retake = null,
  filmCtx = null,
  filmKey = null;
const filmDrafts = {};
// 用本地自然日计算日期，保留已有周的存储键。
const calendarDate = (d) => new Date(2026, 11, 14 + Number(d), 12);
function dayOf(date = new Date()) {
  return Math.round(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2026, 11, 14)) /
      86400000,
  );
}
function dayText(d) {
  const t = calendarDate(d);
  return t.getMonth() + 1 + ' 月 ' + t.getDate() + ' 日';
}
function splitKey(value) {
  const [, d, s] = /^(-?\d+)-(.+)$/.exec(value) || [];
  return [d, s];
}
const weekStart = (d = day) => d - (((d % 7) + 7) % 7);
function weekMap(cb) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = weekStart() + i;
    return cb(calendarDate(d).getDate(), d);
  });
}
function slotList() {
  return [
    ...new Set([
      '早餐',
      '午餐',
      '晚餐',
      '加餐',
      '早午餐',
      '下午茶',
      '夜宵',
      ...(db.customSlots || []),
    ]),
  ];
}
function reloadSlots() {
  slots.splice(
    0,
    slots.length,
    ...new Set([
      ...slotList(),
      ...Object.keys(db.plans)
        .map((k) => splitKey(k)[1])
        .filter(Boolean),
    ]),
  );
}
function freeSlot(d, base) {
  let s = base,
    n = 1;
  while (db.plans[key(d, s)] || store12().photos[key(d, s)]?.length || store12().rooms[key(d, s)])
    s = base + ' · ' + ++n;
  if (!slots.includes(s)) slots.push(s);
  return s;
}
const dows = ['一', '二', '三', '四', '五', '六', '日'],
  slots = slotList();
day = dayOf();
reloadSlots();
const key = (d = day, s = slot) => d + '-' + s,
  meal = () => db.plans[key()] || p0(),
  edit = () => db.plans[key()] || (db.plans[key()] = p0());
const titleMeal = (p) => [...p.ids.map((x) => get(x)?.name).filter(Boolean), ...p.extra].join('、');
const round = (n) => Math.round(n * 100) / 100;
const recipeServings = (recipe) => recipe.servings || 2;
function recipeSourceUrl(value) {
  const text = value?.trim();
  if (!/^https?:\/\//i.test(text || '')) return '';
  try {
    return new URL(text).href;
  } catch {
    return '';
  }
}
function needed(totalScope = shopMode) {
  const aggregate = {};
  const keys =
    totalScope === '当晚' ? [key()] : Object.keys(db.plans).filter((k) => !db.plans[k].done);
  for (const k of keys) {
    const p = db.plans[k];
    if (!p || p.done || p.cancelled) continue;
    for (const rid of p.ids) {
      const r = get(rid);
      for (const [n, num, u, g] of r?.items || []) {
        if (!num || !Number.isFinite(num)) continue;
        const token = n + '|' + u;
        aggregate[token] ??= { token, n, num: 0, u, g };
        aggregate[token].num = round(aggregate[token].num + (num * p.serves) / recipeServings(r));
      }
    }
  }
  return Object.values(aggregate)
    .map((x) => ({
      ...x,
      have: round(
        db.pantry.filter((p) => p[0] === x.n && p[2] === x.u).reduce((i, p) => i + p[1], 0),
      ),
      token: x.token,
    }))
    .map((x) => ({ ...x, gap: round(Math.max(0, x.num - x.have)) }));
}
const view = () => $('.view');
function set(p) {
  clearInterval(timer);
  timer = null;
  if (page !== p) stack.push([page, tab]);
  page = p;
  if (roots[p]) tab = p;
  render();
}
function root(p) {
  stack = [];
  clearInterval(timer);
  timer = null;
  page = tab = p;
  render();
}
function back() {
  clearInterval(timer);
  timer = null;
  const v = stack.pop();
  [page, tab] = v || ['recipes', 'recipes'];
  render();
}
function toast(s) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = s;
  t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 2100);
}
function sheet(title, body) {
  $('.overlay')?.remove();
  const e = document.createElement('div');
  e.className = 'overlay';
  e.innerHTML =
    '<section class="sheet" role="dialog" aria-modal="true" aria-label="' +
    E(title) +
    '"><div class="handle"></div><h2>' +
    E(title) +
    '</h2>' +
    body +
    btn('关闭', 'close', 'ghost') +
    '</section>';
  $('#phone').append(e);
  e.querySelector('button,input')?.focus();
}
function label(n, h) {
  return '<label class="label">' + n + h + '</label>';
}
function input(i, p = '', v = '', type = 'text') {
  return (
    '<input id="' + i + '" type="' + type + '" placeholder="' + E(p) + '" value="' + E(v) + '">'
  );
}
function inviteCodeField(id, code, caption = '邀请码') {
  return `<label class="inviteCodeLabel" for="${id}">${caption}</label>
    <div class="inviteCodeRow">
      <input id="${id}" class="inviteCode" value="${E(code)}" readonly>
      ${btn('复制', 'copyInviteCode:' + id, 'light')}
    </div>`;
}

async function copyInviteCode(id) {
  const field = document.getElementById(id);
  if (!field) return;
  try {
    await navigator.clipboard.writeText(field.value);
    if (field.isConnected) toast('邀请码已复制');
  } catch {
    if (!field.isConnected) return;
    field.select();
    toast('邀请码已选中，可以手动复制');
  }
}

function options(xs, v) {
  return xs
    .map((s) => '<option ' + (s === v ? 'selected' : '') + '>' + E(s) + '</option>')
    .join('');
}
function render(keep = false) {
  const top = keep ? view()?.scrollTop : 0,
    phone = $('#phone');
  if (page === 'film') {
    showFilm();
    return;
  }
  let body = '',
    footer = '';
  const p = meal(),
    r = get(id) || db.recipes[0];
  const listed = needed();
  if (page === 'home') {
    const d = db.plans['1-晚餐'] || p0();
    body =
      heading(
        '玉食 / 12 月 8 日 · 周二',
        '今天，做点什么',
        '从想吃的菜开始，安排一顿做得出来的饭。',
      ) +
      hero(
        2,
        d.done ? '晚餐已记' : '今晚 · 晚餐',
        d.serves + ' 人份',
        titleMeal(d) || '还没定晚餐',
        'tonight',
      ) +
      section('厨房手边', 'go:pantry', '看所有') +
      card(
        row(
          '已经有 ' + db.pantry.length + ' 种食材',
          db.pantry
            .slice(0, 3)
            .map((x) => x[0])
            .join('、') || '还没记食材',
          'pan',
          'go:pantry',
        ),
      ) +
      section('下厨准备', 'tab:shop', '查看清单') +
      card(
        row(
          '需要补买 ' + needed('本周').filter((x) => x.gap > 0).length + ' 样',
          '根据餐单扣除手边食材',
          'shop',
          'tab:shop',
        ),
      );
    footer = btn('打开今晚餐单', 'tonight');
  }
  if (page === 'recipes') {
    const results = db.recipes.filter(
      (x) =>
        x.saved &&
        (cat === '全部' || (cat === '已收藏' && x.saved) || x.cat === cat) &&
        (!query || x.name.includes(query)),
    );
    body =
      heading('我的厨房 / 食谱', '我的食谱', '仅显示你保存、导入或创建的做法。') +
      '<input class="search" type="search" id="q" placeholder="搜索菜名" aria-label="搜索食谱" value="' +
      E(query) +
      '"><div class="section chips">' +
      ['全部', '已收藏', '家常', '快手', '汤羹']
        .map(
          (x) =>
            '<button class="' +
            (cat === x ? 'sel' : '') +
            '" data-do="cat:' +
            x +
            '">' +
            x +
            '</button>',
        )
        .join('') +
      '</div><div id="results">' +
      tiles(results) +
      '</div>';
    footer = btn('＋ 添加食谱', 'go:import');
  }
  if (page === 'detail') body = recipeDetailBody(r);
  if (page === 'import') {
    body =
      heading(
        '食谱 / 添加',
        '把想吃的菜留下',
        '有教程就提取；只有一张成品照，就先生成可改的做法。',
      ) +
      '<div class="chips">' +
      [
        ['link', '分享链接'],
        ['photo', '成品照 / 截图'],
        ['text', '文字'],
        ['manual', '手动'],
      ]
        .map(
          ([k, l]) =>
            '<button data-do="mode:' +
            k +
            '" class="' +
            (mode === k ? 'sel' : '') +
            '">' +
            l +
            '</button>',
        )
        .join('') +
      '</div>' +
      (mode === 'photo'
        ? '<div style="margin-top:14px">' +
          btn(photoName ? '已选：' + E(photoName) : '选择本地照片', 'photo', 'light') +
          '</div>' +
          note('示例会展示「AI 复刻建议」，不会上传图片。')
        : mode === 'manual'
          ? note('直接输入名字、食材和步骤。')
          : label(
              mode === 'link' ? '粘贴来源链接' : '粘贴菜谱文字',
              '<textarea id="importText" placeholder="' +
                (mode === 'link' ? 'https://…' : '菜名、用量、步骤') +
                '">' +
                E(imp) +
                '</textarea>',
            )) +
      note('这是原型：提取、AI 复刻和失败回退均使用示例数据。');
    footer =
      btn(
        mode === 'manual' ? '打开空白草稿' : mode === 'photo' ? '生成示例草稿' : '生成示例草稿',
        'makedraft',
      ) + (mode === 'link' ? btn('模拟链接读取失败', 'linkfail', 'ghost') : '');
  }
  if (page === 'draft') body = recipeEditorBody();
  if (page === 'recipeInfo') body = recipeInfoBody();
  if (page === 'plan') {
    body =
      heading('餐单 / 12 月 7 日–13 日', '一周吃什么', '先排今晚，其他餐有空再加。') +
      '<div class="week">' +
      weekMap(
        (n, i) =>
          '<button data-do="day:' +
          i +
          '" class="' +
          (day === i ? 'sel' : '') +
          '"><span>周' +
          dows[((i % 7) + 7) % 7] +
          '</span><b>' +
          n +
          '</b></button>',
      ).join('') +
      '</div>' +
      slots
        .map((s, i) => {
          const a = db.plans[key(day, s)] || p0(),
            txt = titleMeal(a);
          return (
            '<div class="meal">' +
            card(
              row(
                s,
                txt || (s === '晚餐' ? '点此安排一家人的晚餐' : '还没安排'),
                i === 2 ? 'plan' : 'plus',
                'slot:' + s,
                a.done ? pill('做过') : txt ? pill(a.serves + ' 人') : '',
              ),
            ) +
            '</div>'
          );
        })
        .join('') +
      note('从食谱加入餐单后，购物清单会按份数更新。');
    footer = btn('排这天的晚餐', 'slot:晚餐');
  }
  if (page === 'meal') {
    body =
      heading(dayText(day) + ' / ' + slot, '这顿怎么吃', '定好谁吃、做哪几道，再去备菜。') +
      '<div class="tagline">' +
      pill(p.serves + ' 人份') +
      p.people.map((name) => pill(dinerDisplayName(name))).join('') +
      (p.done ? pill('已完成', true) : '') +
      '</div>' +
      btn('编辑用餐人和份数', 'diners', 'light') +
      section('这餐的菜', 'go:pick', '＋ 从我的食谱选') +
      card(
        [
          ...p.ids.map((x, i) =>
            row(E(get(x)?.name || '菜谱'), '可跟做', get(x)?.k ?? 2, 'detail:' + x),
          ),
          ...p.extra.map(
            (x, i) =>
              '<div class="listrow"><span class="grow"><strong>' +
              E(x) +
              '</strong><small>临时菜名</small></span><button class="faint" data-do="removeextra:' +
              i +
              '">移除</button></div>',
          ),
        ].join('') || empty('还没加菜'),
      ) +
      '<div class="two" style="margin-top:8px">' +
      btn('＋ 临时菜名', 'extra', 'light') +
      btn('用现有食材配餐', 'ai', 'light') +
      '</div>' +
      (p.note ? note('上次备注：' + E(p.note)) : '') +
      section('买菜准备', 'shopping', '去清单') +
      note(
        '当前餐还缺 ' +
          needed('当晚').filter((x) => x.gap > 0).length +
          ' 样已知用量的食材。临时菜和未说明用量不会被自动加入。',
      );
    footer = p.done
      ? btn('查看这顿餐卡', 'recordfrommeal')
      : p.ids.length || p.extra.length
        ? btn(p.ids.length ? '开始做饭' : '这餐做了', 'startcook') +
          btn('随手拍做饭片', 'movie', 'light')
        : btn('选道想做的菜', 'go:pick');
  }
  if (page === 'pick') {
    body =
      heading('餐单 / 选菜', '加进这顿饭', '再次点选可从这顿移除，不会删除食谱。') +
      card(
        db.recipes
          .filter((x) => x.saved)
          .map((x) =>
            row(
              x.name,
              x.time + ' 分钟',
              x.k,
              'pick:' + x.id,
              p.ids.includes(x.id) ? pill('已选') : '',
            ),
          )
          .join(''),
      );
    footer = btn('完成选菜', 'back');
  }
  if (page === 'shop') {
    const open = listed.filter((x) => x.gap > 0),
      covered = listed.filter((x) => !x.gap),
      groups = [
        ...new Set([
          ...open.map((x) => x.g),
          ...(shopMode === '本周' && db.manual.length ? ['手动添加'] : []),
        ]),
      ];
    const done = open.filter((x) => db.picked[mark(x)]).length;
    body =
      heading('买菜 / 采购', '购物清单', '自动合并同名同单位食材，再扣除手边有的。') +
      '<div class="chips">' +
      ['本周', '当晚']
        .map(
          (s) =>
            '<button class="' +
            (s === shopMode ? 'sel' : '') +
            '" data-do="shopmode:' +
            s +
            '">' +
            s +
            '</button>',
        )
        .join('') +
      '</div>' +
      section('还要买的', 'go:pantry', '核对手边食材') +
      '<div class="progress" aria-label="购物完成度"><i style="width:' +
      (open.length ? (100 * done) / open.length : 0) +
      '%"></i></div><p class="muted">从餐单生成：' +
      done +
      ' / ' +
      open.length +
      ' 项已勾选</p>' +
      groups
        .map(
          (g) =>
            section(g) +
            card(
              g === '手动添加'
                ? db.manual
                    .map((m, i) => checkRow(m.name, m.amount, 'manual:' + i, m.done))
                    .join('')
                : open
                    .filter((m) => m.g === g)
                    .map((m) =>
                      checkRow(
                        m.n,
                        m.gap +
                          ' ' +
                          m.u +
                          ' · 需求 ' +
                          m.num +
                          ' ' +
                          m.u +
                          (m.have ? ' · 手边 ' + m.have + ' ' + m.u : ''),
                        'buy:' + encodeURIComponent(mark(m)),
                        db.picked[mark(m)],
                      ),
                    )
                    .join(''),
            ),
        )
        .join('') +
      (!groups.length ? card(empty('当前没有需要补买的已知食材。')) : '') +
      (covered.length
        ? section('手边已有') +
          card(
            covered
              .map((x) => row(x.n, '已有 ' + x.have + ' ' + x.u, '', '', pill('不用买')))
              .join(''),
          )
        : '');
    footer = btn('＋ 手动加一项', 'addshop') + btn('复制未买清单', 'copyshop', 'light');
  }
  if (page === 'pantry') {
    body =
      heading('清单 / 手边', '家里有什么', '先记这几顿用得上的，不必录完整个冰箱。') +
      card(
        db.pantry
          .map(
            (x, i) =>
              '<div class="listrow"><span class="grow"><strong>' +
              E(x[0]) +
              '</strong><small>' +
              x[1] +
              ' ' +
              E(x[2]) +
              '</small></span><button class="faint" data-do="panedit:' +
              i +
              '">编辑</button><button class="faint" aria-label="移除' +
              E(x[0]) +
              '" data-do="pandel:' +
              i +
              '">×</button></div>',
          )
          .join('') || empty('还没有手边食材'),
      );
    footer = btn('＋ 添加手边食材', 'panedit:new');
  }
  if (page === 'profile') {
    body =
      `<button type="button" class="profileIdentity" data-do="nickname" aria-label="编辑昵称，当前昵称 ${E(db.nick || '我')}">
        <span class="avatarFace" aria-hidden="true">玉</span>
        <strong>${E(db.nick || '我')}</strong>
        ${svg('next')}
      </button>` +
      '<div class="kpis"><div><strong>' +
      db.recipes.filter((recipe) => recipe.saved).length +
      '</strong><small>我的食谱</small></div><div><strong>' +
      db.records.length +
      '</strong><small>记下的餐</small></div><div><strong>' +
      db.members.filter((member) => member.name !== '我').length +
      '</strong><small>吃饭搭子</small></div></div>' +
      card(row('吃饭搭子', '', 'me', 'go:prefs') + row('演示与隐私', '', 'mix', 'about'));
    footer = btn('重置演示数据', 'reset', 'ghost');
  }
  if (page === 'prefs') {
    body = card(db.members.map(buddyListRow).join(''));
    footer = `<div class="buddyBarActions">${btn('邀请搭子', 'ownBuddyInvite', 'light')}${btn('＋ 添加搭子', 'member:new')}</div>`;
  }
  if (page === 'records') {
    body =
      heading('我的 / 回看', '做过的饭', '同一张餐卡可以留备注、回看，也能再排一次。') +
      card(
        db.records
          .map((m) => row(m.name, m.time + ' · ' + m.serves + ' 人', 2, 'rec:' + m.id))
          .join('') || empty('还没有记录。完成今晚这餐，就会出现在这里。'),
      );
    footer = btn('回到今天', 'tab:home', 'light');
  }
  if (page === 'record') {
    const m = db.records.find((x) => x.id === recordId);
    if (!m) {
      page = 'records';
      return render();
    }
    body =
      hero(2, '已完成 · 私密', '做过的饭', m.name) +
      section('这餐吃了什么') +
      card(
        m.ids
          .map((x) => row(E(get(x)?.name || '菜谱'), '来自食谱库', get(x)?.k ?? 2, 'detail:' + x))
          .concat(m.extra.map((x) => row(x, '临时菜名')))
          .join(''),
      ) +
      (m.note ? note('下次：' + E(m.note)) : '') +
      section('今晚做饭片', 'movie:' + m.id, m.film ? '继续补拍' : '随手拍 / 补素材') +
      card(
        row(
          m.film ? '已记下成片预览' : '没有片段也能复排',
          m.film ? '演示状态 · 素材在本次打开期间预览' : '支持单人记录或同桌补拍',
          'movie',
          'movie:' + m.id,
        ),
      );
    footer = btn('再排一次', 'replan:' + m.id);
  }
  if (page === 'cook') {
    const all = p.ids.flatMap((x) => {
        const z = get(x);
        return (z?.steps || []).map((t) => [z.name, t, z.k]);
      }),
      s = all[step] || all[0];
    if (!s) {
      page = 'finish';
      return render();
    }
    body =
      heading(
        '跟做 / ' + s[0],
        '第 ' + (step + 1) + ' 步',
        s[0] + ' · ' + (step + 1) + ' / ' + all.length,
      ) +
      '<div class="progress"><i style="width:' +
      ((step + 1) / all.length) * 100 +
      '%"></i></div>' +
      hero(s[2], '跟做', s[0], '这一步') +
      note(E(s[1])) +
      section('计时器') +
      card(
        row(
          seconds
            ? '剩余 ' + Math.floor(seconds / 60) + ':' + ('0' + (seconds % 60)).slice(-2)
            : '还没开始',
          seconds ? '点击停止' : '点击开始 2 分钟',
          '',
          'clock',
        ),
      );
    footer =
      '<div class="two">' +
      btn('上一步', 'step:-1', 'light') +
      btn(
        step + 1 >= all.length ? '这餐做了' : '下一步',
        step + 1 >= all.length ? 'go:finish' : 'step:1',
      ) +
      '</div>' +
      btn('拍一段做饭片', 'movie', 'ghost');
  }
  if (page === 'finish') {
    body =
      heading('餐单 / 完成', '这餐做了', '菜和备注一起留下，下次再做不用从头找。') +
      card(
        p.ids
          .map((x) => row(E(get(x)?.name || '菜谱'), '可复用'))
          .concat(p.extra.map((x) => row(x, '临时菜名')))
          .join(''),
      ) +
      label(
        '给下次留句话',
        '<textarea id="fn" placeholder="比如下次少放半勺盐">' + E(finishNote) + '</textarea>',
      ) +
      note('做饭片可选。餐卡只保留真正做过的一餐。');
    footer = btn('保存餐卡', 'finish') + btn('保存并去做饭片', 'finishmovie', 'light');
  }
  phone.innerHTML =
    '<div class="status"><span>9:41</span><span aria-hidden="true">▰▰ ▰</span></div><header class="top">' +
    (roots[page]
      ? '<span></span>'
      : '<button class="icon" data-do="back" aria-label="返回">' + svg('back') + '</button>') +
    '<strong>' +
    names[page] +
    '</strong>' +
    (page === 'recipes'
      ? '<button class="icon" data-do="go:import" aria-label="添加食谱">' +
        svg('plus') +
        '</button>'
      : '<span></span>') +
    '</header><div class="view">' +
    body +
    '</div>' +
    (footer ? '<footer class="bar">' + footer + '</footer>' : '') +
    (roots[page] ? tabbar() : '') +
    '<div class="indicator" aria-hidden="true"></div><div class="toast" id="toast" role="status"></div>';
  if (page === 'draft' || page === 'detail' || page === 'recipeInfo')
    $('.top').innerHTML = recipeHeader(r);
  if (page === 'detail')
    phone.insertAdjacentHTML(
      'beforeend',
      '<button type="button" class="recipeOptimizeFab" data-do="recipeOptimize" aria-haspopup="dialog">' +
        svg('mix') +
        '智能优化</button>',
    );
  if (top) view().scrollTop = top;
  renderRail();
}
function renderRail() {
  $('#rail').innerHTML = menu
    .map(
      ([k, n]) =>
        `<button data-do="jump:${k}"${page === k ? ' class="active" aria-current="page"' : ''}>${E(n)}</button>`,
    )
    .join('');
}
const tabbar = () =>
  '<nav class="tabs" aria-label="底部导航">' +
  Object.entries(roots)
    .map(
      ([k, [n, i]]) =>
        '<button data-do="tab:' +
        k +
        '" class="' +
        (tab === k ? 'on' : '') +
        '" ' +
        (tab === k ? 'aria-current="page"' : '') +
        '><span>' +
        svg(i) +
        '</span><span>' +
        n +
        '</span></button>',
    )
    .join('') +
  '</nav>';
const tiles = (rs) =>
  rs.length
    ? '<div class="grid">' +
      rs
        .map(
          (x) =>
            '<button class="tile" data-do="detail:' +
            x.id +
            '"><div class="pic">' +
            art(x.k) +
            '</div><div class="meta"><b>' +
            E(x.name) +
            '</b><small>' +
            x.time +
            ' 分钟 · ' +
            E(x.cat) +
            '</small></div></button>',
        )
        .join('') +
      '</div>'
    : card(empty('找不到符合条件的食谱。'));
const checkRow = (n, desc, a, done) =>
  '<label class="listrow ' +
  (done ? 'done' : '') +
  '"><input class="ck" type="checkbox" data-check="' +
  a +
  '" ' +
  (done ? 'checked' : '') +
  '><span class="grow"><strong>' +
  E(n) +
  '</strong><small>' +
  E(desc) +
  '</small></span></label>';
const mark = (x) =>
  shopMode + '|' + (shopMode === '当晚' ? key() : '') + '|' + x.token + '|' + x.gap;
function openMeal(d, s) {
  showSlot4(s, d);
}
function startFilm(m) {
  filmCtx = m || null;
  set('film');
}
function showFilm() {
  const m = filmCtx,
    p = meal(),
    heading = filmCtx?.name || titleMeal(p) || '这顿饭';
  $('#phone').innerHTML =
    '<div class="embedbar"><button class="icon" data-do="back" aria-label="回玉食">' +
    svg('back') +
    '</button><b>今晚做饭片 · ' +
    E(heading) +
    '</b><span style="width:44px"></span></div><iframe class="embed" id="movie" title="今晚做饭片交互原型" sandbox="allow-scripts allow-downloads"></iframe><div class="toast" id="toast" role="status"></div>';
  filmKey = m?.planKey || key();
  const cfg = JSON.stringify({
    title: heading,
    solo: (m?.serves || p.serves) === 1,
    key: filmKey,
    record: !!m,
    initial: typeof filmMedia5 === 'function' ? filmMedia5(filmKey) : filmDrafts[filmKey] || null,
  }).replace(/</g, '\\u003c');
  const src = filmEmbed.replace('/*EMBED_CONFIG*/', () => cfg);
  $('#movie').srcdoc = src;
  renderRail();
}
function finishRecord(movie) {
  const p = edit();
  if (!titleMeal(p)) return;
  const prev = db.records.find((x) => x.id === p.done);
  const m = {
    id: prev?.id || 'm' + Date.now(),
    planKey: key(),
    name: titleMeal(p),
    ids: [...p.ids],
    extra: [...p.extra],
    serves: p.serves,
    note: finishNote.trim() || p.note,
    time: dayText(day) + ' ' + slot,
    film: prev?.film || false,
  };
  if (prev) db.records = db.records.map((x) => (x.id === m.id ? m : x));
  else db.records.unshift(m);
  p.done = recordId = m.id;
  persist();
  if (movie) {
    set('record');
    startFilm(m);
  } else {
    set('record');
    toast('已保存餐卡');
  }
}
function generate() {
  imp = $('#importText')?.value.trim() ?? imp;
  const sourceUrl = mode === 'link' ? recipeSourceUrl(imp) : '';
  if (mode === 'link' && imp && !sourceUrl) return toast('请粘贴有效的网页链接');
  const a = seedRecipes[2];
  draft = {
    ...a,
    name: mode === 'manual' ? '' : mode === 'photo' ? '家常白菜豆腐汤' : a.name,
    source:
      mode === 'link'
        ? '分享链接示例'
        : mode === 'text'
          ? '文字整理示例'
          : mode === 'photo'
            ? '成品照 / 截图入口'
            : '我的厨房',
    kind: mode === 'photo' ? 'AI 复刻建议' : mode === 'manual' ? '手动菜谱' : '提取示例',
    sourceUrls: sourceUrl ? [sourceUrl] : [],
    items: mode === 'manual' ? [] : a.items,
    steps: mode === 'manual' ? [] : a.steps,
  };
  set('draft');
}

function handle(a, v) {
  let p = meal(),
    r = get(id);
  switch (a) {
    case 'tab':
      root(v);
      break;
    case 'go':
      if (v === 'import') {
        mode = 'link';
        imp = '';
        photoName = '';
      }
      set(v);
      break;
    case 'back':
      back();
      break;
    case 'jump':
      if (roots[v]) root(v);
      else set(v);
      break;
    case 'close':
      $('.overlay')?.remove();
      break;
    case 'tonight':
      openMeal(1, '晚餐');
      break;
    case 'day':
      day = +v;
      render();
      break;
    case 'slot':
      openMeal(day, v);
      break;
    case 'detail':
      id = v;
      set('detail');
      break;
    case 'cat':
      cat = v;
      render(true);
      break;
    case 'favorite':
      if (!r) return;
      r.saved = !r.saved;
      persist();
      render(true);
      break;
    case 'editrecipe':
      if (!r) return;
      openRecipeEditor(r);
      break;
    case 'mode':
      imp = $('#importText')?.value ?? imp;
      mode = v;
      render();
      break;
    case 'photo':
      $('#photo').click();
      break;
    case 'makedraft':
      generate();
      break;
    case 'linkfail':
      sheet(
        '暂时读不到这个链接',
        note('链接保留在输入框。可以改用截图、文字或手动录入。', true) +
          btn('用截图或照片', 'mode:photo') +
          btn('粘贴菜谱文字', 'mode:text', 'light'),
      );
      break;
    case 'savedraft':
      saveRecipeDraft();
      break;
    case 'where':
      sheet(
        '加入餐单',
        label(
          '日期',
          '<select id="pd">' +
            weekMap(
              (d, i) =>
                '<option value="' +
                i +
                '" ' +
                (i === day ? 'selected' : '') +
                '>' +
                dayText(i) +
                ' · 周' +
                dows[((i % 7) + 7) % 7] +
                '</option>',
            ).join('') +
            '</select>',
        ) +
          label('餐次', '<select id="ps">' + options(slots, slot) + '</select>') +
          btn('加入这餐', 'addhere'),
      );
      break;
    case 'addhere':
      day = +$('#pd').value;
      slot = $('#ps').value;
      if (meal().done) return toast('这餐已完成，请选另一餐');
      if (!edit().ids.includes(id)) edit().ids.push(id);
      persist();
      showSlot4(slot, day);
      toast('已加入餐单');
      break;
    case 'pick':
      if (p.done) return toast('已完成的餐卡不会被修改');
      p = edit();
      p.ids = p.ids.includes(v) ? p.ids.filter((x) => x !== v) : [...p.ids, v];
      persist();
      render(true);
      break;
    case 'diners':
      if (p.done) return toast('已完成的餐卡不会被修改');
      sheet(
        '这餐几人吃？',
        card(
          db.members
            .map(
              (m, i) =>
                '<label class="listrow"><input type="checkbox" class="ck diner" value="' +
                i +
                '" ' +
                (p.people.includes(m.name) ? 'checked' : '') +
                '>' +
                dinerLabel(m.name, buddyPreference(m) || '未填口味') +
                '</label>',
            )
            .join(''),
        ) +
          label('这顿做几人份', input('serves', '例如 2', p.serves, 'number')) +
          btn('确认用餐人和份数', 'savediners'),
      );
      break;
    case 'savediners': {
      const n = Number($('#serves').value);
      if (!Number.isInteger(n) || n < 1 || n > 20) return toast('请输入 1–20 的整数');
      const xs = Array.from(document.querySelectorAll('.diner:checked')).map(
        (x) => db.members[+x.value].name,
      );
      p = edit();
      p.people = xs.length ? xs : ['我'];
      p.serves = n;
      persist();
      render(true);
      break;
    }
    case 'extra':
      if (p.done) return toast('已完成的餐卡不会被修改');
      sheet(
        '临时加道菜',
        label('菜名', input('ex', '比如米饭、剩汤')) + btn('加到这餐', 'saveextra'),
      );
      break;
    case 'saveextra': {
      const n = $('#ex').value.trim();
      if (!n) return $('#ex').focus();
      p = edit();
      if (!p.extra.includes(n)) p.extra.push(n);
      persist();
      render(true);
      break;
    }
    case 'removeextra':
      if (!p.done) {
        edit().extra.splice(+v, 1);
        persist();
        render(true);
      }
      break;
    case 'ai': {
      if (p.done) return toast('请先复排为新餐单');
      const pref = p.people
        .map((n) => buddyPreference(db.members.find((m) => m.name === n)))
        .filter(Boolean);
      const fit = db.recipes.find((z) => !p.ids.includes(z.id) && z.id === 'r3');
      sheet(
        '配一顿 · 演示',
        note(
          '用餐口味：' +
            E(pref.join('、') || '暂无') +
            '。优先显示能用掉手边食材的菜。此处不保证满足过敏禁忌。',
        ) +
          (fit
            ? card(
                row(
                  fit.name,
                  db.pantry.some((x) => x[0] === '白菜')
                    ? '能用到手边的白菜 · 豆腐仍需核对'
                    : '可作为汤羹搭配',
                  fit.k,
                ),
              ) + btn('加到这餐', 'addai:' + fit.id)
            : note('没有新的搭配建议，可以从自己的食谱挑一项。') +
              btn('去食谱挑菜', 'go:pick', 'light')),
      );
      break;
    }
    case 'addai':
      if (!edit().ids.includes(v)) edit().ids.push(v);
      persist();
      render(true);
      toast('已添加搭配');
      break;
    case 'shopping':
      shopMode = '当晚';
      set('shop');
      break;
    case 'shopmode':
      shopMode = v;
      if (v === '当晚') {
        const selected = key();
        if (!db.plans[selected] || slot !== '晚餐') {
          slot = '晚餐';
          if (!db.plans[key()]) day = 1;
        }
      }
      render(true);
      break;
    case 'addshop':
      sheet(
        '手动加一项',
        label('名称', input('sn', '如牛奶')) +
          label('数量或备注', input('sa', '如 1 盒')) +
          btn('加入本周清单', 'saveshop'),
      );
      break;
    case 'saveshop': {
      const n = $('#sn').value.trim();
      if (!n) return $('#sn').focus();
      db.manual.push({ name: n, amount: $('#sa').value.trim() || '待确认', done: false });
      shopMode = '本周';
      persist();
      render(true);
      break;
    }
    case 'copyshop': {
      const out = needed()
        .filter((x) => x.gap && !db.picked[mark(x)])
        .map((x) => x.n + ' ' + x.gap + ' ' + x.u)
        .concat(
          shopMode === '本周'
            ? db.manual.filter((x) => !x.done).map((x) => x.name + ' ' + x.amount)
            : [],
        )
        .join('\n');
      if (!out) return toast('没有未买的项目');
      sheet(
        '未买清单',
        '<textarea class="search" id="copyarea" rows="6" readonly>' +
          E(out) +
          '</textarea>' +
          btn('复制文字', 'copyconfirm'),
      );
      break;
    }
    case 'copyconfirm': {
      const e = $('#copyarea');
      e.select();
      try {
        if (document.execCommand('copy')) return toast('未买清单已复制');
      } catch {}
      toast('文字已选中，可手动复制');
      break;
    }
    case 'panedit': {
      const z = db.pantry[+v] || [];
      sheet(
        z.length ? '编辑冰箱食材' : '添加冰箱食材',
        label('名称', input('pn', '如番茄', z[0])) +
          label(
            '数量（选填）',
            input('pq', '支持小数', z[1] || '', 'number').replace(
              'type="number"',
              'type="number" step="any"',
            ),
          ) +
          label('单位', input('pu', '如个、盒、克', z[2])) +
          btn('保存', 'savepan:' + v),
      );
      break;
    }
    case 'savepan': {
      const n = $('#pn').value.trim(),
        q = Number($('#pq').value),
        u = $('#pu').value.trim();
      if (!n) return toast('请输入食材名称');
      if ($('#pq').value && (!u || !Number.isFinite(q) || q <= 0)) return toast('请核对数量和单位');
      const previous = db.pantry[+v];
      const z = [n, q, u, previous?.[0] === n ? previous[3] : pantryCategory(n)];
      if (v === 'new') db.pantry.push(z);
      else db.pantry[+v] = z;
      persist();
      render(true);
      break;
    }
    case 'pandel':
      db.pantry.splice(+v, 1);
      persist();
      render(true);
      break;
    case 'nickname':
      sheet('编辑昵称', label('昵称', input('nick', '我', db.nick)) + btn('保存', 'savenick'));
      break;
    case 'savenick': {
      const previous = db.nick;
      db.nick = $('#nick').value.trim().slice(0, 28) || '我';
      if (!persist()) {
        db.nick = previous;
        return toast('昵称保存失败');
      }
      render(true);
      $('[data-do="nickname"]')?.focus({ preventScroll: true });
      break;
    }
    case 'about':
      sheet(
        '演示与隐私',
        note(
          '餐单、菜谱、偏好与记餐状态保存在当前浏览器。AI、登录、相机与真实邀请均未接入，系统不会上传文件或发送消息。',
        ),
      );
      break;
    case 'member':
      return v === 'new' ? openBuddyAdd() : openBuddyEditor(v);
    case 'savemember':
      return saveBuddyEditor(v);
    case 'ownBuddyInvite':
      return showOwnBuddyInvite();
    case 'copyInviteCode':
      return copyInviteCode(v);
    case 'buddyInvite':
      return openBuddyInvite(v);
    case 'chooseBuddyLink':
      return chooseBuddyLink(v);
    case 'reviewBuddyLink': {
      const [target, code] = v.split('|');
      return showBuddyInvite(code, target);
    }
    case 'confirmBuddyInvite':
      return confirmBuddyInvite(v);
    case 'startcook':
      if (!p.ids.length) {
        finishNote = '';
        return set('finish');
      }
      step = Math.min(
        p.progress || 0,
        Math.max(0, p.ids.reduce((n, x) => n + (get(x)?.steps?.length || 0), 0) - 1),
      );
      seconds = Math.max(0, Math.ceil(((p.until || 0) - Date.now()) / 1000));
      finishNote = '';
      set('cook');
      break;
    case 'step': {
      const len = p.ids.map((i) => get(i)?.steps.length || 0).reduce((a, b) => a + b, 0);
      step = Math.max(0, Math.min(len - 1, step + Number(v)));
      edit().progress = step;
      persist();
      render(true);
      break;
    }
    case 'clock':
      edit().until = seconds ? 0 : Date.now() + 120000;
      persist();
      return render(true);
    case 'finish':
      finishRecord(false);
      break;
    case 'finishmovie':
      finishRecord(true);
      break;
    case 'rec':
      recordId = v;
      set('record');
      break;
    case 'recordfrommeal':
      if (p.done) {
        recordId = p.done;
        set('record');
      }
      break;
    case 'movie':
      startFilm(
        v
          ? db.records.find((x) => x.id === v)
          : p.done
            ? db.records.find((x) => x.id === p.done)
            : null,
      );
      break;
    case 'replan': {
      const m = db.records.find((x) => x.id === v);
      if (!m) return;
      retake = m;
      sheet(
        '再排一次',
        note('带回菜谱、临时菜名和备注。重新确认日期、餐次、份数；不带回旧采购记录。') +
          label(
            '日期',
            '<select id="rd">' +
              weekMap(
                (d, i) =>
                  '<option value="' +
                  i +
                  '" ' +
                  (i === Math.min(day + 1, 6) ? 'selected' : '') +
                  '>' +
                  dayText(i) +
                  ' · 周' +
                  dows[((i % 7) + 7) % 7] +
                  '</option>',
              ).join('') +
              '</select>',
          ) +
          label('餐次', '<select id="rs">' + options(slots, '晚餐') + '</select>') +
          label('这次做几人份', input('rn', '例如 2', m.serves, 'number')) +
          btn('确认再排', 'savereplan'),
      );
      break;
    }
    case 'savereplan': {
      const d = +$('#rd').value,
        s = $('#rs').value,
        n = Number($('#rn').value);
      if (!Number.isInteger(n) || n < 1 || n > 20) return toast('请输入 1–20 的整数');
      const k = key(d, s),
        old = db.plans[k];
      if (old && (old.done || titleMeal(old))) return toast('这餐已有安排，请另选一餐');
      db.plans[k] = {
        ids: [...retake.ids],
        extra: [...retake.extra],
        people: ['我'],
        serves: n,
        note: retake.note,
      };
      for (const k2 of Object.keys(db.picked))
        if (k2.startsWith('当晚|' + k + '|')) delete db.picked[k2];
      persist();
      openMeal(d, s);
      toast('已创建新餐单');
      break;
    }
    case 'reset':
      sheet(
        '重置演示数据？',
        note('仅清除此原型中的菜谱编辑、餐单、清单和记录。') + btn('确认重置', 'resetok'),
      );
      break;
    case 'resetok':
      db = blank();
      persist();
      day = dayOf();
      reloadSlots();
      slot = '晚餐';
      cat = '全部';
      query = '';
      shopMode = '本周';
      root('plan');
      break;
  }
}
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('overlay')) return handle('close');
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const [a, v] = b.dataset.do.split(':');
  handle(a, v);
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') {
    query = t.value.trim();
    $('#results').innerHTML = tiles(
      db.recipes.filter(
        (x) =>
          x.saved &&
          (cat === '全部' || (cat === '已收藏' && x.saved) || x.cat === cat) &&
          (!query || x.name.includes(query)),
      ),
    );
  }
  if (t.id === 'fn') finishNote = t.value;
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'photo' && t.files?.[0]) {
    photoName = t.files[0].name;
    t.value = '';
    render(true);
  }
  if (t.dataset.check) {
    const [a, v] = t.dataset.check.split(':');
    if (a === 'buy') db.picked[decodeURIComponent(v)] = t.checked;
    else db.manual[+v].done = t.checked;
    t.closest('label').classList.toggle('done', t.checked);
    persist();
    render(true);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') handle('close');
});
window.addEventListener('message', (e) => {
  if (
    e.source !== $('#movie')?.contentWindow ||
    e.data?.type !== 'YUSHI_FILM' ||
    e.data.key !== filmKey
  )
    return;
  if (e.data.draft) filmDrafts[filmKey] = e.data.draft;
  if (!e.data.saved) return;
  if (filmCtx) {
    const m = db.records.find((x) => x.id === filmCtx.id);
    if (m) {
      m.film = true;
      persist();
    }
  } else {
    const m = db.records.find((x) => x.id === meal().done);
    if (m) {
      m.film = true;
      persist();
    }
  }
});
render();

// 用餐场景与推荐

const oldRender = render,
  oldBar = tabbar;
iconPaths.lens = 'M4 7h4l2-3h4l2 3h4v13H4z M15.5 13.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0';
roots.lens = ['拍一下', 'lens'];
names.lens = '拍一下';
names.understand = '确认识别结果';
names.airesult = '做法与搭配';
names.aiprefs = '这一餐怎么吃';
const lensKinds = {
  foods: { label: '食材', hint: '看看手边能做什么', arr: ['番茄', '鸡蛋', '白菜'], k: 0 },
  dish: { label: '成品菜', hint: '给想吃的菜出复刻建议', arr: ['番茄炒蛋'], k: 2 },
  pack: { label: '包装食品', hint: '怎么吃、能搭配什么', arr: ['盒装豆腐'], k: 1 },
  tutorial: { label: '教程截图', hint: '核对原文，再按口味调整', arr: ['番茄炒蛋'], k: 2 },
};
let z = {
  kind: 'foods',
  tags: [],
  people: ['我'],
  mins: 20,
  goal: '省事',
  tweak: '不放糖',
  url: '',
  origin: '相机示例',
  question: '',
  chosen: 0,
  shot: false,
};
const goals = ['省事', '省钱 / 少买', '清淡一点', '高蛋白', '接近原味'];
const restrictions = () =>
  z.people.map((n) => buddyPreference(db.members.find((m) => m.name === n))).filter(Boolean);
function nameZ() {
  return lensKinds[z.kind].label;
}
function resetZ(k) {
  if (z.url) URL.revokeObjectURL(z.url);
  z = {
    kind: k,
    tags: [...lensKinds[k].arr],
    people: ['我'],
    mins: 20,
    goal: k === 'dish' ? '接近原味' : '省事',
    tweak: '不放糖',
    url: '',
    origin: '示例素材',
    question: '',
    chosen: 0,
    shot: false,
  };
}
function oldNavItems() {
  return ['home', 'recipes', 'lens', 'plan', 'profile']
    .map((k) => {
      const [n, i] = roots[k];
      return (
        '<button data-do="' +
        (k === 'lens' ? 'lensStart:foods' : 'tab:' + k) +
        '" class="' +
        (tab === k ? 'on ' : '') +
        (k === 'lens' ? 'lensTap' : '') +
        '" ' +
        (tab === k ? 'aria-current="page"' : '') +
        '><span>' +
        svg(i) +
        '</span><span>' +
        n +
        '</span></button>'
      );
    })
    .join('');
}
function zbar() {
  return '<nav class="tabs" aria-label="底部导航">' + oldNavItems() + '</nav>';
}
function zshell(title, body, bar) {
  return (
    '<div class="status"><span>9:41</span><span aria-hidden="true">▰▰ ▰</span></div><header class="top"><button class="icon" data-do="back" aria-label="返回">' +
    svg('back') +
    '</button><strong>' +
    title +
    '</strong><span></span></header><div class="view">' +
    body +
    '</div>' +
    (bar ? '<footer class="bar">' + bar + '</footer>' : '') +
    zbar() +
    '<div class="indicator" aria-hidden="true"></div><div class="toast" id="toast" role="status"></div>'
  );
}
function manualTags() {
  return label(
    z.kind === 'foods' ? '手边食材' : '你想做的菜 / 食品',
    '<input id="ztags" value="' + E(z.tags.join('、')) + '" placeholder="用顿号或逗号分隔">',
  );
}
function zpeople() {
  return z.people.map(dinerDisplayName).join('、') || '我';
}
function protein(r) {
  return r.items.filter((x) => /蛋|鱼|豆腐|牛肉|鸡腿|虾/.test(x[0])).length;
}
function recAlgo() {
  const include = (n) => z.tags.some((t) => n === t || n.includes(t) || t.includes(n));
  const avoid = [...restrictions(), z.tweak]
    .flatMap((t) => t.split(/[、，,；; ]+/))
    .filter((t) => /^不吃/.test(t))
    .map((t) => t.slice(2))
    .filter(Boolean);
  const match = (r) => r.items.every((x) => !avoid.some((n) => x[0].includes(n)));
  const pool = db.recipes
    .filter((r) => r.items.length && match(r))
    .map((r) => [r, r.items.filter((x) => include(x[0])).length])
    .filter((a) => a[1] > 0 && a[0].time <= z.mins)
    .sort((a, b) =>
      z.goal === '省事'
        ? b[1] - a[1] || a[0].time - b[0].time
        : z.goal === '省钱 / 少买'
          ? knownGap(a[0]).length - knownGap(b[0]).length || b[1] - a[1]
          : z.goal === '高蛋白'
            ? protein(b[0]) - protein(a[0]) || b[1] - a[1]
            : b[1] - a[1] || a[0].time - b[0].time,
    )
    .map((a) => a[0]);
  const base = seedRecipes.find((r) => r.id === 'r1');
  if (
    z.question === 'eat' &&
    include('番茄') &&
    include('鸡蛋') &&
    match(base) &&
    !avoid.includes('米饭') &&
    z.mins >= base.time
  ) {
    return [
      {
        r: base,
        alias: '番茄炒蛋配米饭',
        desc: '番茄炒蛋做主菜，配手边的米饭。番茄的汤汁可以留一些拌饭。',
        maker: '一餐搭配示例',
        extra: ['米饭'],
      },
    ];
  }

  if (z.sourceR) {
    const r = get(z.sourceR);
    return r && r.time <= z.mins && match(r)
      ? [
          {
            r,
            alias: r.name + ' · 我的做法',
            desc: '保留原食谱，调整单独留在新版本。',
            maker: '自存食谱 + 本餐调整',
            extra: [],
          },
        ]
      : [];
  }
  if (z.kind === 'foods')
    return pool.slice(0, 2).map((r) => ({
      r,
      alias: r.name,
      desc:
        '优先用到：' +
        r.items
          .map((x) => x[0])
          .filter(include)
          .join('、'),
      maker: '我的食谱',
      extra: ['米饭'],
    }));
  if (z.kind === 'pack') {
    if (z.mins < 18 || !z.tags.some((t) => /豆腐/.test(t))) return [];
    const r = db.recipes.find((x) => x.id === 'r3') || seedRecipes[2];
    return !match(r)
      ? []
      : [
          {
            r,
            alias: r.name,
            desc: '盒装豆腐搭配白菜，煮成一碗汤。',
            maker: '我的食谱 · 豆腐用法示例',
            extra: ['米饭'],
          },
        ];
  }
  if (z.mins < 12 || !z.tags.some((t) => /番茄炒蛋/.test(t))) return [];
  const linked = db.recipes.find((x) => x.id === 'r1') || base;
  if (!match(linked)) return [];
  if (z.kind === 'tutorial')
    return [
      {
        r: linked,
        alias: '番茄炒蛋 · 我的做法',
        desc: '示例教程做法保留，口味调整单独标注。',
        maker: '原文示例 + 口味调整',
        extra: [],
      },
    ];
  return [
    {
      r: linked,
      alias: '番茄炒蛋 · 复刻建议',
      desc: '从成品外观推测家常做法，不是原作者配方。',
      maker: 'AI 复刻建议',
      extra: [],
    },
  ];
}
function knownGap(r) {
  return r.items
    .filter((x) => x[1] != null)
    .map((x) => {
      const have = db.pantry
        .filter((y) => x[0] === y[0] && x[2] === y[2])
        .reduce((j, y) => j + y[1], 0);
      return [x[0], round(Math.max(0, (x[1] * z.people.length) / recipeServings(r) - have)), x[2]];
    })
    .filter((x) => x[1] > 0);
}
function limitation() {
  const s = [...restrictions(), z.tweak].filter(Boolean).join('、');
  return /过敏|不吃|忌/.test(s)
    ? note('有明确忌口或过敏备注。原型不替你判断安全，请按原料和包装逐项核对后再安排。', true)
    : '';
}
function appV2(keep = false) {
  if (!['understand', 'airesult', 'aiprefs'].includes(page)) {
    oldRender(keep);
    const tabs = $('.tabs');
    if (tabs) tabs.outerHTML = zbar();

    if (page === 'plan') {
      $('.view')?.insertAdjacentHTML(
        'beforeend',
        section('采购', 'tab:shop', '去清单') +
          card(row('购物清单', '按份数与已有食材计算', 'shop', 'tab:shop')),
      );
    }
    return;
  }
  const top = keep ? $('.view')?.scrollTop : 0;
  let b = '',
    actions = '';
  if (page === 'understand') {
    b =
      heading('拍一下 / 第 1 步', '确认拍到的内容', '先确认识别结果，避免把看错的食材排进去。') +
      '<div class="aiCard"><div class="resultThumb">' +
      (z.url
        ? '<img class="art" alt="选择的照片" src="' + z.url + '">'
        : art(lensKinds[z.kind].k)) +
      '</div>' +
      pill(z.origin) +
      '<h2>' +
      nameZ() +
      '</h2><p>' +
      lensKinds[z.kind].hint +
      '</p></div>' +
      manualTags() +
      '<div class="section chips">' +
      Object.entries(lensKinds)
        .map(
          ([k, v]) =>
            '<button data-do="zChange:' +
            k +
            '" class="' +
            (z.kind === k ? 'sel' : '') +
            '">' +
            v.label +
            '</button>',
        )
        .join('') +
      '</div>' +
      note(
        z.kind === 'dish'
          ? '只有成品照时不会声称知道原配方。'
          : z.kind === 'tutorial'
            ? '教程提取与 AI 改法分开。原文没说的用量仍然留空。'
            : z.kind === 'pack'
              ? '看不到配料表就不推断成分或营养。'
              : '确认食材后再配餐；采购仍按手边数量算。',
        z.kind === 'dish' || z.kind === 'tutorial',
      );
    actions = btn(
      z.kind === 'dish'
        ? '给我复刻建议'
        : z.kind === 'pack'
          ? '看看怎么吃'
          : z.kind === 'tutorial'
            ? '核对后调整做法'
            : '用这些安排一餐',
      'zResult',
    );
  }
  if (page === 'airesult') {
    const rs = recAlgo(),
      chosen = rs[z.chosen] || rs[0],
      focus =
        z.kind === 'foods'
          ? '用它们做一顿'
          : z.kind === 'pack'
            ? '这东西怎么吃'
            : '做成我喜欢的味道';
    b =
      heading(
        '玉食 / 餐桌建议',
        focus,
        '基于你确认的「' + E(z.tags.join('、') || '未填') + '」。',
      ) +
      '<div class="context"><button data-do="zPrefs">' +
      E(zpeople()) +
      ' · ' +
      z.people.length +
      ' 人份</button><button data-do="zPrefs">' +
      z.mins +
      ' 分钟 · ' +
      E(z.goal) +
      '</button></div>' +
      limitation();
    if (!chosen) b += card(empty('这组示例没有合适的结果。可以改食材、延长时间，或从食谱里找。'));
    else {
      const gap = knownGap(chosen.r),
        suggestion =
          z.goal === '清淡一点'
            ? '清淡版，出锅前再尝味。'
            : z.goal === '省钱 / 少买'
              ? '先按已有食材做，不默认额外采购。'
              : z.goal === '高蛋白'
                ? '按现有蛋白质食材挑搭配，不给出未经核算的营养数值。'
                : z.goal === '接近原味'
                  ? '先保留原版结构，改动由你确认。'
                  : '保留容易完成的做法。';
      b +=
        '<div class="aiCard">' +
        pill(chosen.maker, z.kind === 'dish') +
        '<h2>' +
        E(chosen.alias) +
        '</h2><p>' +
        E(chosen.desc) +
        '</p><p>' +
        E(chosen.r.time + ' 分钟' + (chosen.extra.length ? ' · 搭配米饭' : '')) +
        '</p></div>';
      if (z.kind === 'import' || z.kind === 'tutorial')
        b += card(
          row('来源例句', '番茄切块、鸡蛋打散。') + row('原文用量', '原文未说明的用量保持空白。'),
        );
      b +=
        section('推荐依据') +
        card(row('本餐条件', (z.tweak || '这顿不额外调整') + ' · ' + suggestion)) +
        section(
          z.kind === 'dish' || z.kind === 'tutorial' ? '安排前核对' : '这顿需要额外买吗？',
          'go:pantry',
          '核对库存',
        ) +
        card(
          gap.length
            ? gap
                .map((x, i) =>
                  row(
                    x[0],
                    (z.tags.includes(x[0])
                      ? '手边数量待核对 · 按当前库存还缺 '
                      : '按当前库存还缺 ') +
                      x[1] +
                      ' ' +
                      x[2],
                    '',
                    'zStock:' + i,
                  ),
                )
                .join('')
            : row('已核对的食材这顿不用买', '仅扣除已确认的数量，不猜未填写用量'),
        );
      if (rs.length > 1)
        b +=
          section('也可以改这道', 'zNext', '换一道') +
          card(row(rs[(z.chosen + 1) % rs.length].alias, rs[(z.chosen + 1) % rs.length].desc));
      if (z.kind === 'dish' || z.kind === 'tutorial')
        b += note('保留基底版本；可以先编辑副本，也可以用建议版排餐。', true);
    }
    actions = chosen
      ? btn('加入餐单', 'zWhere') +
        btn(
          z.kind === 'dish' || z.kind === 'tutorial' ? '先核对并保存食谱' : '修改这一餐条件',
          '' + (z.kind === 'dish' || z.kind === 'tutorial' ? 'zSaveRecipe' : 'zPrefs'),
          'light',
        )
      : btn('修改这一餐条件', 'zPrefs') + btn('查看食谱库', 'tab:recipes', 'ghost');
  }
  if (page === 'aiprefs') {
    b =
      heading(
        '玉食 / 本餐条件',
        '这一餐怎么吃',
        '长期口味可在「我的 → 吃饭搭子」修改。这里的调整只作用于这一餐。',
      ) +
      section('谁吃') +
      card(
        db.members
          .map(
            (m, i) =>
              '<label class="listrow"><input class="ck zperson" type="checkbox" value="' +
              i +
              '" ' +
              (z.people.includes(m.name) ? 'checked' : '') +
              '>' +
              dinerLabel(m.name, buddyPreference(m) || '无常用口味') +
              '</label>',
          )
          .join(''),
      ) +
      label(
        '最多做多久（分钟）',
        '<input id="zmin" type="number" min="5" max="90" value="' + z.mins + '">',
      ) +
      label('这餐的目标', '<select id="zgoal">' + options(goals, z.goal) + '</select>') +
      label('这次怎么调', input('ztweak', '比如不放糖', z.tweak));
    actions = btn('重新给我建议', 'zPrefsCommit');
  }
  $('#phone').innerHTML = zshell(names[page], b, actions);
  if (top) $('.view').scrollTop = top;
  renderRail();
}
render = appV2;
const oldHandle = handle;
handle = function (a, v) {
  const readTags = () =>
    ($('#ztags')?.value || '')
      .split(/[\s,，、；;]+/)
      .filter(Boolean)
      .slice(0, 14);
  const info = () => recAlgo()[z.chosen] || recAlgo()[0];
  const pantrySheet = () =>
    sheet(
      '想先用掉什么？',
      note('勾现有食材。不必录完整个冰箱。') +
        card(
          db.pantry
            .map(
              (x, i) =>
                '<label class="listrow"><input class="ck zpan" type="checkbox" value="' +
                i +
                '" checked><span class="grow"><strong>' +
                E(x[0]) +
                '</strong><small>' +
                x[1] +
                ' ' +
                E(x[2]) +
                '</small></span></label>',
            )
            .join('') || empty('手边食材还是空的。'),
        ) +
        label('可补充没记过的食材', input('zmore', '如鸡蛋、米饭')) +
        btn('用这些配一餐', 'pantryCommit'),
    );
  switch (a) {
    case 'zKind':
      resetZ(v);
      render(true);
      break;
    case 'zChange':
      if (z.kind !== v) {
        const tags = readTags();
        z.kind = v;
        z.tags = z.url ? tags : [...lensKinds[v].arr];
        z.chosen = 0;
        render(true);
      }
      break;
    case 'zPhoto':
      $('#zphoto').click();
      break;
    case 'zShot':
      z.shot = true;
      set('understand');
      break;
    case 'zLink':
      sheet(
        '添加一个来源链接',
        note(
          '仅演示链接导入，不会访问第三方链接。有教程时可转为食谱草稿，没有教程则转成复刻建议。',
        ) +
          label('分享链接', input('zurl', 'https://…')) +
          btn('演示教程提取', 'zLinkCommit:tutorial') +
          btn('演示只有成品画面', 'zLinkCommit:dish', 'light'),
      );
      break;
    case 'zLinkCommit': {
      const u = $('#zurl').value.trim();
      if (u && !/^https?:\/\//i.test(u)) return toast('请输入 http 或 https 开头的链接');
      resetZ(v);
      z.origin = u ? '链接已填写 · 使用样例' : '分享链接样例';
      set('understand');
      break;
    }
    case 'pantryStart':
      resetZ('foods');
      pantrySheet();
      break;
    case 'pantryCommit': {
      const xs = Array.from(document.querySelectorAll('.zpan:checked')).map(
        (i) => db.pantry[+i.value]?.[0],
      );
      const t = $('#zmore')
        .value.trim()
        .split(/[\s,，、]+/)
        .filter(Boolean);
      z.tags = [...new Set(xs.concat(t).filter(Boolean))];
      if (!z.tags.length) return toast('先选择或填一种食材');
      z.origin = '手动选食材';
      set('airesult');
      break;
    }
    case 'zResult':
      z.tags = readTags();
      if (!z.tags.length) return toast('请至少确认一个食材或菜名');
      set('airesult');
      break;
    case 'zPrefs':
      set('aiprefs');
      break;
    case 'zPrefsCommit': {
      const n = Number($('#zmin').value);
      if (!Number.isInteger(n) || n < 5 || n > 90) return toast('填 5–90 分钟');
      const ppl = Array.from(document.querySelectorAll('.zperson:checked'))
        .map((x) => db.members[+x.value]?.name)
        .filter(Boolean);
      z.people = ppl.length ? ppl : ['我'];
      z.mins = n;
      z.goal = $('#zgoal').value;
      z.tweak = $('#ztweak').value.trim();
      z.chosen = 0;
      back();
      break;
    }
    case 'zNext': {
      const n = recAlgo().length;
      if (n > 1) {
        z.chosen = (z.chosen + 1) % n;
        render(true);
      }
      break;
    }
    case 'zOwn': {
      const r = get(id);
      if (!r) return;
      resetZ('tutorial');
      z.sourceR = r.id;
      z.tags = [r.name];
      z.origin = r.source;
      set('airesult');
      break;
    }
    case 'zStock': {
      const x = info()?.r;
      if (!x) return;
      const g = knownGap(x)[+v];
      if (!g) return;
      const have = db.pantry
        .filter((t) => t[0] === g[0] && t[2] === g[2])
        .reduce((a, t) => a + t[1], 0);
      sheet(
        '确认手边的' + g[0],
        label(
          '现有数量（' + E(g[2]) + '）',
          '<input id="zamount" type="number" min="0" step="any" value="' + have + '">',
        ) + btn('确认并重算这餐', 'zStockSave:' + v),
      );
      break;
    }
    case 'zStockSave': {
      const r = info()?.r;
      if (!r) return;
      const g = knownGap(r)[+v],
        raw = $('#zamount').value,
        a = Number(raw);
      if (!g || raw === '' || !Number.isFinite(a) || a < 0) return toast('请输入 0 或实际现有数量');
      db.pantry = db.pantry.filter((t) => !(t[0] === g[0] && t[2] === g[2]));
      if (a > 0) db.pantry.push([g[0], a, g[2], '手边']);
      persist();
      render(true);
      toast('已重算这餐缺什么');
      break;
    }
    case 'zSaveRecipe': {
      const x = info();
      if (!x) return;
      draft = {
        ...x.r,
        name: x.alias,
        source: z.origin,
        kind: x.maker,
        steps: [...x.r.steps, ...(z.tweak ? ['本餐调整：' + z.tweak] : [])],
      };
      set('draft');
      break;
    }
    case 'zWhere': {
      const x = info();
      if (!x) return;
      sheet(
        '把建议加到哪一餐？',
        note('将「' + E(x.alias) + '」加入餐单，不覆盖这餐已有的菜。') +
          label(
            '日期',
            '<select id="zd">' +
              weekMap(
                (d, i) =>
                  '<option value="' +
                  i +
                  '" ' +
                  (i === Math.max(1, day) ? 'selected' : '') +
                  '>' +
                  dayText(i) +
                  ' · 周' +
                  dows[((i % 7) + 7) % 7] +
                  '</option>',
              ).join('') +
              '</select>',
          ) +
          label('餐次', '<select id="zs">' + options(slots, '晚餐') + '</select>') +
          btn('确认加入', 'zPlan'),
      );
      break;
    }
    case 'zPlan': {
      const x = info();
      if (!x) return;
      const d = +$('#zd').value,
        s = $('#zs').value,
        k = key(d, s);
      const p = db.plans[k] || p0();
      if (p.done) return toast('这餐已经做完，请选择另一餐');
      let ride = x.r.id;
      if (z.kind === 'dish' || z.kind === 'tutorial' || z.sourceR) {
        const c = {
          ...x.r,
          id: 'r' + Date.now(),
          name: x.alias,
          kind: x.maker,
          source: z.origin,
          saved: true,
          steps: [...x.r.steps, ...(z.tweak ? ['本餐调整：' + z.tweak] : [])],
        };
        db.recipes.unshift(c);
        ride = c.id;
      }
      if (!p.ids.includes(ride)) p.ids.push(ride);
      for (const n of x.extra) if (!p.extra.includes(n)) p.extra.push(n);
      p.people = [...z.people];
      p.serves = z.people.length || 1;
      const tag = [z.tweak, z.goal].filter(Boolean).join(' · ');
      p.note = [p.note, tag]
        .filter(Boolean)
        .filter((x, i, a) => a.indexOf(x) === i)
        .join('；');
      db.plans[k] = p;
      persist();
      openMeal(d, s);
      toast('已加入 ' + s + ' · 清单按新份数更新');
      break;
    }
    default:
      oldHandle(a, v);
  }
};
document.getElementById('zphoto').addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  if (z.url) URL.revokeObjectURL(z.url);
  z.url = URL.createObjectURL(f);
  z.origin = '本地照片 · 手动确认';
  z.tags = [];
  set('understand');
  e.target.value = '';
});
render();

// 底部导航与购物清单

const render2 = render,
  handle2 = handle;
const stage3 = ['备菜', '下锅', '上桌'];
let cam3 = { mode: 'ask', scene: 'global', mealKey: null, stage: 0, recording: false };
const retained = () => db.media3 || (db.media3 = {});
const currentFilm = (k) =>
  filmDrafts[k] || retained()[k] || { clips: [], selected: [], invited: false, layout: 'auto' };
for (const k of Object.keys(retained())) filmDrafts[k] = retained()[k];
const nav3 = ['home', 'recipes', 'lens', 'plan', 'shop'];
const makeTabs3 = () =>
  '<nav class="tabs" aria-label="底部导航">' +
  nav3
    .map((k) => {
      const n = k === 'home' ? '首页' : roots[k][0];
      return (
        '<button data-do="' +
        (k === 'lens' ? 'v3Global' : 'tab:' + k) +
        '" class="' +
        (tab === k ? 'on ' : '') +
        (k === 'lens' ? 'lensTap' : '') +
        '" ' +
        (tab === k ? 'aria-current="page"' : '') +
        '><span>' +
        svg(roots[k][1]) +
        '</span><span>' +
        n +
        '</span></button>'
      );
    })
    .join('') +
  '</nav>';
function mealCaption3(k) {
  if (!k) return '未选餐卡';
  const [d, s] = splitKey(k);
  return dayText(+d) + ' ' + s + ' · ' + (titleMeal(db.plans[k] || p0()) || '还没有菜');
}
function patchRecord3() {
  const m = db.records.find((x) => x.id === recordId);
  if (!m) return;
  const mk = m.planKey || key(),
    f = currentFilm(mk),
    n = f.clips.length;
  const v = $('.view'),
    sections = [...v.querySelectorAll('.section')];
  const existing = sections.find((el) => el.textContent.includes('今晚做饭片'));
  if (!existing) return;
  existing.outerHTML = section('今晚做饭片', 'v3Record:' + mk, '随手补拍');
  const cards = v.querySelectorAll('.card');
  if (cards.length)
    cards[cards.length - 1].innerHTML =
      row(
        n >= 2 || f.clips.some((c) => !c.type.startsWith('image'))
          ? '生成做饭片 / 预览'
          : n
            ? '只有一张照片，留在餐卡'
            : '去补拍或请同桌一起拍',
        n ? n + ' 份素材 · 仅这顿参与者可见' : '不拍也能记餐和复排',
        'movie',
        'v3Preview:' + m.id,
      ) +
      (n === 1 && f.clips[0].type.startsWith('image')
        ? '<div style="height:112px;overflow:hidden">' +
          (f.clips[0].url
            ? '<img class="art" alt="餐卡照片" src="' + f.clips[0].url + '">'
            : art(2)) +
          '</div>'
        : '');
}
function render3(keep = false) {
  render2(keep);
  const tabs = $('.tabs');
  if (tabs) tabs.outerHTML = makeTabs3();
  if (page === 'meal' || page === 'cook') {
    const old = $('.bar')?.querySelector('[data-do="movie"]');
    if (old) {
      old.dataset.do = 'v3FromMeal';
      old.textContent = page === 'cook' ? '拍一段 · 拍完回到这步' : '记录这顿的做饭片';
    }
  }
  if (page === 'record') patchRecord3();
  if (page === 'plan')
    $('.view')?.insertAdjacentHTML(
      'beforeend',
      section('餐卡回看', 'go:records', '查看全部') +
        card(row('做过的饭', db.records.length + ' 张餐卡 · 可复排、补拍', 'movie', 'go:records')),
    );
  if (page === 'shop') {
    shop3();
    if (stack.length)
      $('.top').firstElementChild.outerHTML =
        '<button class="icon" aria-label="返回" data-do="back">' + svg('back') + '</button>';
  }
  if (page === 'profile' && stack.length && tab !== 'profile') {
    $('.top').firstElementChild.outerHTML =
      '<button class="icon" aria-label="返回" data-do="back">' + svg('back') + '</button>';
  }
}
render = render3;
const bought = () => db.sharedBuy3 || (db.sharedBuy3 = {});
function scopeRows3(mode = shopMode, mealKey = key()) {
  const ledger = {},
    totals = {};
  for (const k of Object.keys(db.plans).sort()) {
    const p = db.plans[k];
    if (!p || p.done || p.cancelled) continue;
    const rows = {};
    for (const id of p.ids) {
      const recipe = get(id);
      for (const [n, q, u, g] of recipe?.items || []) {
        if (!q || !Number.isFinite(q)) continue;
        const token = n + '|' + u,
          x = (rows[token] ??= { token, n, u, g, num: 0 });
        x.num = round(x.num + (q * p.serves) / recipeServings(recipe));
      }
    }
    for (const x of Object.values(rows)) {
      const qty = db.pantry
          .filter((a) => a[0] === x.n && a[2] === x.u)
          .reduce((v, a) => v + a[1], 0),
        have = round(Math.min(x.num, Math.max(0, qty - (ledger[x.token] || 0))));
      ledger[x.token] = round((ledger[x.token] || 0) + have);
      if (mode !== '本周' && k !== mealKey) continue;
      const gap = round(Math.max(0, x.num - have)),
        bkey = k + '|' + x.token,
        purchased = round(Math.min(gap, bought()[bkey] || 0));
      const y = (totals[x.token] ??= { ...x, have: 0, num: 0, gap: 0, purchased: 0, parts: [] });
      y.num = round(y.num + x.num);
      y.have = round(y.have + have);
      y.gap = round(y.gap + gap);
      y.purchased = round(y.purchased + purchased);
      if (gap) y.parts.push({ bkey, gap });
    }
  }
  return Object.values(totals).map((x) => ({ ...x, checked: x.gap > 0 && x.gap === x.purchased }));
}
function shop3() {
  const pantry = shopView === 'pantry';
  const navigation = `<div class="stockTabs" role="group" aria-label="食材视图">
    <button type="button" data-do="shopView:pantry" aria-pressed="${pantry}">冰箱</button>
    <button type="button" data-do="shopView:buy" aria-pressed="${!pantry}">待购</button>
  </div>`;
  const view = $('.view');
  if (pantry) {
    view.innerHTML = navigation + pantryInventory();
    $('.bar').innerHTML = btn('添加食材', 'panedit:new');
    return;
  }
  const open = scopeRows3().filter((x) => x.gap),
    done = open.filter((x) => x.checked);
  const manual = shopMode === '本周' ? db.manual : [];
  view.innerHTML =
    navigation +
    '<div class="chips stockScope" role="group" aria-label="待购范围">' +
    ['本周', '当餐']
      .map(
        (x) =>
          '<button data-do="shopmode:' +
          x +
          '" aria-pressed="' +
          (shopMode === x) +
          '" class="' +
          (shopMode === x ? 'sel' : '') +
          '">' +
          x +
          '</button>',
      )
      .join('') +
    '</div>' +
    (shopMode === '当餐' ? '<p class="muted">' + E(mealCaption3(key())) + '</p>' : '') +
    section('餐单所需') +
    '<p class="muted stockCount">' +
    done.length +
    ' / ' +
    open.length +
    ' 项已买 · 已扣除冰箱库存</p>' +
    ([...new Set(open.map((x) => x.g))]
      .map(
        (g) =>
          section(E(g)) +
          card(
            open
              .filter((x) => x.g === g)
              .map(
                (x) =>
                  '<label class="listrow ' +
                  (x.checked ? 'done' : '') +
                  '"><input class="ck" type="checkbox" data-sync-buy="' +
                  encodeURIComponent(x.token) +
                  '" ' +
                  (x.checked ? 'checked' : '') +
                  '><span class="grow"><strong>' +
                  E(x.n) +
                  '</strong><small>' +
                  E(
                    x.checked
                      ? '已买 ' + x.gap + ' ' + x.u
                      : '待购 ' +
                          round(x.gap - x.purchased) +
                          ' ' +
                          x.u +
                          (x.purchased ? ' · 已买 ' + x.purchased + ' ' + x.u : '') +
                          (x.have ? ' · 库存可用 ' + x.have + ' ' + x.u : ''),
                  ) +
                  '</small></span></label>',
              )
              .join(''),
          ),
      )
      .join('') || card(empty('餐单暂无待购食材'))) +
    (manual.length
      ? section('手动添加') +
        card(manual.map((m, i) => checkRow(m.name, m.amount, 'manual:' + i, m.done)).join(''))
      : '');
  if ($('.bar'))
    $('.bar').innerHTML = btn('添加待购项目', 'addshop') + btn('复制待购清单', 'copyshop', 'light');
}
function handle3(a, v) {
  switch (a) {
    case 'v3Preview': {
      const m = db.records.find((x) => x.id === v);
      if (m) {
        const k = m.planKey || key();
        filmDrafts[k] = currentFilm(k);
        startFilm(m);
      }
      break;
    }
    case 'aiOwn3':
      id = v;
      handle2('zOwn');
      break;
    case 'tab':
    case 'go':
    case 'jump':
      if (v === 'shop') {
        shopMode = '本周';
        shopView = 'pantry';
      }
      if (v !== 'pantry') return handle2(a, v);
      shopView = 'pantry';
      return set('shop');
    case 'shopping':
      shopView = 'buy';
      shopMode = '当餐';
      set('shop');
      break;
    case 'shopView':
      if (page !== 'shop' || (v !== 'buy' && v !== 'pantry')) return;
      shopView = v;
      render();
      $(`[data-do="shopView:${v}"]`)?.focus({ preventScroll: true });
      break;
    case 'shopmode':
      shopMode = v;
      render(true);
      break;
    case 'copyshop': {
      const out = scopeRows3()
        .filter((x) => x.gap && !x.checked)
        .map((x) => x.n + ' ' + round(x.gap - x.purchased) + ' ' + x.u)
        .concat(
          shopMode === '本周'
            ? db.manual.filter((x) => !x.done).map((x) => x.name + ' ' + x.amount)
            : [],
        )
        .join('\n');
      if (!out) return toast('没有未买的项目');
      sheet(
        '未买清单',
        '<textarea class="search" id="copyarea" readonly rows="6">' +
          E(out) +
          '</textarea>' +
          btn('复制文字', 'copyconfirm'),
      );
      break;
    }
    case 'resetok':
      shopView = 'pantry';
      for (const k of Object.keys(filmDrafts)) delete filmDrafts[k];
      handle2(a, v);
      break;
    default:
      handle2(a, v);
  }
}
handle = handle3;
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.syncBuy) {
    const token = decodeURIComponent(t.dataset.syncBuy);
    const row = scopeRows3().find((x) => x.token === token);
    if (row) {
      for (const p of row.parts) bought()[p.bkey] = t.checked ? p.gap : 0;
      persist();
      render(true);
    }
  }
});
window.addEventListener('message', (e) => {
  if (
    e.source !== $('#movie')?.contentWindow ||
    e.data?.type !== 'YUSHI_FILM' ||
    e.data.key !== filmKey ||
    !e.data.draft
  )
    return;
  const raw = e.data.draft;
  const f = { ...raw, clips: raw.clips.map((c) => (c.capture5 ? { ...c, url: '' } : c)) };
  filmDrafts[filmKey] = f;
  retained()[filmKey] = {
    ...f,
    clips: f.clips.filter((c) => !c.url),
    selected: f.selected.filter((id) => f.clips.some((c) => id === c.id && !c.url)),
  };
  persist();
});
render();

// 周餐单与用餐安排

const renderBefore4 = render,
  handleBefore4 = handle;
function seed4() {
  if (db.planExample4) return;
  db.planExample4 = true;
  const mk = '0-晚餐',
    rid = 'm-demo-monday';
  if (!db.plans[mk]) {
    const m = {
      id: rid,
      planKey: mk,
      name: '白菜豆腐汤、米饭',
      ids: ['r3'],
      extra: ['米饭'],
      serves: 1,
      note: '白菜再晚一点下锅。',
      time: '12 月 7 日 · 晚餐',
      film: false,
    };
    db.plans[mk] = {
      ids: ['r3'],
      extra: ['米饭'],
      people: ['我'],
      serves: 1,
      note: m.note,
      done: rid,
    };
    db.records.push(m);
  }
  persist();
}
seed4();
function plan4() {
  const v = $('.view');
  if (!v) return;
  v.innerHTML =
    heading('餐单 / 12 月 7 日–13 日', '这一周怎么吃', '从日期选一餐，做完也在原来的位置看。') +
    '<div class="week" aria-label="选择日期">' +
    weekMap(
      (n, i) =>
        '<button aria-pressed="' +
        (day === i) +
        '" data-do="day:' +
        i +
        '" class="' +
        (day === i ? 'sel' : '') +
        '"><span>周' +
        dows[((i % 7) + 7) % 7] +
        '</span><b>' +
        n +
        '</b></button>',
    ).join('') +
    '</div>' +
    '<div class="planFrame">' +
    slots
      .map((s, i) => {
        const p = db.plans[key(day, s)] || p0(),
          title = titleMeal(p),
          isDone = !!p.done;
        return (
          '<button class="slot4" data-do="slot:' +
          s +
          '"><span class="square">' +
          svg(isDone ? 'plan' : title ? 'plan' : 'plus') +
          '</span><span class="grow"><span class="slotTitle">' +
          s +
          '</span><span class="slotSub ' +
          (!title ? 'slotGhost' : '') +
          '">' +
          E(title || '还没安排') +
          '</span></span>' +
          (isDone ? pill('已做') : title ? pill('已安排') : '') +
          svg('next') +
          '</button>'
        );
      })
      .join('') +
    '</div>';
  $('.bar')?.remove();
}
function meal4() {
  const v = $('.view');
  if (!v) return;
  const sec = [...v.querySelectorAll('.section')].find((x) => x.textContent.includes('买菜准备'));
  if (sec) {
    const later = sec.nextElementSibling;
    if (later?.classList.contains('note')) later.remove();
    const p = meal(),
      missing = scopeRowsFor4().filter((x) => x.gap && !x.checked).length;
    if (!titleMeal(p) || !missing) sec.remove();
    else
      sec.outerHTML =
        '<div class="miniShop4"><span>还缺 ' +
        missing +
        ' 样食材</span><button data-do="shopping">去清单 →</button></div>';
  }
}
function scopeRowsFor4() {
  return scopeRows3('当餐');
}
function decideDate4() {
  sheet(
    '哪一餐想做？',
    label(
      '那天',
      '<select id="pd">' +
        weekMap(
          (d, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === day ? 'selected' : '') +
            '>' +
            dayText(i) +
            ' · 周' +
            dows[((i % 7) + 7) % 7] +
            '</option>',
        ).join('') +
        '</select>',
    ) +
      label('哪一餐', '<select id="ps">' + options(slots, slot) + '</select>') +
      btn('就放这餐', 'addhere'),
  );
}
render = function (keep = false) {
  renderBefore4(keep);
  if (page === 'plan') plan4();
  if (page === 'meal') meal4();
};
handle = function (a, v) {
  if (a === 'slot') return showSlot4(v);
  if (a === 'tonight') return showSlot4('晚餐', 1);
  if (a === 'where') return decideDate4();
  if (a === 'resetok') {
    handleBefore4(a, v);
    seed4();
    return render();
  }
  return handleBefore4(a, v);
};
render();
