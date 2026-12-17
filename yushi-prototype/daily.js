// 日常餐单与搭子点菜。沿用原型的食谱、相机、做饭和资源库。
(() => {
  const migrated = migrateHomes();
  indexSavedFilms12();
  const baseRender = render,
    baseHandle = handle;
  const art = '<img class="pair" src="./yushi-prototype/dinner.svg" alt="">';
  const bell = camIcon5('M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4z M10 21q2 2 4 0');
  const heart = camIcon5('M12 21S2 14 2 8a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2q0 6-10 13z');
  const moon = camIcon5('M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z M17 3v6m-3-3h6');
  const sun = camIcon5(
    'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  );
  const rise = camIcon5('M2 17h20M6 21h12M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2m14 0 2-2');
  const bowl = camIcon5(
    'M2 11h20c-2 13-18 13-20 0ZM8 21h8M7 8c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6',
  );
  const act = (action, content, cls = '', name = '', pressed) =>
    `<button type="button" class="${cls}" data-do="${E(action)}"${name ? ' aria-label="' + E(name) + '"' : ''}${typeof pressed === 'boolean' ? ' aria-pressed="' + pressed + '"' : ''}>${content}</button>`;
  const line = (...items) => '<div class="dline">' + items.join('') + '</div>';
  const photo = (r) => r && recipePhoto5(r.exampleBase || r.id);
  const cover = (r) => (photo(r) ? `<img src="${E(photo(r))}" alt="">` : bowl);
  const field = (id, placeholder, value = '') =>
    `<input id="${id}" placeholder="${placeholder}" value="${E(value)}">`;
  const options = (list, selected) =>
    list.map((x) => `<option ${x === selected ? 'selected' : ''}>${E(x)}</option>`).join('');
  const tickets = () => (db.tickets ??= []);
  const pending = () => tickets().filter((x) => !x.accepted);
  const saved = () => db.recipes.filter((x) => x.saved);
  const offered = () => saved().filter((x) => !db.hiddenMenu?.includes(x.id));
  const mealIcon = (s) => ({ 早餐: rise, 午餐: sun, 晚餐: moon })[s] || bowl;
  const times = () =>
    `<select aria-label="用餐日期" id="when">${weekMap((n, i) => `<option value="${i}" ${day === i ? 'selected' : ''}>${dayText(i)}</option>`).join('')}</select><select aria-label="餐次" id="which">${options(slotList(), slot)}</select>`;

  const mealHour = (s) =>
    ({ 早餐: 8, 早午餐: 10, 午餐: 12, 下午茶: 15, 晚餐: 18, 夜宵: 22 })[s.split(' · ')[0]] ?? 16;
  function daily() {
    const all = slots
      .filter((s) => !db.plans[key(day, s)]?.cancelled)
      .filter((s) => {
        const k = key(day, s);
        return (
          ['早餐', '午餐', '晚餐'].includes(s) ||
          db.plans[k]?.done ||
          titleMeal(db.plans[k] || p0()) ||
          mealMediaCount(k)
        );
      });
    const active =
      all.find((s) => db.plans[key(day, s)]?.cooking && !db.plans[key(day, s)]?.done) ||
      all
        .slice()
        .sort(
          (a, b) =>
            Math.abs(mealHour(a) - new Date().getHours()) -
            Math.abs(mealHour(b) - new Date().getHours()),
        )
        .find((s) => titleMeal(db.plans[key(day, s)] || p0()) && !db.plans[key(day, s)].done);
    const header = $('.top');
    header.innerHTML = `<strong>餐单</strong>${act('go:prefs', svg('me') + '搭子', 'quickBuddies', '吃饭搭子')}<i></i>${act('orders', heart, 'dicon', '想吃')}${act('messages', bell, 'dicon' + (pending().length ? ' dot' : ''), '消息')}`;
    const week = weekMap((n, i) =>
      act(
        'day:' + i,
        `<span>${i === dayOf() ? '今' : dows[((i % 7) + 7) % 7]}</span><b>${n}</b>`,
        (day === i ? 'chosen ' : '') +
          (slots.some(
            (s) =>
              !db.plans[key(i, s)]?.cancelled &&
              (db.plans[key(i, s)]?.done ||
                titleMeal(db.plans[key(i, s)] || p0()) ||
                mealMediaCount(key(i, s))),
          )
            ? 'hasplan'
            : ''),
        dayText(i),
        day === i,
      ),
    ).join('');
    const sectionTitle =
      day === dayOf() ? '今天' : day === dayOf() + 1 ? '明天' : '周' + dows[((day % 7) + 7) % 7];
    view().innerHTML = `<div class="daily">
 ${line(act('shift:-7', svg('back'), 'dicon', '上一周') + '<h2>' + (calendarDate(day).getMonth() + 1) + ' 月</h2>' + act('shift:7', svg('next'), 'dicon', '下一周') + (day !== dayOf() ? act('today', '今天', 'dtext') : ''), '<i></i>', act('batch', svg('plan') + '批量规划', 'dtext'))}
 <div class="days">${week}</div>
 ${act('menu', art + '<strong>今天想吃什么？</strong><span>邀请搭子点菜 ' + svg('next') + '</span>', 'invite')}
 ${line('<h2>' + sectionTitle + '的餐单</h2>', '<i></i>', act('newMeal', svg('plus') + '创建', 'dtext'))}
 ${[...new Set([active, ...all])]
   .filter(Boolean)
   .map((s) => mealRow(s, s === active))
   .join('')}
 ${anniversaryStrip()}
 </div>`;
    $('.bar')?.remove();
  }
  function mealRow(s, featured) {
    const k = key(day, s),
      p = db.plans[k] || p0(),
      name = titleMeal(p),
      open = expandedMealKey === k && (name || p.done);
    const together = db.plans[k] ? store12().shared[k] || [] : defaultTable(k);
    const withNames = together.map(dinerDisplayName).join('、');
    const image = p.ids.map(get).find(photo);
    const count = mealMediaCount(k);
    const library = act(
      'mealLibrary:' + k,
      icon8.photo + '资源库' + (count ? ' · ' + count : ''),
      'dtext',
      s + '资源库',
    );
    const actions =
      library + act('shareMeal:' + k, recipeIcon('share') + '共享', 'dtext', s + '共享');
    const main = p.done
      ? act('rec:' + p.done, '回看', 'solid')
      : act('make:' + s, p.cooking ? '继续做饭' : p.ids.length ? '开始做饭' : '完成', 'solid');
    const extra = open ? `<div class="expanded">${mealCardBody(p, k)}${mealExtras(k)}</div>` : '';
    const editBtn = p.done ? '' : act('editFromList17:' + s, pen16, 'dicon', '编辑' + s);
    const label = `<span class="sunmark">${mealIcon(s.split(' · ')[0])}</span><b>${E(s)}</b>`;
    if (count && !name && !p.done)
      return `<article class="dmeal"><div class="dline librarySlot"><b>${label}</b><i></i>${library}${act('createMeal:' + k, '＋ 创建', 'dtext', '创建' + s)}</div></article>`;
    const toggle = 'toggleMealCard:' + s;
    if (!featured && !open)
      return `<article class="dmeal">${act(name || p.done ? toggle : 'createMeal:' + k, label + '<span class="summary">' + E(p.mealName || name || (p.done ? '餐照' : withNames ? '和' + withNames + '一起吃' : '')) + '</span>' + (p.done ? '<span class="done">已完成</span>' : !name ? '<span class="new">＋ 创建</span>' : '') + (name ? svg('next') : ''), 'collapsed')}</article>`;
    return `<article class="dmeal" id="meal-card-${k}">
 ${line(act(toggle, label + `<small>${p.serves} 人份${p.cooking && !p.done ? ' · 做饭中' : ''}</small>`, 'mealname'), '<i></i>', editBtn)}
 ${tableCaption(k, p, withNames)}
 ${act(toggle, (image ? cover(image) : '') + '<strong>' + E(name || (p.done ? '餐照' : '')) + down15 + '</strong>', 'dishcover' + (!image ? ' plain' : '') + (open ? ' expandedCover' : ''))}
 ${!p.done && day < dayOf() ? line(act('doneNow:' + s, '吃过了', 'dtext'), act('moveNow:' + s, '移到今天', 'dtext'), act('cancelPlan:' + s, '取消计划', 'dtext')) : ''}${extra}${mealNoteStrip(k)}${line(actions, '<i></i>', main)}</article>`;
  }
  function profile() {
    $('.bar')?.remove();
    $('.top').innerHTML =
      '<i></i>' +
      act(
        'settings',
        camIcon5(
          'M10 3h4l1 2 3 1 2 3-1 3 1 3-2 3-3 1-1 2h-4l-1-2-3-1-2-3 1-3-1-3 2-3 3-1z M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
        ),
        'dicon',
        '设置',
      );
    view().innerHTML =
      act('nickname', art + '<strong>' + E(db.nick) + '</strong>' + svg('next'), 'identity') +
      '<div class="dcounts">' +
      [
        ['recipes', saved().length, '食谱'],
        ['memories', db.records.length, '记下的餐'],
        ['prefs', db.members.length - 1, '吃饭搭子'],
      ]
        .map(([a, n, t]) =>
          act(
            a === 'memories' ? a : a === 'recipes' ? 'tab:recipes' : 'go:' + a,
            '<b>' + n + '</b>' + t,
          ),
        )
        .join('') +
      '</div>' +
      act(
        'vip',
        svg('mix') + (db.isVip ? '玉食会员 · 已开通' : '玉食会员') + '<i></i>' + svg('next'),
        'vipline',
      ) +
      card(
        row('素材库', '', 'movie', 'go:library12', libraryCount()) +
          row('吃饭搭子', '', 'me', 'go:prefs') +
          row('我的电子菜单', '', 'book', 'menu') +
          row('饮食回忆', '', 'plan', 'memories'),
      ) +
      card(
        row('想吃列表', '', 'pan', 'orders') +
          row('消息', '', 'mix', 'messages') +
          row('分享链接', '', 'home', 'linkList'),
      );
  }
  function menu() {
    sheet(
      '我的电子菜单',
      `<div class="menuHero">${art}<b>${E(db.menuName || db.nick + '的小馆')}</b></div>` +
        card(
          saved()
            .map(
              (r) =>
                `<label class="listrow menuItem"><span>${cover(r)}</span><strong class="grow">${E(r.name)}</strong><input class="ck onmenu" value="${E(r.id)}" type="checkbox" ${offered().includes(r) ? 'checked' : ''}></label>`,
            )
            .join(''),
        ) +
        act('addNames', svg('plus') + '批量加菜', 'dtext') +
        btn('邀请搭子点菜', 'sendMenu') +
        btn('预览菜单', 'order', 'light'),
    );
  }
  function order() {
    sheet(
      EName(),
      '<div class="menuHero">' +
        art +
        '<b>今天你点菜</b></div>' +
        card(
          offered()
            .map(
              (r) =>
                `<label class="listrow menuItem"><span>${cover(r)}</span><strong class="grow">${E(r.name)}</strong><input class="ck request" value="${E(r.id)}" type="checkbox"></label>`,
            )
            .join(''),
        ) +
        field('wish', '还想吃点别的？写个愿望') +
        line(field('sign', '称呼', dinerDisplayName('阿禾')), field('remark', '留言')) +
        line(times()) +
        '<label class="listrow"><input class="ck" type="checkbox" id="later">暂不定时间</label>' +
        btn('我想吃这个', 'submitTicket'),
    );
  }
  function EName() {
    return db.menuName || db.nick + '的小馆';
  }
  function ticket(i) {
    const o = tickets()[i];
    sheet(
      '点菜小票',
      `<div class="receipt"><small>${E(o.by)} · ${o.accepted ? '已接单' : o.k ? dateLabel12(o.k) : '想吃'}</small><h2>${E(o.names.join('、'))}</h2>${E(o.note)}<div>♡</div></div>` +
        (o.accepted
          ? btn('查看餐单', 'locate:' + i)
          : line(times()) + btn('包在我身上', 'take:' + i) + btn('稍后再说', 'close', 'light')),
    );
  }
  function orders(messages) {
    sheet(
      messages ? '消息' : '想吃列表',
      card(
        tickets()
          .map((o, i) =>
            !messages && o.accepted
              ? ''
              : row(
                  o.names.join('、'),
                  o.by + ' · ' + (o.accepted ? '已接单' : o.k ? '待确认' : '想吃'),
                  'book',
                  'ticket:' + i,
                ),
          )
          .reverse()
          .join('') ||
          '<div class="vacant">' + (messages ? '暂无消息' : '还没有想吃的菜') + '</div>',
      ) + btn('邀请搭子点菜', 'menu'),
    );
  }
  function place(ids, extra, d, s) {
    const k = key(d, s),
      p = db.plans[k] || planForTable(k);
    if (p.done || p.cancelled) return false;
    p.ids = [...new Set([...p.ids, ...ids])];
    p.extra = [...new Set([...p.extra, ...extra])];
    joinDefaultTable(k, p);
    db.plans[k] = p;
    return true;
  }
  function batch() {
    sheet(
      '批量规划',
      line(
        '<select id="fromDay">' +
          weekMap(
            (n, i) => `<option value="${i}" ${i === day ? 'selected' : ''}>${dayText(i)}</option>`,
          ).join('') +
          '</select>',
        '至',
        '<select id="endDay">' +
          weekMap(
            (n, i) =>
              `<option value="${i}" ${i === weekStart() + 6 ? 'selected' : ''}>${dayText(i)}</option>`,
          ).join('') +
          '</select>',
      ) +
        slotList()
          .map(
            (s) =>
              `<label class="listrow"><input type="checkbox" class="ck batchSlot" value="${s}" ${s === slot ? 'checked' : ''}>${s}</label>`,
          )
          .join('') +
        btn('预览餐单', 'schedule'),
    );
  }
  let preview = [];
  function schedule() {
    const dishes = saved(),
      ss = Array.from(document.querySelectorAll('.batchSlot:checked'), (x) => x.value);
    if (!ss.length || +$('#fromDay').value > +$('#endDay').value) return toast('请选择日期和餐次');
    if (!dishes.length) return toast('请先保存食谱');
    preview = [];
    for (let d = +$('#fromDay').value; d <= +$('#endDay').value; d++)
      for (const s of ss)
        if (!db.plans[key(d, s)]?.done && !db.plans[key(d, s)]?.cancelled) preview.push({ d, s });
    if (!preview.length) return toast('所选餐次已有计划');
    sheet(
      '预览餐单',
      preview
        .map(({ d, s }, i) =>
          line(
            '<b>' + calendarDate(d).getDate() + ' 日 · ' + s + '</b>',
            `<select class="batchPick" aria-label="${dayText(d) + s}">${db.plans[key(d, s)] ? '<option value="" selected>保留原餐</option>' : ''}${dishes.map((r, j) => `<option value="${E(r.id)}" ${!db.plans[key(d, s)] && i % dishes.length === j ? 'selected' : ''}>${db.plans[key(d, s)] ? '加入原餐 · ' : ''}${E(r.name)}</option>`).join('')}${db.plans[key(d, s)] && !db.plans[key(d, s)].cooking ? dishes.map((r) => `<option value="replace|${E(r.id)}">替换为 · ${E(r.name)}</option>`).join('') : ''}<option value="">跳过</option></select>`,
          ),
        )
        .join('') + btn('确认创建', 'doBatch'),
    );
  }
  function currentPick() {
    return { d: +$('#when').value, s: $('#which').value };
  }
  render = function (keep = false) {
    const scroll = keep ? view()?.scrollTop : 0;
    baseRender(keep);
    $('#phone').dataset.scene = page;
    if (page === 'plan') daily();
    if (page === 'profile') profile();
    if (page === 'plan' && db.tickets?.some((t) => !t.accepted && t.k && +splitKey(t.k)[0] === day))
      $('.invite').insertAdjacentHTML(
        'afterend',
        act('orders', '有待确认的点菜 ' + svg('next'), 'dtext'),
      );
    if (page === 'room12') {
      const r = tagged12(rk12);
      if (r?.savedFilm && mealFilms12(rk12).some((c) => c.id === r.savedFilm))
        $('.head14')?.insertAdjacentHTML('afterend', act('savedFilm', '回看成片', 'dtext'));
      if (r?.members.length) {
        const hidden = r.links.filter((l) => videoFor12(l.id)?.owner !== '我').length;
        $('.head14')?.insertAdjacentHTML(
          'afterend',
          line(
            '<b>' + (r.surprise ? '惊喜模式' : '实时共享') + '</b>',
            '<i></i>',
            act('surprise', r.surprise ? '揭晓 ' + hidden + ' 段' : '开启惊喜', 'dtext'),
          ),
        );
      }
    }
    if (page === 'shop') {
      $('.top').innerHTML = fridgeHeader(shopView);
      $('.stockTabs button').textContent = '库存';
      if (
        shopView === 'buy' &&
        (scopeRows3().some((x) => x.purchased) || db.manual.some((x) => x.done))
      )
        $('.bar').insertAdjacentHTML('afterbegin', btn('已购入库', 'stockIn'));
    }
    for (const f of features) f.render?.();
    if (scroll && view()) view().scrollTop = scroll;
  };
  document.addEventListener('change', (e) => {
    if (e.target.matches('.onmenu')) {
      db.hiddenMenu = Array.from(
        document.querySelectorAll('.onmenu:not(:checked)'),
        (x) => x.value,
      );
      persist();
    }
  });
  const cameraBase = paintCap5,
    sampleBase = captureSample5;
  paintCap5 = function () {
    cameraBase();
    const c = capture5,
      controls = $('.captureControls5');
    for (const f of features) f.camera?.(c);
    if (!controls || !c || c.view !== 'finder' || c.scope12 === 'photo') return;
    const video = c.scope12 === 'room' || c.videoMode;
    const pick = db.clipLength || '3 秒';
    const buttons = (list, action, selected) =>
      list.map((t) => act(action + ':' + t, t, t === selected ? 'picked' : '')).join('');
    controls.querySelector('[data-do=capQuick]')?.remove();
    if (!c.error) controls.querySelector('p')?.remove();
    controls.insertAdjacentHTML(
      'afterbegin',
      `<section class="capModes">${video ? buttons(['1 秒', '3 秒', '5 秒', '自由'], 'lengthPick', pick) : ''}${c.scope12 !== 'room' ? '<div>' + buttons(['拍照', '视频'], 'cameraMode', video ? '视频' : '拍照') + '</div>' : ''}</section>`,
    );
    controls.classList.toggle('videoMode', !!video);
    controls.querySelector('.capShutter5').setAttribute('aria-label', video ? '录视频' : '拍照');
  };
  captureSample5 = function (kind) {
    return sampleBase(capture5?.videoMode ? 'video' : kind);
  };
  const ui = {
    act,
    line,
    options,
    times,
    art,
    field,
    cover,
    photo,
    tickets,
    place,
    saved,
    offered,
    menu,
    order,
    orders,
    ticket,
    profile,
    baseHandle,
    currentPick,
    heart,
  };
  const features = [
    cookingFlow(ui),
    socialFlow(ui),
    kitchenFlow(ui),
    accountFlow(ui),
    buddyFlow(ui),
    tableFlow(ui),
    mealTouchFlow(ui),
    mediaLibraryFlow(ui),
  ];
  handle = function (a, v) {
    if (db.loggedOut && !['auth', 'code', 'checkCode', 'habit', 'close'].includes(a)) return;
    if (db.loggedOut && a === 'close') return render();

    for (const f of features) if (Object.hasOwn(f.actions, a)) return f.actions[a](v);
    switch (a) {
      case 'cameraMode':
        capture5.videoMode = v === '视频';
        return paintCap5();
      case 'lengthPick':
        db.clipLength = v;
        persist();
        return paintCap5();
      case 'surprise': {
        const room = tagged12(rk12);
        if (room.surprise && !room.ready)
          return sheet('一起揭晓', btn('我拍好了', 'readyFilm') + btn('继续拍', 'close', 'light'));
        if (room.surprise && !room.partnerReady)
          return sheet(
            '等搭子拍好',
            btn('模拟搭子确认', 'partnerReady') + btn('退出惊喜模式', 'stopSurprise', 'ghost'),
          );
        room.ready = false;
        room.partnerReady = false;
        const r = tagged12(rk12);
        r.surprise = !r.surprise;
        persist();
        return render(true);
      }
      case 'readyFilm':
        tagged12(rk12).ready = true;
        persist();
        render();
        return handle('surprise');
      case 'partnerReady':
        tagged12(rk12).partnerReady = true;
        announce('可以揭晓短片了', 'roomOpen12:' + rk12);
        render();
        return handle('surprise');
      case 'stopSurprise': {
        const room = tagged12(rk12);
        room.surprise = false;
        room.ready = false;
        room.partnerReady = false;
        persist();
        return render();
      }
      case 'savedFilm': {
        const k = page === 'mealReview16' ? reviewKey16 : rk12;
        const x = mealFilms12(k).find((film) => film.id === (v || tagged12(k)?.savedFilm));
        if (!x) return;
        sheet(
          '成片',
          `<video class="clipReview" controls playsinline src="${E(source12(x))}"></video><a class="btn light" download="玉食短片" href="${E(source12(x))}">保存成片</a>`,
        );
        return;
      }
      case 'filmExport12':
        refreshPass();
        if (db.exported && !db.isVip) return sheet('短片导出', art + btn('查看会员权益', 'vip'));
        return baseHandle(a, v);
      case 'v3Global': {
        const active = Object.keys(db.plans).filter(
          (k) => db.plans[k].cooking && !db.plans[k].done,
        );
        if (active.length === 1) {
          openRoomCapture12('step', active[0], 1);
          capture5.autoTarget = true;
          return paintCap5();
        }
        if (active.length > 1)
          return sheet(
            '拍哪一餐？',
            card(
              active
                .map((k) => row(dateLabel12(k), titleMeal(db.plans[k]), 'movie', 'pickActive:' + k))
                .join(''),
            ) + btn('稍后关联', 'unassigned', 'light'),
          );
        return baseHandle(a, v);
      }
      case 'unassigned':
        $('.overlay')?.remove();
        return openCam5();
      case 'pickActive':
        $('.overlay')?.remove();
        return openRoomCapture12('step', v, 1);
      case 'makeFilm12':
        if (tagged12(rk12)?.surprise) return toast('请先一起揭晓');
        return sheet(
          '短片布局',
          ['自动混合', '上下分屏', '左右分屏', '按时间顺序']
            .map((x, i) => btn(x, 'layout:' + i, i ? 'light' : ''))
            .join(''),
        );
      case 'layout': {
        const room = tagged12(rk12);
        if (!room) return;
        room.layout = +v;
        return baseHandle('makeFilm12');
      }
      case 'make':
        slot = v;
        if (db.prefs?.['做饭提醒'] && !edit().cooking) announce('开始做饭 · ' + v, 'go:plan');
        edit().cooking = true;
        persist();
        return baseHandle('startcook');
      case 'batch':
        return batch();
      case 'schedule':
        return schedule();
      case 'doBatch': {
        let first;
        document.querySelectorAll('.batchPick').forEach((el, i) => {
          const { d, s } = preview[i];
          if (el.value.startsWith('replace|')) {
            const p = db.plans[key(d, s)];
            p.ids = [el.value.slice(8)];
            p.extra = [];
            p.progress = 0;
            first ??= d;
          } else if (el.value && place([el.value], [], d, s)) first ??= d;
        });
        if (first == null) return toast('请选择菜品');
        day = first;
        persist();
        return root('plan');
      }
      case 'newMeal':
        return sheet(
          '选择餐次',
          card(
            slotList()
              .map((s) => row(s, db.plans[key(day, s)] ? '再创建一餐' : '', 'plan', 'another:' + s))
              .join(''),
          ) +
            line(
              act('custom', '＋ 自定义餐次', 'dtext'),
              '<i></i>',
              act('quickLog', '补记一餐', 'dtext'),
            ) +
            btn('今天吃什么', 'drawTodaysRecipe8', 'light'),
        );
      case 'chooseDish':
        return sheet(get(v).name, line(times()) + btn('加入餐单', 'addDish:' + v));
      case 'addDish': {
        const { d, s } = currentPick();
        if (!place([v], [], d, s)) return toast('换个餐次试试');
        day = d;
        slot = s;
        expandedMealKey = '';
        persist();
        root('plan');
        return toast('已加入' + s);
      }
      case 'addNames':
        return sheet(
          '批量加菜',
          '<textarea id="quickNames" placeholder="输入菜名，用顿号或换行分隔"></textarea>' +
            btn('保存到食谱', 'saveNames'),
        );
      case 'saveNames': {
        const ns = splitMealNames($('#quickNames').value);
        if (!ns.length) return toast('请输入菜名');
        ns.forEach((name) => {
          if (!saved().some((x) => x.name === name))
            db.recipes.push({
              id: next12(),
              saved: true,
              name,
              items: [],
              steps: [],
              cat: '拿手菜',
              k: 1,
              time: 0,
              source: '手动添加',
            });
        });
        persist();
        render(true);
        return menu();
      }
      case 'order':
        return order();
      case 'submitTicket': {
        const ids = Array.from(document.querySelectorAll('.request:checked'), (x) => x.value),
          extra = splitMealNames($('#wish').value);
        if (!ids.length && !extra.length) return toast('先选道菜或写个愿望');
        const { d, s } = currentPick(),
          k = $('#later').checked ? null : key(d, s);
        tickets().push({
          ids,
          extra,
          names: [...ids.map((x) => get(x).name), ...extra],
          by: $('#sign').value.trim() || '搭子',
          note: $('#remark').value.trim(),
          k,
        });
        announce(
          tickets().at(-1).by + ' 想吃 ' + tickets().at(-1).names.join('、'),
          'ticket:' + (tickets().length - 1),
          '待处理',
        );
        render(true);
        return sheet(
          '愿望已送达',
          art +
            btn('查看小票', 'ticket:' + (tickets().length - 1)) +
            btn('继续点菜', 'order', 'light'),
        );
      }
      case 'locate': {
        const [d, s] = splitKey(tickets()[+v].k);
        day = +d;
        slot = s;
        return root('plan');
      }
      case 'likeMeal':
      case 'commentMeal': {
        const rec = db.records.find((x) => x.id === recordId);
        if (!rec) return;
        if (a === 'commentMeal')
          return sheet(
            '留言',
            field('comment', '想说点什么？', rec.comment) + btn('保存', 'postMeal'),
          );
        rec.liked = !rec.liked;
        persist();
        return render(true);
      }
      case 'consume': {
        const item = db.pantry.splice(+v, 1)[0];
        db.lastConsumed = item;
        persist();
        render(true);
        return sheet('已消耗', btn('撤销', 'undoConsume', 'light'));
      }
      case 'undoConsume':
        if (db.lastConsumed) db.pantry.push(db.lastConsumed);
        delete db.lastConsumed;
        persist();
        return render(true);
    }
    return baseHandle(a, v);
  };
  if (location.hash === '#library' && !db.loggedOut) openShelf13();
  else render();
  if (!migrated) toast('旧记录还未合并，请保留本机数据');
  window.addEventListener('storage', (e) => {
    if (e.key !== 'yushiDailyV1' || !e.newValue) return;
    const data = JSON.parse(e.newValue);
    db.tickets = data.tickets || [];
    if (page === 'plan' && !$('.overlay')) render(true);
  });
})();
