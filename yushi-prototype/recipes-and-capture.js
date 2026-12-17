// 拍摄与照片预览
const renderPre5 = render,
  handlePre5 = handle;
function filmMedia5(k) {
  const f = currentFilm(k);
  return {
    ...f,
    clips: f.clips.map((c) =>
      c.capture5 ? { ...c, url: c.type.startsWith('image') ? plate5 : video5 } : c,
    ),
  };
}
const recipePhoto5 = (id) => get(id)?.photos?.[0] || { r1: plate5, r3: soup5, r4: chicken5 }[id];
const camIcon5 = (p) =>
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>';
const cross5 = camIcon5('M6 6l12 12M18 6 6 18');
const photo5 = camIcon5(
  'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 16l5-5 4 4 3-3 6 6 M16 8h.01',
);
const vid5 = camIcon5('M3 7h12v10H3z M15 10l6-3v10l-6-3z');
let capture5 = null,
  savedTarget5 = null;
const photoMarkup5 = (alt, className = 'art') =>
  '<img class="' + className + '" src="' + plate5 + '" alt="' + alt + '">';
function home5() {
  const seed = get('r1') || db.recipes[0],
    p = db.plans['1-晚餐'] || p0();
  const v = $('.view');
  v.innerHTML =
    '<div class="home5"><h1 class="title">想吃点什么？</h1><p class="sub">从一道想做的菜开始。</p><button class="hero5" data-do="detail:' +
    seed.id +
    '">' +
    photoMarkup5('家常番茄炒蛋') +
    '<span class="hero5copy"><span>我的食谱 · ' +
    seed.time +
    ' 分钟</span><strong>' +
    E(seed.name) +
    '</strong><span>看看做法 ' +
    svg('next') +
    '</span></span></button><button class="taste5" data-do="aiOwn3:' +
    seed.id +
    '">口味建议 ' +
    svg('next') +
    '</button><div class="today5"><button class="statusMeal" data-do="tonight"><span class="square">' +
    svg('plan') +
    '</span><span class="grow"><strong>今晚 · 晚餐</strong><small>' +
    E(titleMeal(p) || '还没定晚餐') +
    '</small></span>' +
    svg('next') +
    '</button></div></div>';
  const header = $('.top strong');
  if (header) header.textContent = '玉食';
}
function tabs5() {
  return (
    '<nav class="tabs" aria-label="底部导航">' +
    ['home', 'recipes', 'capture', 'plan', 'shop']
      .map((k) =>
        k === 'capture'
          ? '<button class="capLauncher" data-do="v3Global" aria-label="拍一下" aria-haspopup="dialog"><span>' +
            svg('lens') +
            '</span></button>'
          : '<button data-do="tab:' +
            k +
            '" class="' +
            (k === tab ? 'on' : '') +
            '" ' +
            (k === tab ? 'aria-current="page"' : '') +
            '><span>' +
            svg(roots[k][1]) +
            '</span><span>' +
            (k === 'home' ? '首页' : roots[k][0]) +
            '</span></button>',
      )
      .join('') +
    '</nav>'
  );
}
function mediaSection5(k) {
  const clips = currentFilm(k).clips;
  if (!clips.length) return;
  const v = $('.view');
  v.insertAdjacentHTML(
    'beforeend',
    '<section class="media5"><div class="section"><h2>这餐的素材</h2><span class="muted">' +
      clips.length +
      ' 项</span></div>' +
      clips
        .map(
          (c, i) =>
            '<button class="mediaItem5" data-do="capClip:' +
            i +
            '"><img src="' +
            (c.url && c.type.startsWith('image')
              ? E(c.url)
              : c.type.startsWith('image')
                ? plate5
                : wok5) +
            '" alt=""><span class="grow"><strong>' +
            (c.type.startsWith('image') ? '照片' : '做饭片段') +
            '</strong><small>' +
            ((c.capture5 && c.noStage) || c.stage == null ? '' : stage3[c.stage] + ' · ') +
            (c.capture5 ? '演示素材' : '这顿饭') +
            '</small></span>' +
            svg('next') +
            '</button>',
        )
        .join('') +
      '</section>',
  );
}
function skinRecipes5() {
  document
    .querySelectorAll('#results [data-do^="detail:"], .view [data-do^="pick:"]')
    .forEach((b) => {
      const id = b.dataset.do.split(':')[1],
        img = recipePhoto5(id);
      if (img) {
        const el = b.querySelector('img');
        if (el) {
          el.src = img;
          el.alt = '';
        }
      }
    });
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') skinRecipes5();
});
function planBadge5() {
  $('.planFrame')
    ?.querySelectorAll('.slot4')
    .forEach((b, i) => {
      const k = key(day, slots[i]),
        p = db.plans[k] || p0();
      if (currentFilm(k).clips.length && !p.done && !titleMeal(p)) {
        const sub = b.querySelector('.slotSub');
        sub.textContent = '还没排菜 · 已存素材';
        sub.classList.remove('slotGhost');
        b.querySelector('.grow').insertAdjacentHTML('afterend', pill('有素材'));
      }
    });
}
render = function (keep = false) {
  renderPre5(keep);
  const tabs = $('.tabs');
  if (tabs) tabs.outerHTML = tabs5();
  document
    .querySelectorAll('#rail [data-do^="lensStart:"],#rail [data-do="v3Global"]')
    .forEach((x) => x.remove());
  if (page === 'home') {
    home5();
    $('.top').lastElementChild.outerHTML =
      '<button class="icon avatarBtn" aria-label="打开我的" data-do="go:profile"><span class="avatarFace">玉</span></button>';
  }
  if (page === 'recipes' || page === 'pick') skinRecipes5();
  if (page === 'plan') planBadge5();
  if (page === 'meal') {
    mediaSection5(key());
    const old = $('.bar [data-do="v3FromMeal"]');
    if (old) old.textContent = '拍一下';
  }
  if (page === 'cook') {
    const old = $('.bar [data-do="v3FromMeal"]');
    if (old) old.textContent = '拍一下';
  }
  if (page === 'record') {
    const m = db.records.find((x) => x.id === recordId);
    if (m) mediaSection5(m.planKey || key());
  }
  if (page === 'airesult' && z.question === 'eat') {
    const t = $('.view .title'),
      s = $('.view .sub');
    if (t) t.textContent = '怎么搭成一餐？';
    if (s) s.textContent = '先用照片里的菜，再看看能搭些什么。';
  }
  if (['recipes', 'plan', 'shop', 'profile'].includes(page)) $('.view > .overline')?.remove();
  if (page === 'shop') {
    const s = $('.view > .sub');
    if (s) s.textContent = '餐单用到的，扣掉手边已有的。';
  }
  if (page === 'plan') {
    const s = $('.view > .sub');
    if (s) s.textContent = '12 月 7–13 日';
  }
};
function openCam5(k = null, phase = 0) {
  const previous = document.activeElement;
  capture5 = { view: 'finder', k, phase, media: null, press: null, lastFocus: previous };
  paintCap5();
}
function endPress5() {
  const p = capture5?.press;
  if (!p) return null;
  clearTimeout(p.t);
  capture5.press = null;
  $('.capModal5')?.classList.remove('recording5');
  return p;
}
function dismiss5(restore = true) {
  const c = capture5;
  if (!c) return;
  endPress5();
  capture5 = null;
  $('.capOverlay5')?.remove();
  document.querySelectorAll('[data-cap-inert]').forEach((el) => {
    el.inert = false;
    delete el.dataset.capInert;
  });
  if (restore && c.lastFocus?.isConnected) c.lastFocus.focus({ preventScroll: true });
}
function renderCaptureMedia5(m, preview = false) {
  if (m.kind === 'video') {
    return (
      '<video class="capMedia5" src="' +
      (m.url || video5) +
      '"' +
      (m.url ? '' : ' poster="' + wok5 + '"') +
      ' playsinline ' +
      (preview ? 'controls preload="metadata"' : 'muted') +
      '></video>'
    );
  }
  return '<img class="capMedia5" src="' + (m.url || plate5) + '" alt="拍下的照片">';
}
function paintCap5() {
  const c = capture5;
  if (!c) return;
  let layer = $('.capOverlay5');
  if (!layer) {
    const host = $('#phone');
    layer = document.createElement('div');
    layer.className = 'capOverlay5';
    [...host.children, $('.rail')]
      .filter(Boolean)
      .filter((x) => !x.inert)
      .forEach((el) => {
        el.inert = true;
        el.dataset.capInert = '1';
      });
    host.append(layer);
  }
  const preview = c.view === 'review' || c.view === 'play';
  const finder = c.view === 'finder';
  let title = finder
    ? '拍一下'
    : c.view === 'target'
      ? '放到哪一餐？'
      : c.view === 'play'
        ? c.media.kind === 'photo'
          ? '查看照片'
          : '播放视频'
        : c.media.kind === 'video'
          ? '看看这一段'
          : '看看这一张';
  const backBtn =
    preview && c.view !== 'play'
      ? '<button class="capText5" data-do="capRetry">重拍</button>'
      : c.view === 'target'
        ? '<button class="capText5" data-do="capReturn">返回预览</button>'
        : '<span></span>';
  layer.innerHTML =
    '<section role="dialog" aria-modal="true" aria-label="' +
    title +
    '" class="capModal5 ' +
    (c.view === 'target' ? 'capTarget5' : '') +
    '"><div class="capGrab5" aria-hidden="true"></div><header class="capHead5"><button class="capClose5" data-do="capClose" aria-label="关闭">' +
    cross5 +
    '</button><strong>' +
    title +
    '</strong>' +
    backBtn +
    '</header>' +
    (c.view === 'target'
      ? '<form class="capDestination5" id="capDateForm">' +
        label(
          '日期',
          '<input type="date" required id="capDay5" value="' + localISO(dayOf()) + '">',
        ) +
        label('餐次', '<select required id="capSlot5"></select>') +
        '<p id="capDateHint5" class="capHint5"></p>' +
        '<button class="btn" type="submit">保存到这餐</button>' +
        '</form>'
      : '<div class="capView5">' +
        (finder
          ? '<img class="capMedia5" src="' +
            plate5 +
            '" alt="番茄炒蛋示例取景"><img class="capMedia5 recFrame5" src="' +
            wok5 +
            '" alt=""><span class="capStamp5">示例取景</span><div class="capFocus5" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span class="recBadge5" role="status"><i></i> 录制中</span>'
          : renderCaptureMedia5(c.media, true)) +
        '</div>' +
        (finder
          ? '<div class="captureControls5"><p role="status">' +
            E(c.error || '轻点拍照，按住录像') +
            '</p><div><button class="capAux5" data-do="capGallery" aria-label="从相册选择">' +
            photo5 +
            '<small>相册</small></button><button class="capShutter5" aria-label="拍照，或按住录像" type="button"><i></i></button><button class="capAux5" data-do="capQuick" aria-label="录一小段">' +
            vid5 +
            '<small>录一小段</small></button></div></div>'
          : c.view === 'play'
            ? ''
            : '<div class="capActions5">' +
              (c.media.kind === 'photo'
                ? '<div class="capPair5"><button data-do="capHow:make">怎么做</button><button data-do="capHow:eat">怎么吃</button><button data-do="capStock">录入清单</button></div>'
                : '') +
              btn('保存到计划', 'capSave') +
              (c.media.url ? '<p class="localCap5">素材保存在当前浏览器</p>' : '') +
              '</div>')) +
    '</section>';
  if (finder) {
    const shutter = $('.capShutter5');
    shutter.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || capture5.press) return;
      e.preventDefault();
      shutter.setPointerCapture(e.pointerId);
      const p = {
        id: e.pointerId,
        held: false,
        t: setTimeout(() => {
          if (capture5?.press === p && capture5.scope12 !== 'photo') {
            p.held = true;
            $('.capModal5')?.classList.add('recording5');
          }
        }, 360),
      };
      capture5.press = p;
    });
    shutter.addEventListener('pointerup', (e) => {
      if (capture5?.press?.id !== e.pointerId) return;
      const p = endPress5();
      captureSample5(p.held ? 'video' : 'photo');
    });
    for (const name of ['pointercancel', 'lostpointercapture'])
      shutter.addEventListener(name, (e) => {
        if (capture5?.press?.id === e.pointerId) endPress5();
      });
    shutter.addEventListener('click', (e) => {
      if (e.detail === 0 && capture5?.view === 'finder' && !capture5.press) captureSample5('photo');
    });
    shutter.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  if (c.view === 'target') targetHint5();
  $('.capClose5')?.focus({ preventScroll: true });
}
function captureSample5(kind) {
  if (capture5?.view !== 'finder') return;
  endPress5();
  capture5.media = { kind, url: '', sample: true };
  capture5.view = 'review';
  paintCap5();
}
function targetKey5() {
  return $('#capSlot5').value;
}
function targetHint5(reset = true) {
  const select = $('#capSlot5');
  if (reset) {
    const value = $('#capDay5').value;
    const keys = value ? mediaDestinations(dayOf(new Date(value + 'T12:00:00'))) : [];
    select.innerHTML = keys
      .map((k) => {
        const p = db.plans[k],
          s = splitKey(k)[1];
        const title = p?.mealName || (p && titleMeal(p));
        return `<option value="${E(k)}" ${s === slot ? 'selected' : ''}>${E(title ? s + ' · ' + title : s)}</option>`;
      })
      .join('');
  }
  const k = targetKey5();
  $('#capDateHint5').textContent = k ? mediaAudience(capture5.media, k) : '请选择用餐日期';
  $('#capDateForm [type=submit]').disabled = !k;
}
function saveCapture5(k) {
  const c = capture5;
  if (!c?.media || !/^\d-[早午晚]餐$/.test(k)) return;
  const m = c.media,
    f = currentFilm(k),
    i = Math.max(Date.now(), ...f.clips.map((c) => c.id + 1));
  const item = {
    id: i,
    stage: c.phase,
    actor: 'A',
    type: m.kind === 'photo' ? 'image/demo' : 'video/demo',
    url: m.url || '',
    capture5: !!m.sample,
    noStage: !c.k,
  };
  const val = { ...f, clips: [...f.clips, item], selected: [...f.selected, i] };
  filmDrafts[k] = val;
  retained()[k] = {
    ...val,
    clips: val.clips.filter((x) => !x.url),
    selected: val.selected.filter((id) => val.clips.some((x) => x.id === id && !x.url)),
  };
  persist();
  savedTarget5 = k;
  const from = c.k;
  dismiss5(false);
  if (page === 'meal' || page === 'plan' || page === 'record') render(true);
  if (c.lastFocus?.isConnected) c.lastFocus.focus({ preventScroll: true });
  else
    $('.bar [data-do="v3FromMeal"], .tabs [aria-current], .top [data-do="back"]')?.focus({
      preventScroll: true,
    });
  const t = $('#toast');
  if (t) {
    const [d, s] = splitKey(k);
    t.innerHTML =
      '<span>已存到 12 月 ' +
      calendarDate(d).getDate() +
      ' 日 ' +
      s +
      '</span>' +
      (from ? '' : ' <button data-do="capOpenSaved">查看</button>');
    t.classList.add('on');
    clearTimeout(t._cap);
    t._cap = setTimeout(() => t.classList.remove('on'), 5500);
  }
}
function startAdvice5(which) {
  const m = capture5?.media;
  if (m?.kind !== 'photo') return;
  dismiss5(false);
  resetZ(which === 'make' ? 'dish' : 'foods');
  z.question = which;
  z.shot = true;
  z.tags = m.sample ? (which === 'make' ? ['番茄炒蛋'] : ['番茄', '鸡蛋']) : [];
  z.origin = m.sample ? '示例照片' : '本地照片 · 请确认内容';
  z.url = m.url || plate5;
  set('understand');
}
handle = function (a, v) {
  switch (a) {
    case 'v3Global':
    case 'lensStart':
      return openCam5();
    case 'v3FromMeal':
      return openCam5(key(), page === 'cook' ? (step === 0 ? 0 : 1) : 0);
    case 'v3Record':
      return openCam5(v, 2);
    case 'capClose':
      return dismiss5();
    case 'capRetry':
      capture5.view = 'finder';
      capture5.media = null;
      return paintCap5();
    case 'capReturn':
      capture5.view = 'review';
      return paintCap5();
    case 'capQuick':
      return captureSample5('video');
    case 'capGallery':
      $('#capFiles5').click();
      return;
    case 'capHow':
      return startAdvice5(v);
    case 'capSave':
      if (capture5.k) return saveCapture5(capture5.k);
      capture5.view = 'target';
      return paintCap5();
    case 'capConfirm':
      return saveCapture5(targetKey5());
    case 'capOpenSaved':
      if (savedTarget5) {
        const [d, s] = splitKey(savedTarget5);
        return showSlot4(s, +d);
      }
      return;
    case 'capClip': {
      const m = page === 'record' ? db.records.find((x) => x.id === recordId) : null;
      const clip = currentFilm(m?.planKey || key()).clips[+v];
      if (!clip) return;
      capture5 = {
        view: 'play',
        media: { kind: clip.type.startsWith('image') ? 'photo' : 'video', url: clip.url },
        lastFocus: document.activeElement,
      };
      return paintCap5();
    }
    default:
      return handlePre5(a, v);
  }
};
document.addEventListener('change', (e) => {
  if (e.target.id === 'capDay5') targetHint5();
  if (e.target.id === 'capSlot5') targetHint5(false);
  if (e.target.id !== 'capFiles5' || capture5?.view !== 'finder') return;
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f || !/^(image|video)\//.test(f.type)) return;
  if (f.size > 8 * 1024 * 1024) {
    capture5.error = '相册素材请选 8 MB 以内';
    return paintCap5();
  }
  const c = capture5,
    reader = new FileReader();
  reader.onload = () => {
    if (capture5 !== c || c.view !== 'finder') return;
    c.media = {
      kind: f.type.startsWith('image') ? 'photo' : 'video',
      url: reader.result,
      sample: false,
    };
    c.view = 'review';
    paintCap5();
  };
  reader.onerror = () => {
    if (capture5 !== c) return;
    c.error = '没读到这份素材，请再选一次';
    paintCap5();
  };
  reader.readAsDataURL(f);
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'capDateForm') {
    e.preventDefault();
    saveCapture5(targetKey5());
  }
});
document.addEventListener(
  'keydown',
  (e) => {
    if (!capture5) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      dismiss5();
    }
    if (e.key === 'Tab') {
      const list = [...$('.capModal5').querySelectorAll('button,select,video[controls]')],
        a = list[0],
        b = list.at(-1);
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        b.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a.focus();
      }
    }
  },
  true,
);
document.addEventListener('click', (e) => {
  if (e.target === $('.capOverlay5')) dismiss5();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) endPress5();
});
render();

// 首页与食谱详情
const renderBefore6 = render;
const sunPlate6 = plate5;
const arrow6 = camIcon5('M4 12h15M13 6l6 6-6 6');
const plateIcon6 = camIcon5(
  'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
);
function home6() {
  const p = db.plans['1-晚餐'] || p0(),
    r = get('r1') || db.recipes[0];
  if (!r) return;
  const D = E(r.name),
    plan = titleMeal(p);
  $('.view').innerHTML =
    '<div class="dayline6"><span>12 月 8 日 · 周二</span></div><h1 class="title">今天想做什么？</h1>' +
    '<section class="recipeFeature6" aria-label="这道想做"><button class="heroImage6" data-do="detail:' +
    r.id +
    '" aria-label="查看' +
    D +
    '的做法"><img src="' +
    sunPlate6 +
    '" alt="' +
    D +
    '"><span class="pictureLabel6">' +
    r.time +
    ' 分钟</span><span class="pictureArrow6">' +
    arrow6 +
    '</span></button>' +
    '<div class="heroCaption6"><div><h2>' +
    D +
    '</h2><p>从AI 推荐</p></div><button data-do="aiOwn3:' +
    r.id +
    '">' +
    svg('mix') +
    '<span>口味建议</span></button></div></section>' +
    '<button class="dinner6" data-do="tonight"><span class="dinnerIcon6">' +
    plateIcon6 +
    '</span><span class="grow"><strong>今晚 · 晚餐</strong><small>' +
    E(plan || '晚餐还没定') +
    '</small></span>' +
    svg('next') +
    '</button>';
}
function decoratePlan6() {
  const v = $('.view');
  const title = v.querySelector('.title');
  if (title) title.textContent = '这周吃什么';
  const sub = v.querySelector('.sub');
  if (sub) sub.textContent = '12 月 7–13 日';
  v.querySelector('.planFrame')?.setAttribute('aria-label', '三餐安排');
  v.querySelectorAll('.slot4').forEach((b, i) => {
    const sq = b.querySelector('.square');
    if (sq) {
      sq.innerHTML = '<span aria-hidden="true">' + ['早', '午', '晚'][i] + '</span>';
    }
  });
}
render = function (keep = false) {
  renderBefore6(keep);
  const v = $('.view');
  if (!v) return;
  const host = $('#phone');
  host.dataset.surface = page;
  if (page === 'home') home6();
  if (page === 'plan') decoratePlan6();
  if (page === 'shop') {
    v.querySelector('.progress')?.remove();
    const c = v.querySelector('.chips+.section+.muted');
    if (c) c.classList.add('shopProgress6');
  }
  const name = { home: '玉食', recipes: '食谱', plan: '餐单' };
  if (name[page] && $('.top strong')) $('.top strong').textContent = name[page];
};
render();

// 食谱推荐
const renderBefore7 = render,
  handleBefore7 = handle;
let lens7 = 'pantry',
  focusRec7 = null;
const themes7 = { pantry: '手边食材', season: '时节', taste: '我的口味' };
names.recommend7 = '推荐做法';
function pickCandidate7(l = lens7) {
  const has = (name) => db.pantry.some((p) => p[0] === name && Number(p[1]) > 0);
  const pref = (db.members.find((x) => x.name === '我')?.pref || '').trim();
  const blocked = pref
    .split(/[，、,；; ]+/)
    .map((x) => x.match(/^(?:不吃|忌)(.+)$/)?.[1] || x.match(/^对(.+)过敏$/)?.[1])
    .filter(Boolean);
  const ranked =
    l === 'season'
      ? ['r3', 'r4', 'r1']
      : l === 'taste'
        ? ['r1', 'r3', 'r4']
        : has('番茄')
          ? ['r1', 'r3', 'r4']
          : has('白菜')
            ? ['r3', 'r1', 'r4']
            : ['r4', 'r3', 'r1'];
  const base = ranked
    .map((k) => seedRecipes.find((x) => x.id === k))
    .find((r) => !r.items.some(([n]) => blocked.some((a) => n.includes(a))));
  if (!base) return null;
  const key = base.id,
    missing = knownGap7(base);
  const covered = base.items.filter((x) => has(x[0])).map((x) => x[0]);
  const why =
    l === 'season'
      ? key === 'r3'
        ? '12 月的热汤灵感，适合想吃口热乎的晚上。'
        : '12 月想吃点热乎的，先给你一道家常做法。'
      : l === 'taste'
        ? key === 'r1' && pref.includes('不放糖')
          ? '你常选不放糖，这个做法不额外加糖。'
          : pref
            ? '目前的演示没有匹配这项口味，先给你一道家常做法。'
            : '还没设置常用口味，先给你一道家常做法。'
        : covered.length
          ? '可先用手边的' + covered.join('、') + '。'
          : '还没找到和库存匹配的菜，先推荐一道家常做法。';
  const steps = [...base.steps];
  if (l === 'taste' && key === 'r1' && pref.includes('不放糖'))
    steps[steps.length - 1] =
      '番茄炒出汁，倒回鸡蛋翻匀。先尝番茄的味道，再决定是否加盐，不额外加糖。';
  return {
    r: {
      ...base,
      steps,
      source: 'AI 生成示例',
      kind: 'AI 做法示例',
      saved: false,
      exampleBase: key,
    },
    key,
    why,
    missing,
  };
}
function knownGap7(r) {
  return r.items
    .filter(
      ([n, q, u]) =>
        q > db.pantry.filter((p) => p[0] === n && p[2] === u).reduce((a, p) => a + Number(p[1]), 0),
    )
    .map((x) => x[0]);
}
function recPhoto7(key) {
  return recipePhoto5(key) || plate5;
}
function home7() {
  const candidate = pickCandidate7(),
    p = db.plans['1-晚餐'] || p0();
  const r = candidate?.r;
  $('.view').innerHTML =
    '<div class="dayline6">12 月 8 日 · 周二</div><h1 class="title">做点什么好？</h1><div class="recSwitch7" aria-label="推荐依据">' +
    Object.entries(themes7)
      .map(
        ([k, n]) =>
          '<button data-do="recTheme7:' +
          k +
          '" aria-pressed="' +
          (k === lens7) +
          '">' +
          n +
          '</button>',
      )
      .join('') +
    '</div>' +
    (r
      ? '<section class="recipeFeature6" aria-label="AI 推荐"><button class="heroImage6" data-do="recOpen7" aria-label="看看' +
        E(r.name) +
        '的做法"><img src="' +
        recPhoto7(candidate.key) +
        '" alt="' +
        E(r.name) +
        '"><span class="pictureLabel6">AI 推荐 · ' +
        r.time +
        ' 分钟</span><span class="pictureArrow6">' +
        arrow6 +
        '</span></button>' +
        '<div class="recCopy7"><h2>' +
        E(r.name) +
        '</h2><p>' +
        E(candidate.why) +
        '</p>' +
        (candidate.missing.length
          ? '<small>还需准备 ' + E(candidate.missing.join('、')) + '</small>'
          : '<small>这道菜的已列食材，手边都有</small>') +
        '</div></section>'
      : card(empty('目前没有符合忌口的演示推荐。'))) +
    '<button class="dinner6" data-do="tonight"><span class="dinnerIcon6">' +
    plateIcon6 +
    '</span><span class="grow"><strong>今晚 · 晚餐</strong><small>' +
    E(titleMeal(p) || '还没安排') +
    '</small></span>' +
    svg('next') +
    '</button>';
}
function showRec7() {
  const c = focusRec7;
  if (!c) return;
  const r = c.r;
  $('.view').innerHTML =
    '<div class="cover plainDetail6"><img class="art" src="' +
    recPhoto7(c.key) +
    '" alt="' +
    E(r.name) +
    '"></div><h1 class="detailTitle6">' +
    E(r.name) +
    '</h1><p class="detailLead6">' +
    r.time +
    ' 分钟 · ' +
    recipeServings(r) +
    ' 人份 · ' +
    E(r.source) +
    '</p>' +
    '<p class="recWhy7">' +
    E(c.why) +
    (c.missing.length ? ' 还需准备：' + E(c.missing.join('、')) + '。' : '') +
    '</p>' +
    section('食材与用量') +
    card(r.items.map(([n, q, u]) => row(n, q ? q + ' ' + u : '用量待核对')).join('')) +
    section('怎么做') +
    card(r.steps.map((x, i) => row(i + 1 + '. ' + x)).join('')) +
    '<button class="recEdit7" data-do="recEdit7">编辑食谱 ' +
    svg('next') +
    '</button>';
  const bar = $('.bar');
  if (bar) bar.innerHTML = btn('想做这道', 'recWhere7');
  else
    $('.view').insertAdjacentHTML(
      'afterend',
      '<footer class="bar">' + btn('想做这道', 'recWhere7') + '</footer>',
    );
}
render = function (keep = false) {
  renderBefore7(keep);
  if (page === 'home') home7();
  if (page === 'recommend7') showRec7();
  if (page === 'recipes') {
    const s = $('.view .sub');
    if (s) s.textContent = '这里仅收你保存、导入或手动创建的食谱。';
    if (!db.recipes.some((x) => x.saved)) {
      const res = $('#results');
      if (res)
        res.innerHTML =
          '<div class="empty recipeEmpty7"><strong>还没有食谱</strong><p>从首页的推荐开始，或者导入自己的做法。</p><button data-do="tab:home">去看推荐 ' +
          svg('next') +
          '</button></div>';
    }
  }
  if (page === 'pick' && !db.recipes.some((x) => x.saved))
    $('.view')?.insertAdjacentHTML('beforeend', card(empty('还没有已保存的食谱')));
};
handle = function (a, v) {
  switch (a) {
    case 'recTheme7':
      if (themes7[v]) {
        lens7 = v;
        render(true);
        $('.recSwitch7 [data-do="recTheme7:' + v + '"]')?.focus({ preventScroll: true });
      }
      return;
    case 'recOpen7':
      focusRec7 = pickCandidate7();
      if (focusRec7) return set('recommend7');
      return;
    case 'recEdit7':
      if (!focusRec7) return;
      draft = { ...focusRec7.r };
      return set('draft');
    case 'recWhere7':
      if (!focusRec7) return;
      return sheet(
        '哪一餐想做？',
        label(
          '哪天',
          '<select id="pd7">' +
            weekMap(
              (d, i) =>
                '<option value="' +
                i +
                '" ' +
                (day === i ? 'selected' : '') +
                '>' +
                dayText(i) +
                ' · 周' +
                dows[((i % 7) + 7) % 7] +
                '</option>',
            ).join('') +
            '</select>',
        ) +
          label('哪一餐', '<select id="ps7">' + options(slots, slot) + '</select>') +
          btn('就放这餐', 'recAdd7'),
      );
    case 'recAdd7': {
      const c = focusRec7,
        d = +$('#pd7').value,
        s = $('#ps7').value;
      if (!c || !slots.includes(s) || !Number.isInteger(d) || !Number.isInteger(+d)) return;
      const k = key(d, s),
        p = db.plans[k] || p0();
      if (p.done) return toast('这餐已经做完，请另选一餐');
      if (!p.ids.some((x) => get(x)?.name === c.r.name)) {
        const r = { ...c.r, id: 'r-ai-' + Date.now() };
        db.recipes.push(r);
        p.ids.push(r.id);
      }
      db.plans[k] = p;
      persist();
      showSlot4(s, d);
      return toast('已加入这餐');
    }
    case 'resetok':
      lens7 = 'pantry';
      focusRec7 = null;
      return handleBefore7(a, v);
    default:
      return handleBefore7(a, v);
  }
};
render();

// 食谱库与智能排餐
const preRender8 = render,
  preHandle8 = handle;
let bookView8 = 'all',
  bookFilter8 = null,
  bookList8 = false,
  bookSort8 = false,
  fan8 = false,
  mealPreview8 = null;
const icon8 = {
  link: camIcon5(
    'M10 14l4-4M9 16l-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 4a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-2 2',
  ),
  photo: photo5,
  text: camIcon5('M5 5h14M12 5v14M8 19h8'),
  manual: camIcon5('M4 16v4h4l11-11-4-4L4 16zm9-9 4 4'),
  search: camIcon5('M15 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0z M14 14l5 5'),
  grid: camIcon5('M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'),
  list: camIcon5('M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'),
  sort: camIcon5('M8 4v15M5 7l3-3 3 3M16 20V5m-3 12 3 3 3-3'),
};
const types8 = {
  link: ['链接', 'importLink8', '粘贴分享链接'],
  photo: ['图片', 'importPhoto8', '从图片添加'],
  text: ['文字', 'importText8', '粘贴食谱文字'],
  manual: ['手动添加', 'draft', '手动添加食谱'],
};
for (const [k, v] of Object.entries(types8)) if (k !== 'manual') names[v[1]] = v[2];
names.mealAI8 = '这餐怎么搭';
function nav8() {
  return (
    '<nav class="tabs dock8" aria-label="底部导航">' +
    ['recipes', 'plan', 'camera', 'shop', 'profile']
      .map((k) =>
        k === 'camera'
          ? '<button class="dockCam8" data-do="v3Global" aria-label="拍一下" aria-haspopup="dialog"><span>' +
            svg('lens') +
            '</span><span>拍一下</span></button>'
          : '<button data-do="tab:' +
            k +
            '" class="' +
            (tab === k ? 'on' : '') +
            '" ' +
            (tab === k ? 'aria-current="page"' : '') +
            '><span>' +
            svg(roots[k][1]) +
            '</span><span>' +
            roots[k][0] +
            '</span></button>',
      )
      .join('') +
    '</nav>'
  );
}
function rankRecipesByStock(recipes, servings) {
  const stock = new Map();
  for (const [name, quantity, unit] of db.pantry) {
    const key = JSON.stringify([name, unit]);
    stock.set(key, (stock.get(key) || 0) + Number(quantity));
  }
  return recipes
    .map((recipe) => {
      const factor = (servings ?? recipeServings(recipe)) / recipeServings(recipe);
      const remaining = new Map(stock);
      let covered = 0;
      for (const [name, quantity, unit] of recipe.items) {
        if (!(quantity > 0) || !unit) continue;
        const key = JSON.stringify([name, unit]);
        const left = (remaining.get(key) || 0) - quantity * factor;
        remaining.set(key, left);
        if (left >= -1e-9) covered++;
      }
      return { recipe, coverage: covered / (recipe.items.length || 1) };
    })
    .sort((a, b) => b.coverage - a.coverage)
    .map(({ recipe }) => recipe);
}

function libraryItems8() {
  const rs = db.recipes.filter(
    (x) =>
      x.saved &&
      (!bookFilter8 || foldersOf(x).includes(bookFilter8)) &&
      (!query || x.name.includes(query) || x.tags?.some((t) => t.includes(query))),
  );
  const browseAll = bookView8 === 'all' && !bookFilter8 && !query && !bookSort8;
  return (browseAll ? rankRecipesByStock(rs) : rs).sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      (bookSort8 ? a.name.localeCompare(b.name, 'zh-Hans') : 0),
  );
}
function libraryBody8() {
  const rs = libraryItems8();
  if (!rs.length) {
    return (
      '<div class="libraryEmpty8">' +
      svg('book') +
      '<strong>' +
      (query
        ? '没找到相符的食谱'
        : bookFilter8
          ? '这个食谱夹还没有食谱'
          : bookView8 === 'boxes'
            ? '还没有食谱夹'
            : '还没有食谱') +
      '</strong></div>'
    );
  }
  if (bookView8 === 'boxes' && !bookFilter8) {
    const groups = [...new Set(rs.flatMap(foldersOf))];
    return (
      '<div class="folderGrid8">' +
      groups
        .map((c, i) => {
          const subset = rs.filter((r) => foldersOf(r).includes(c));
          return (
            '<button class="folder8" data-do="bookGroup8:' +
            i +
            '"><div>' +
            subset
              .slice(0, 3)
              .map((r) =>
                recipePhoto5(r.id) || recipePhoto5(r.exampleBase)
                  ? '<img alt="" src="' +
                    E(recipePhoto5(r.id) || recipePhoto5(r.exampleBase)) +
                    '">'
                  : '<span class="folderBlank8">' + svg('book') + '</span>',
              )
              .join('') +
            '</div><strong>' +
            E(c) +
            '</strong><small>' +
            subset.length +
            ' 道食谱</small></button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  if (!bookList8) return tiles(rs);
  return card(
    rs
      .map((r) =>
        row(
          E(r.name),
          (r.time || '—') + ' 分钟 · ' + E(r.source || '我的食谱'),
          r.k,
          'detail:' + r.id,
        ),
      )
      .join(''),
  );
}
function updateLibrary8() {
  const out = $('#results');
  if (out) {
    out.innerHTML = libraryBody8();
    skinRecipes5();
  }
}
function drawTodaysRecipe8(previousId) {
  const saved = db.recipes.filter((recipe) => recipe.saved);
  const pool = saved.length ? saved : db.recipes.filter((recipe) => recipe.source === '演示餐单');
  const choices = pool.length > 1 ? pool.filter((recipe) => recipe.id !== previousId) : pool;
  const recipe = choices[Math.floor(Math.random() * choices.length)];
  if (!recipe) return sheet('今天吃什么', note('还没有可以抽取的食谱。'));

  const photo = recipePhoto5(recipe.id) || recipePhoto5(recipe.exampleBase);
  const detail = [saved.length ? '' : '示例食谱', recipe.time > 0 ? recipe.time + ' 分钟' : '']
    .filter(Boolean)
    .join(' · ');
  sheet(
    '今天吃什么',
    `<div class="todayRecipe8" role="status">
      ${photo ? `<img src="${E(photo)}" alt="">` : ''}
      <div><strong>${E(recipe.name)}</strong>${detail ? `<small>${E(detail)}</small>` : ''}</div>
    </div>` +
      btn('就吃它', 'chooseDish:' + E(recipe.id)) +
      btn('查看食谱', 'detail:' + E(recipe.id), 'light') +
      (pool.length > 1 ? btn('再抽一次', 'drawTodaysRecipe8:' + E(recipe.id), 'light') : ''),
  );
  if (previousId) $('.sheet [data-do^="drawTodaysRecipe8:"]')?.focus();
}

function showRecipes8() {
  const t = $('.top');
  t.innerHTML = `<strong>食谱</strong><button type="button" class="todayRecipeButton8" data-do="drawTodaysRecipe8" aria-haspopup="dialog">${svg('mix')}今天吃什么</button>`;
  $('.view').innerHTML =
    '<div class="libraryTabs8" aria-label="食谱浏览方式"><button data-do="bookView8:boxes" aria-pressed="' +
    (bookView8 === 'boxes') +
    '">食谱夹</button><button data-do="bookView8:all" aria-pressed="' +
    (bookView8 === 'all') +
    '">全部食谱</button></div>' +
    '<div class="searchRow8"><label for="q">' +
    icon8.search +
    '<input id="q" type="search" placeholder="搜索食谱" value="' +
    E(query) +
    '"></label><button data-do="sort8" aria-pressed="' +
    bookSort8 +
    '" aria-label="按菜名排序">' +
    icon8.sort +
    '</button><button data-do="view8" aria-pressed="' +
    bookList8 +
    '" aria-label="切换网格和列表">' +
    (bookList8 ? icon8.grid : icon8.list) +
    '</button></div>' +
    (bookFilter8
      ? '<button class="backGroup8" data-do="bookView8:boxes">' +
        svg('back') +
        E(bookFilter8) +
        '</button>'
      : '') +
    '<div id="results"></div>';
  $('.bar')?.remove();
  updateLibrary8();
  drawFan8();
}
function drawFan8() {
  $('.fabWrap8')?.remove();
  $('.fanCurtain8')?.remove();
  const host = $('#phone');
  if (fan8)
    host.insertAdjacentHTML(
      'beforeend',
      '<div class="fanCurtain8" data-do="fanClose8" aria-hidden="true"></div>',
    );
  host.insertAdjacentHTML(
    'beforeend',
    '<div class="fabWrap8' +
      (fan8 ? ' expanded8' : '') +
      '">' +
      (fan8
        ? '<div class="fanActions8" role="group" aria-label="添加方式">' +
          Object.entries(types8)
            .map(
              ([k, v], i) =>
                '<button class="fanItem8 fan' +
                i +
                '" data-do="entry8:' +
                k +
                '"><span>' +
                icon8[k] +
                '</span><strong>' +
                v[0] +
                '</strong></button>',
            )
            .join('') +
          '</div>'
        : '') +
      '<button id="fab8" class="fab8" data-do="fan8" aria-label="' +
      (fan8 ? '关闭添加菜单' : '添加食谱') +
      '" aria-expanded="' +
      fan8 +
      '">' +
      (fan8 ? cross5 : svg('plus')) +
      '</button></div>',
  );
}
function showImport8(k) {
  const cam = k === 'photo',
    v = $('.view');
  const title = types8[k][2];
  v.innerHTML =
    '<h1 class="title">' +
    title +
    '</h1>' +
    (cam
      ? '<div class="photoWell8">' +
        icon8.photo +
        btn(photoName ? '更换图片' : '选择图片', 'photo', 'light') +
        (photoName ? '<small>' + E(photoName) + '</small>' : '') +
        '</div>'
      : k === 'link'
        ? label(
            '链接',
            '<textarea id="importText" placeholder="https://…">' + E(imp) + '</textarea>',
          )
        : label(
            '食谱文字',
            '<textarea id="importText" placeholder="菜名、食材和做法">' + E(imp) + '</textarea>',
          )) +
    '<p class="muted">' +
    (cam
      ? '从图片整理做法。只有成品照时，结果会标为 AI 建议。'
      : '保留能核对的来源和用量，不清楚的内容留空。') +
    '</p>';
  v.insertAdjacentHTML(
    'afterend',
    '<footer class="bar">' +
      btn('生成食谱草稿', 'importGenerate8:' + k) +
      (k === 'link' ? btn('试试链接读取失败', 'linkfail', 'ghost') : '') +
      '</footer>',
  );
}
function mealAiContent8() {
  const m = mealPreview8;
  if (!m) return;
  const have = m.draftName16 ?? titleMeal(db.plans[m.k] || p0()),
    missing = m.missing;
  $('.view').innerHTML =
    '<h1 class="title">这餐怎么搭</h1><p class="sub">' +
    E(m.caption) +
    '</p>' +
    (have ? '<p class="recWhy7">保留原有的 ' + E(have) + '，只补这次确认的内容。</p>' : '') +
    (m.dishes.length || m.extra.length
      ? section('建议加到这餐') +
        card(
          m.dishes.map((x) => row(x.name, E(x.source), 'pan')).join('') +
            m.extra.map((n) => row(n, '主食 · 临时菜名', 'pan')).join(''),
        )
      : '<p class="empty">这餐不需要再加菜。</p>') +
    (missing.length
      ? section('还需要准备') +
        card(missing.map((x) => row(x, '按当前人数和已填库存估算')).join(''))
      : '') +
    '<p class="muted">示例建议；未核对的食材不算已有。</p>';
  if (m.dishes.length || m.extra.length)
    $('.view').insertAdjacentHTML(
      'afterend',
      '<footer class="bar">' + btn('就这样安排', 'mealAiApply8') + '</footer>',
    );
}
function mealAiMake8(p = meal(), pending = []) {
  if (p.done) return;
  const recipeFor = (id) => get(id) || pending.find((r) => r.id === id);
  const bad = p.people
    .flatMap((n) => buddyPreference(db.members.find((m) => m.name === n)).split(/[、，,；; ]+/))
    .map((x) => x.match(/^(?:不吃|忌)(.+)$/)?.[1] || x.match(/^对(.+)过敏$/)?.[1])
    .filter(Boolean);
  const allowed = (r) => r && !r.items.some(([n]) => bad.some((x) => n.includes(x)));
  const dishNames = [...p.ids.map((x) => recipeFor(x)?.name), ...p.extra];
  const c = pickCandidate7('pantry');
  const main = allowed(c?.r) ? c.r : seedRecipes.find(allowed);
  const soup = seedRecipes.find((x) => x.id === 'r3');
  const toAdd = (!dishNames.length ? [main, ...(p.serves > 1 ? [soup] : [])] : [soup]).filter(
    allowed,
  );
  const dishes = [
    ...new Map(
      toAdd
        .filter((x) => !dishNames.includes(x.name))
        .map((x) => [
          x.name,
          { ...x, source: 'AI 配餐示例', kind: 'AI 生成示例', saved: false, exampleBase: x.id },
        ]),
    ).values(),
  ];
  const extra =
    !dishNames.includes('米饭') && !bad.includes('米饭') && !!(dishes.length || dishNames.length)
      ? ['米饭']
      : [];
  const totals = {};
  for (const r of [...p.ids.map(recipeFor).filter(Boolean), ...dishes])
    for (const [n, q, u] of r.items) {
      if (q) totals[n + '|' + u] = (totals[n + '|' + u] || 0) + (q * p.serves) / recipeServings(r);
    }
  const missing = [
    ...new Set(
      Object.entries(totals)
        .filter(([token, q]) => {
          const [n, u] = token.split('|');
          return (
            q > db.pantry.filter((x) => x[0] === n && x[2] === u).reduce((a, x) => a + x[1], 0)
          );
        })
        .map(([token]) => token.split('|')[0]),
    ),
  ];
  mealPreview8 = {
    k: key(),
    dishes,
    extra,
    missing,
    caption: dayText(day) + ' · ' + slot + ' · ' + p.serves + ' 人份',
  };
  set('mealAI8');
}
render = function (keep = false) {
  if (page === 'home') {
    page = 'recipes';
    if (tab === 'home') tab = 'recipes';
  }
  preRender8(keep);
  const tabs = $('.tabs');
  if (tabs) tabs.outerHTML = nav8();
  $('#rail')?.querySelector('[data-do="jump:home"]')?.remove();
  if (page === 'recipes') showRecipes8();
  if (page === 'mealAI8') mealAiContent8();
  for (const [k, o] of Object.entries(types8)) if (k !== 'manual' && page === o[1]) showImport8(k);
  if (page === 'meal') {
    const prior = $('.view [data-do="ai"]');
    if (prior) {
      prior.dataset.do = 'mealAi8';
      prior.textContent = '帮我排这餐';
    }
  }
};
handle = function (a, v) {
  if (a === 'tab' || a === 'jump') fan8 = false;
  switch (a) {
    case 'drawTodaysRecipe8':
      if (page === 'recipes') return drawTodaysRecipe8(v);
      return;
    case 'fan8':
      if (page === 'recipes') {
        fan8 = !fan8;
        drawFan8();
        (fan8 ? $('.fan0') : $('#fab8'))?.focus({ preventScroll: true });
      }
      return;
    case 'fanClose8':
      fan8 = false;
      drawFan8();
      $('#fab8')?.focus({ preventScroll: true });
      return;
    case 'bookView8':
      bookView8 = v;
      bookFilter8 = null;
      query = '';
      return render();
    case 'bookGroup8':
      bookFilter8 = [...new Set(libraryItems8().flatMap(foldersOf))][+v] || null;
      return render();
    case 'view8':
      bookList8 = !bookList8;
      bookView8 = 'all';
      bookFilter8 = null;
      return render();
    case 'sort8':
      bookSort8 = !bookSort8;
      return render();
    case 'entry8':
      if (!types8[v]) return;
      fan8 = false;
      mode = v;
      imp = '';
      photoName = '';
      if (v === 'manual') {
        draft = {
          id: null,
          name: '',
          time: 0,
          cat: '未分类',
          k: 2,
          items: [],
          steps: [],
          source: '手动添加',
          kind: '手动食谱',
          saved: false,
        };
        return set('draft');
      }
      return set(types8[v][1]);
    case 'linkfail':
      if (page !== 'importLink8') break;
      imp = $('#importText')?.value || imp;
      return sheet(
        '暂时读不到这个链接',
        note('可以改用截图、文字或手动添加。', true) +
          btn('用截图或图片', 'entry8:photo') +
          btn('粘贴食谱文字', 'entry8:text', 'light') +
          btn('手动添加', 'entry8:manual', 'ghost'),
      );
    case 'importGenerate8':
      mode = v;
      if (v === 'photo' && !photoName) return toast('先选择一张图片');
      if (v !== 'photo' && !$('#importText')?.value.trim())
        return toast(v === 'link' ? '先粘贴链接' : '先粘贴食谱文字');
      return generate();
    case 'mealAi8':
      return mealAiMake8();
    case 'mealAiApply8': {
      const m = mealPreview8;
      if (!m || m.k !== key() || meal().done) return toast('这餐已经变了，请重新查看');
      const p = edit();
      for (const x of m.dishes)
        if (!p.ids.some((k) => get(k)?.name === x.name)) {
          const r = { ...x, id: 'r-meal-' + Date.now() + '-' + p.ids.length };
          db.recipes.push(r);
          p.ids.push(r.id);
        }
      for (const n of m.extra) if (!p.extra.includes(n)) p.extra.push(n);
      persist();
      back();
      return toast('已安排这餐');
    }
    case 'go':
      if (v === 'import') return handle('entry8', 'link');
      break;
    case 'v3Global':
      if (fan8) {
        fan8 = false;
        drawFan8();
      }
      break;
    case 'resetok':
      fan8 = false;
      bookView8 = 'all';
      bookFilter8 = null;
      break;
  }
  return preHandle8(a, v);
};
document.addEventListener('input', (e) => {
  if (page === 'recipes' && e.target.id === 'q') updateLibrary8();
});
document.addEventListener(
  'keydown',
  (e) => {
    if (!fan8 || page !== 'recipes') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      handle('fanClose8');
    }
    if (e.key === 'Tab') {
      const items = [...document.querySelectorAll('.fabWrap8 button')],
        a = items[0],
        b = items.at(-1);
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        b?.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a?.focus();
      }
    }
  },
  true,
);
render();
