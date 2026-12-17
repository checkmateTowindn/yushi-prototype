// 餐单控制
const renderPre15 = render,
  handlePre15 = handle;
const down15 = camIcon5('M6 9l6 6 6-6');
function renderMealControls15() {
  const v = $('.view'),
    p = meal();
  if (!v || p.done) return;
  const names = p.people.length ? p.people.map(dinerDisplayName).join('、') : '选用餐人';
  const selected = v.querySelector('.tagline');
  if (selected)
    selected.outerHTML =
      '<div class="mealSelectors15" aria-label="这餐的用餐设置"><button data-do="portions15" aria-label="修改份数，当前 ' +
      p.serves +
      ' 人份" aria-haspopup="dialog">' +
      plateIcon6 +
      '<span>' +
      p.serves +
      ' 人份</span>' +
      down15 +
      '</button>' +
      '<button data-do="people15" aria-label="选择用餐人，当前 ' +
      E(names) +
      '" aria-haspopup="dialog">' +
      svg('me') +
      '<span>' +
      E(names) +
      '</span>' +
      down15 +
      '</button></div>';
  v.querySelector('[data-do="diners"]')?.remove();
  const smart = v.querySelector('[data-do="mealAi8"]');
  if (smart) smart.textContent = '智能排餐';
  $('.bar')?.classList.add('mealBar15');
}
render = function (keep = false) {
  renderPre15(keep);
  if (page === 'meal') renderMealControls15();
};
let editMealKey15 = null;
function backToControl15(a) {
  persist();
  render(true);
  $('.mealSelectors15 [data-do="' + a + '"]')?.focus({ preventScroll: true });
}
handle = function (a, v) {
  const p = meal();
  switch (a) {
    case 'portions15':
      if (page !== 'meal' || p.done) return;
      editMealKey15 = key();
      return sheet(
        '做几人份？',
        label(
          '份数',
          '<input id="n15" inputmode="numeric" type="number" min="1" max="20" step="1" value="' +
            p.serves +
            '">',
        ) + btn('确认份数', 'savePortions15'),
      );
    case 'savePortions15': {
      if (page !== 'meal' || p.done || key() !== editMealKey15) return;
      const n = Number($('#n15')?.value);
      if (!Number.isInteger(n) || n < 1 || n > 20) return toast('请输入 1–20 人份');
      edit().serves = n;
      return backToControl15('portions15');
    }
    case 'people15':
      if (page !== 'meal' || p.done) return;
      editMealKey15 = key();
      return sheet(
        '谁吃这顿？',
        card(
          db.members
            .map(
              (m, i) =>
                '<label class="listrow"><input type="checkbox" class="ck diner15" value="' +
                i +
                '" ' +
                (p.people.includes(m.name) ? 'checked' : '') +
                '>' +
                dinerLabel(m.name, buddyPreference(m)) +
                '</label>',
            )
            .join(''),
        ) +
          '<p class="quiet12">只用于口味推荐，不会邀请对方看餐卡。</p>' +
          btn('确认用餐人', 'savePeople15'),
      );
    case 'savePeople15': {
      if (page !== 'meal' || p.done || key() !== editMealKey15) return;
      const names = [...document.querySelectorAll('.diner15:checked')]
        .map((x) => db.members[+x.value]?.name)
        .filter(Boolean);
      edit().people = names.length ? [...new Set(names)] : ['我'];
      return backToControl15('people15');
    }
    default:
      return handlePre15(a, v);
  }
};
render();

// 餐单卡片、编辑与回看

const preRender16 = render,
  preHandle16 = handle,
  preFinish16 = finishRecord;
const preAiContent16 = mealAiContent8;
const pen16 = camIcon5('M12 20H5v-7L16 2l6 6-11 11M13 5l6 6');
let draft16 = null,
  reviewKey16 = '',
  expandedMealKey = '';
Object.assign(names, {
  mealEdit16: '编辑餐单',
  mealPick16: '从食谱选菜',
  mealReview16: '餐单资源库',
});
function mealTitle16(s, headingTitle) {
  return (
    '<div class="mealHead16"><time>' +
    E(s) +
    '</time></div><h1 class="title">' +
    E(headingTitle) +
    '</h1>'
  );
}
function textAct16(t, a, i = '') {
  return '<button class="mealText16" data-do="' + a + '">' + (i ? svg(i) : '') + E(t) + '</button>';
}
function mealBar16(t, a) {
  const f = $('.bar');
  if (f) f.remove();
  if (t)
    $('.view').insertAdjacentHTML(
      'afterend',
      '<footer class="bar mealBar16">' + btn(t, a) + '</footer>',
    );
}
function listFood16(p, editable) {
  const rows = [
    ...p.ids.map((x) => ({
      id: x,
      name: (get(x) || draft16?.recipes.find((y) => y.id === x))?.name || '食谱',
      image: recipePhoto5((get(x) || draft16?.recipes.find((y) => y.id === x))?.exampleBase || x),
    })),
    ...p.extra.map((name, i) => ({ i, name })),
  ];
  if (!rows.length) return '<p class="mealMuted16">还没有菜</p>';
  return rows
    .map((x) => {
      const left =
        '<span class="mealThumb16">' +
        (x.image ? '<img alt="" src="' + E(x.image) + '">' : svg('pan')) +
        '</span><span class="grow"><strong>' +
        E(x.name) +
        '</strong>' +
        (x.id ? '' : '<small>手动添加</small>') +
        '</span>';
      if (editable)
        return (
          '<div class="mealDish16">' +
          left +
          '<button class="mealText16" aria-label="移除' +
          E(x.name) +
          '" data-do="' +
          (x.id ? 'removeRecipe16:' + encodeURIComponent(x.id) : 'removeExtra16:' + x.i) +
          '">移除</button></div>'
        );
      return x.id
        ? '<button class="mealDish16" data-do="detail:' +
            x.id +
            '">' +
            left +
            svg('next') +
            '</button>'
        : '<div class="mealDish16">' + left + '</div>';
    })
    .join('');
}
function beginMealEdit16(creating = false, p = meal()) {
  if (p.done) return;
  const people = p.people.length ? p.people.slice() : ['我'];
  draft16 = {
    k: key(),
    creating,
    plan: { ...p, ids: p.ids.slice(), extra: p.extra.slice(), people },
    extraServes: Math.max(0, p.serves - people.length),
    recipes: [],
  };
  return set('mealEdit16');
}
function mealMediaCount(k) {
  return photos12(k).length + onRoomLinks12(tagged12(k), k).length + mealFilms12(k).length;
}
function reviewFacts16(k) {
  const ph = photos12(k).length,
    vid = onRoomLinks12(tagged12(k), k).length,
    films = mealFilms12(k).length;
  return [ph && ph + ' 张照片', vid && vid + ' 段视频', films && films + ' 部成片']
    .filter(Boolean)
    .join(' · ');
}
function mealCardBody(p, mealKey) {
  const missing = p.done
    ? 0
    : scopeRows3('当餐', mealKey).filter((x) => x.gap && !x.checked).length;
  const people = p.people.length ? p.people.map(dinerDisplayName).join('、') : '我';
  return `<div class="mealMeta16">${svg('me')}<span>${E(people)} · ${E(p.serves)} 人份</span></div>
    <div>${listFood16(p, false)}</div>
    ${p.requirements ? `<p class="mealMuted16"><strong>搭配要求</strong> ${E(p.requirements)}</p>` : ''}
    ${p.note ? `<p class="mealMuted16"><strong>备注</strong> ${E(p.note)}</p>` : ''}
    ${missing ? `<div class="miniShop4"><span>还缺 ${missing} 样食材</span>${textAct16('去待购', 'mealCardShopping:' + mealKey)}</div>` : ''}
    ${
      p.done
        ? typeof p.done === 'string'
          ? textAct16('再排一次', 'replan:' + p.done)
          : ''
        : btn(p.ids.length ? '开始做饭' : '标记完成', 'mealCardCook:' + mealKey)
    }`;
}
function showEditor16() {
  const p = draft16?.plan;
  if (!p) return;
  $('.view').innerHTML =
    '<article class="meal16">' +
    mealTitle16(dateLabel12(draft16.k), draft16.creating ? '手动创建' : '编辑餐单') +
    tableNameField(p) +
    '<section class="mealBand16" style="margin-top:16px"><h2>谁吃</h2>' +
    db.members
      .map(
        (m, i) =>
          '<label class="listrow mealCheck16"><input class="ck" type="checkbox" data-meal-diner16="' +
          i +
          '" ' +
          (p.people.includes(m.name) ? 'checked' : '') +
          '>' +
          dinerLabel(m.name) +
          '</label>',
      )
      .join('') +
    '<details' +
    (draft16.extraServes ? ' open' : '') +
    '><summary class="mealText16 mealExtraToggle">另做几份' +
    svg('next') +
    '</summary><label class="mealExtra16"><span class="mealMuted16">比如留一份明天吃</span><input id="mealExtra16" type="number" min="0" max="20" step="1" inputmode="numeric" value="' +
    draft16.extraServes +
    '"></label></details></section>' +
    '<section class="mealBand16"><div class="mealBandHead16"><h2>这餐的菜</h2>' +
    (draft16.creating ? '' : textAct16('智能补菜', 'mealAi16', 'mix')) +
    '</div>' +
    listFood16(p, true) +
    '<div class="reviewActions16">' +
    textAct16('选择已有菜谱', 'go:mealPick16', 'book') +
    textAct16('手动输入', 'extra16', 'plus') +
    '</div></section></article>';
  mealBar16(draft16.creating ? '创建餐单' : '保存餐单', 'saveMeal16');
}
function showPick16() {
  const p = draft16?.plan;
  if (!p) return;
  const items = rankRecipesByStock(
    db.recipes.filter((x) => x.saved),
    p.serves,
  );
  $('.view').innerHTML =
    '<article class="meal16">' +
    mealTitle16(dateLabel12(draft16.k), '从食谱选菜') +
    '<section class="mealBand16" style="margin-top:16px">' +
    (items.length
      ? items
          .map(
            (x) =>
              '<label class="listrow mealCheck16"><input class="ck" type="checkbox" data-meal-recipe16="' +
              E(x.id) +
              '" ' +
              (p.ids.includes(x.id) ? 'checked' : '') +
              '><span class="grow"><strong>' +
              E(x.name) +
              '</strong></span></label>',
          )
          .join('')
      : '<p class="mealMuted16">还没有已保存的食谱，可以返回手动输入菜名。</p>') +
    '</section></article>';
  mealBar16('完成选菜', 'back');
}
function showReview16() {
  const k = reviewKey16,
    photos = photos12(k),
    r = tagged12(k),
    n = onRoomLinks12(r, k).length,
    films = mealFilms12(k);
  const sharedWith = store12().shared[k] || [];
  if (db.plans[k])
    $('.top > :last-child').outerHTML =
      `<button type="button" class="icon" data-do="shareMeal:${k}" aria-label="邀请共享餐单" aria-haspopup="dialog">${recipeIcon('user-plus')}</button>`;
  const pics = photos
    .map(
      (p) =>
        '<button class="foodPhoto12" data-do="reviewPhoto16:' +
        p.id +
        '" aria-label="查看照片"><img src="' +
        E(source12(p)) +
        '" alt="这顿饭的照片"></button>',
    )
    .join('');
  $('.view').innerHTML =
    '<article class="meal16">' +
    mealTitle16(dateLabel12(k), '餐单资源库') +
    '<section class="mealBand16" style="margin-top:16px"><div class="mealBandHead16"><h2>照片</h2>' +
    textAct16('补照片', 'addPhoto16', 'plus') +
    '</div>' +
    (pics
      ? '<div class="foodPhotos12">' + pics + '</div>'
      : '<div class="reviewEmpty16">' + icon8.photo + '还没有照片</div>') +
    (sharedWith.length
      ? textAct16('模拟 ' + dinerDisplayName(sharedWith[0]) + ' 补照片', 'simulatePhoto12:' + k)
      : '') +
    '</section>' +
    '<section class="mealBand16"><div class="mealBandHead16"><h2>做饭过程</h2>' +
    textAct16('补视频', 'addVideo16', 'plus') +
    '</div>' +
    ('<button class="reviewLink16" data-do="roomOpen12:' +
      k +
      '"><span class="reviewTile16">' +
      svg('movie') +
      '</span><span class="grow"><strong>' +
      (n ? '查看和合并视频' : '打开视频资源') +
      '</strong><small>' +
      (n ? n + ' 段视频 · ' + (r.members.length ? '多人拍摄' : '单人拍摄') : '') +
      '</small></span>' +
      svg('next') +
      '</button>') +
    '</section>' +
    (films.length
      ? '<section class="mealBand16"><div class="mealBandHead16"><h2>成片</h2></div>' +
        films
          .map((film, i) =>
            row(
              '回看成片' + (films.length > 1 ? ' ' + (films.length - i) : ''),
              time14(film),
              'movie',
              'savedFilm:' + film.id,
            ),
          )
          .join('') +
        '</section>'
      : '') +
    '</article>';
  mealBar16();
}
function syncDraft16() {
  if (!draft16) return;
  const n = $('#mealExtra16');
  if (n)
    draft16.extraServes = Math.max(
      0,
      Math.min(20 - draft16.plan.people.length, Math.floor(Number(n.value) || 0)),
    );
  draft16.plan.serves = Math.max(1, draft16.plan.people.length + draft16.extraServes);
}
function showSlot4(s, d = day) {
  day = d;
  slot = s;
  expandedMealKey = key();
  if (page === 'plan') render(true);
  else set('plan');
  document.getElementById('meal-card-' + expandedMealKey)?.scrollIntoView({ block: 'nearest' });
}
mealAiContent8 = function () {
  if (draft16?.k === mealPreview8?.k && draft16)
    mealPreview8.draftName16 = draftTitle16(draft16.plan);
  preAiContent16();
};
function draftTitle16(p) {
  return p.ids
    .map((x) => get(x)?.name || draft16?.recipes.find((y) => y.id === x)?.name)
    .filter(Boolean)
    .concat(p.extra)
    .join('、');
}
render = function (keep = false) {
  if (draft16 && !['mealEdit16', 'mealPick16', 'mealAI8'].includes(page)) draft16 = null;
  preRender16(keep);
  if (page === 'mealEdit16') showEditor16();
  if (page === 'mealPick16') showPick16();
  if (page === 'mealReview16') showReview16();
  if (page === 'cook') {
    const action = $('.bar [data-do="v3FromMeal"]');
    if (action) {
      action.innerHTML = vid5 + ' 拍一段';
      action.dataset.do = 'stepVideo';
    }
  }
  if (page === 'finish') {
    $('.view').innerHTML =
      '<article class="meal16">' + mealTitle16(dateLabel12(key()), '这餐做好了？') + '</article>';
    mealBar16('确认完成', 'finish16');
  }
};
handle = function (a, v) {
  switch (a) {
    case 'addPhoto16':
      if (page === 'mealReview16') return openRoomCapture12('photo', reviewKey16, 2);
      return;
    case 'addVideo16':
      if (page === 'mealReview16') return openRoomCapture12('room', reviewKey16, 2);
      return;
    case 'reviewPhoto16': {
      const k = page === 'mealReview16' ? reviewKey16 : page === 'record' && dest12();
      const x = k && photos12(k).find((y) => y.id === v);
      if (x) return previewAsset12(x);
      return;
    }
    case 'go':
      if (v === 'meal') return showSlot4(slot, day);
      if (page === 'mealEdit16' && v === 'mealPick16') {
        syncDraft16();
        return set(v);
      }
      break;
    case 'extra16':
      if (page === 'mealEdit16' && draft16) {
        syncDraft16();
        return sheet(
          '手动输入菜名',
          label(
            '菜名（每行一道）',
            '<textarea id="mealName16" rows="3" placeholder="例如米饭、番茄炒蛋"></textarea>',
          ) + btn('添加', 'saveExtra16'),
        );
      }
      return;
    case 'saveExtra16': {
      const n = $('#mealName16')?.value.trim();
      if (page !== 'mealEdit16' || !draft16 || !n) return $('#mealName16')?.focus();
      draft16.plan.extra = [...new Set([...draft16.plan.extra, ...splitMealNames(n)])];
      return render(true);
    }
    case 'removeExtra16':
    case 'removeRecipe16':
      if (page === 'mealEdit16' && draft16) {
        syncDraft16();
        if (a === 'removeExtra16') draft16.plan.extra.splice(+v, 1);
        else draft16.plan.ids = draft16.plan.ids.filter((x) => x !== decodeURIComponent(v));
        return render(true);
      }
      return;
    case 'mealAi16':
      if (page === 'mealEdit16' && draft16) {
        syncDraft16();
        $('.overlay')?.remove();
        return mealAiMake8(draft16.plan, draft16.recipes);
      }
      return;
    case 'mealAiApply8':
      if (draft16 && page === 'mealAI8') {
        const m = mealPreview8;
        if (!m || m.k !== draft16.k) return;
        const p = draft16.plan;
        for (const x of m.dishes)
          if (
            !p.ids.some((k) => (get(k) || draft16.recipes.find((y) => y.id === k))?.name === x.name)
          ) {
            const r = { ...x, id: 'r-meal-' + Date.now() + '-' + p.ids.length };
            draft16.recipes.push(r);
            p.ids.push(r.id);
          }
        for (const n of m.extra) if (!p.extra.includes(n)) p.extra.push(n);
        return back();
      }
      break;
    case 'saveMeal16':
      if (page === 'mealEdit16' && draft16?.k === key()) {
        syncDraft16();
        if (!draft16.plan.people.length) return toast('至少选择一位用餐人');
        if (draft16.creating && !draft16.plan.ids.length && !draft16.plan.extra.length)
          return toast('至少选一道菜或输入一个菜名');
        const creating = draft16.creating;
        if (!commitMealPlan(key(), draft16.plan, draft16.recipes)) return;
        expandedMealKey = draft16.k;
        draft16 = null;
        back();
        return toast(creating ? '餐单已创建' : '餐单已保存');
      }
      return;
    case 'capOpenSaved':
      if (savedTarget5) {
        const [d, s] = splitKey(savedTarget5);
        showSlot4(s, +d);
        reviewKey16 = key();
        return set('mealReview16');
      }
      break;
  }
  return preHandle16(a, v);
};
document.addEventListener('change', (e) => {
  if (!draft16) return;
  const t = e.target;
  if (page === 'mealEdit16' && t.dataset.mealDiner16 !== undefined) {
    const n = db.members[+t.dataset.mealDiner16]?.name;
    if (!n) return;
    const p = draft16.plan;
    p.people = t.checked ? [...new Set([...p.people, n])] : p.people.filter((x) => x !== n);
    syncDraft16();
  }
  if (page === 'mealPick16' && t.dataset.mealRecipe16 !== undefined) {
    const r = t.dataset.mealRecipe16,
      p = draft16.plan;
    p.ids = t.checked ? [...new Set([...p.ids, r])] : p.ids.filter((x) => x !== r);
  }
});
render();

// 餐单列表

function seePlan17() {
  const view = $('.view');
  if (!view) return;
  const topTitle = $('.top strong');
  if (topTitle) topTitle.textContent = '餐单';
  const snackKey = key(day, '加餐');
  const showSnack =
    !!db.plans[snackKey] || mealSummary13(day, '加餐').content || expandedMealKey === snackKey;
  const daySlots = showSnack ? slots : slots.filter((s) => s !== '加餐');
  const rows = daySlots.map((s) => {
    const mealKey = key(day, s);
    const { p, title, img } = mealSummary13(day, s);
    const photoShare = store12().shared[mealKey] || [];
    const videoShare = tagged12(mealKey)?.members || [];
    const shareLine = (members, label) =>
      members.length
        ? `<span><b>${label}</b>${E(members.map(dinerDisplayName).join('、'))}</span>`
        : '';
    const sameMembers =
      photoShare.length === videoShare.length &&
      photoShare.every((member) => videoShare.includes(member));
    const sharing = sameMembers
      ? shareLine(photoShare, '已共享给')
      : shareLine(photoShare, '照片共享给') + shareLine(videoShare, '视频共享给');
    const facts = reviewFacts16(mealKey);
    const status = p.done ? pill('已做', true) : title ? pill('已创建') : '';
    const filled = Boolean(title || p.done);
    const expanded = filled && expandedMealKey === mealKey;
    const heading = `<span class="mealLead13">${img ? `<img src="${E(img)}" alt="">` : `<span aria-hidden="true">${E(s[0])}</span>`}</span>
      <span class="mealCopy13"><strong class="mealName13">${E(s)}</strong><span class="mealTitle13">${E(title || '尚未创建')}</span></span>
      ${status}`;

    return `<article id="meal-card-${mealKey}" class="planned17${filled ? ' hasMeal13' : ''}" aria-label="${E(s)}">
      ${filled ? `<button type="button" class="planned17Main mealCardOpen" data-do="toggleMealCard:${s}" aria-expanded="${expanded}" aria-controls="meal-card-body-${mealKey}" aria-label="${expanded ? '收起' : '展开'}${E(s)}餐单">${heading}<span class="mealCardChevron">${svg('next')}</span></button>` : `<div class="planned17Main">${heading}</div>`}
      ${sharing ? `<div class="planned17Meta">${sharing}</div>` : ''}
      <div class="planned17Actions">
        <button type="button" class="mealLibraryAction" data-do="mealLibrary:${mealKey}">${icon8.photo}<span>资源库${facts ? `<small>${E(facts)}</small>` : ''}</span></button>
        <button type="button" data-do="shareMeal:${mealKey}" aria-haspopup="dialog">${recipeIcon('share')}共享</button>
        ${
          p.done
            ? ''
            : filled
              ? `<button type="button" data-do="editFromList17:${s}" aria-label="编辑${E(s)}">${pen16}编辑</button>`
              : `<button type="button" class="mealCreateAction" data-do="createMeal:${mealKey}" aria-label="创建${E(s)}" aria-haspopup="dialog">${svg('plus')}创建</button>`
        }
      </div>
      ${filled ? `<div class="mealCardBody" id="meal-card-body-${mealKey}"${expanded ? '' : ' hidden'}>${expanded ? mealCardBody(p, mealKey) : ''}</div>` : ''}
    </article>`;
  });
  const days = weekMap(
    (
      date,
      index,
    ) => `<button type="button" data-do="day:${index}" aria-pressed="${day === index}" class="${day === index ? 'sel' : ''}">
    <span>周${dows[((index % 7) + 7) % 7]}</span><b>${date}</b>
  </button>`,
  );
  view.innerHTML = `
    <section class="planCalendar" aria-labelledby="planWeek">
      <h1 id="planWeek">12 月 7–13 日</h1>
      <div class="week week13" role="group" aria-label="选择日期">${days.join('')}</div>
    </section>
    <section class="planDay" aria-labelledby="planDayHeading">
      <header class="planDayHead">
        <h2 id="planDayHeading">周${dows[((day % 7) + 7) % 7]}的餐单</h2>
        <button type="button" class="planSnack" data-do="${showSnack ? 'slot:加餐' : 'createMeal:' + key(day, '加餐')}" aria-label="给所选日期添加加餐">${svg('plus')}加餐</button>
      </header>
      <div class="mealList13">${rows.join('')}</div>
    </section>`;
  $('.bar')?.remove();
}
renderMeals13 = seePlan17;
const prevHandle17 = handle;
handle = function (a, v) {
  if (a === 'resetok') expandedMealKey = '';
  if (a === 'toggleMealCard' && page === 'plan' && slots.includes(v)) {
    slot = v;
    expandedMealKey = expandedMealKey === key() ? '' : key();
    render(true);
    $(`[data-do="toggleMealCard:${v}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (
    (a === 'mealCardCook' || a === 'mealCardShopping') &&
    page === 'plan' &&
    v === expandedMealKey
  ) {
    const p = db.plans[v];
    if (!p || p.done || !titleMeal(p)) return;
    slot = splitKey(v)[1];
    return prevHandle17(a === 'mealCardCook' ? 'startcook' : 'shopping');
  }
  if (a === 'editFromList17') {
    if (page !== 'plan' || !slots.includes(v)) return;
    slot = v;
    return beginMealEdit16();
  }
  return prevHandle17(a, v);
};
render();
