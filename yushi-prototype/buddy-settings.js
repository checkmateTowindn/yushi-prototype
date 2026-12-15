// 日常餐次与单项授权互不影响。未确认的新约定不改变现有餐单。
function frequentDiners(day, slot) {
  const group = [0, 6].includes(calendarDate(day).getDay()) ? 'weekend' : 'weekday';
  return db.members
    .filter(
      (m) =>
        buddyAccount(m) &&
        m.name !== '我' &&
        m.together?.confirmed &&
        m.together[group]?.includes(slot),
    )
    .map((m) => m.name);
}

function buddyRhythmLabel(m) {
  if (m.together?.pending) return '等搭子确认';
  return m.together?.confirmed ? '经常一起吃' : '偶尔一起吃';
}

function buddyRhythmText(plan) {
  if (!plan) return '';
  return [
    plan.weekday.length ? '工作日' + plan.weekday.join('、') : '',
    plan.weekend.length ? '周末' + plan.weekend.join('、') : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

function buddyRhythmFields(plan = null) {
  const group = (key, title) => {
    const selected = plan?.[key] ?? ['晚餐'];
    const pills = ['早餐', '午餐', '晚餐']
      .map(
        (s) =>
          `<label><input type="checkbox" name="${key}" value="${s}" aria-label="${title}${s}" ${selected.includes(s) ? 'checked' : ''}><span>${s}</span></label>`,
      )
      .join('');
    return `<div class="buddyDays"><b>${title}</b>${pills}</div>`;
  };
  return `<fieldset class="buddyRhythm">
    <legend>以后怎么一起吃？</legend>
    <div class="buddyFrequency">
    <label><input type="radio" name="buddyFrequency" value="often" ${plan ? 'checked' : ''}><span>经常一起吃</span></label>
    <label><input type="radio" name="buddyFrequency" value="once" ${plan ? '' : 'checked'}><span>偶尔一起吃</span></label>
    </div>
    <div class="buddyTimetable">
    ${group('weekday', '工作日')}${group('weekend', '周末')}
    <small>对方同意后，选中的餐次一起管理。</small>
    </div>
  </fieldset>`;
}

function readBuddyRhythm() {
  if (!$('[name="buddyFrequency"][value="often"]:checked')) return null;
  const selected = (key) =>
    Array.from(document.querySelectorAll(`.buddyRhythm [name="${key}"]:checked`), (el) => el.value);
  const plan = { weekday: selected('weekday'), weekend: selected('weekend') };
  if (!plan.weekday.length && !plan.weekend.length) {
    toast('先选一顿想一起吃的饭');
    return;
  }
  return plan;
}

function buddyRequest(index) {
  const m = db.members[index];
  if (!buddyAccount(m) || !m.together?.pending) return;
  sheet(
    '等搭子确认',
    card(row(dinerDisplayName(m.name), buddyRhythmText(m.together.pending), 'plan')) +
      btn('模拟对方同意', 'confirmRhythm:' + index) +
      btn('模拟对方婉拒', 'declineRhythm:' + index, 'light') +
      btn('调整餐次', 'changeRhythm:' + index, 'ghost'),
  );
}

function buddySharesTaste(member) {
  return member.grants?.preference ?? !!db.members.find((m) => m.name === '我')?.sharePreference;
}

function buddyPreferenceAudience() {
  const people = db.members
    .map((m, i) =>
      buddyAccount(m)
        ? `<label class="listrow"><input type="checkbox" value="${i}" class="buddyAudience ck" ${buddySharesTaste(m) ? 'checked' : ''}><span class="grow">${E(dinerDisplayName(m.name))}</span></label>`
        : '',
    )
    .join('');
  return people ? section('谁能看我的口味') + card(people) : '';
}

const buddyGrantTitles = {
  fridge: '共用冰箱',
  shopping: '一起买菜',
  recipes: '我的食谱',
  menu: '我的菜单',
  preference: '我的口味',
};

function buddyGrantSummary(m, kind) {
  const level = m.grants?.[kind];
  switch (kind) {
    case 'preference':
      return buddySharesTaste(m) ? '已共享' : '仅自己';
    case 'menu':
      return level ? '可点菜' : '未开启';
    case 'recipes':
      return level?.folders?.length ? level.folders.length + ' 个食谱夹' : '未共享';
    default:
      return level === 'edit' ? '共同管理' : level === 'view' ? '仅查看' : '未开启';
  }
}

function buddyActionRow(title, summary, action) {
  return `<button type="button" class="listrow buddyAccessRow" data-do="${action}"><strong class="grow">${E(title)}</strong><span>${E(summary)}</span>${svg('next')}</button>`;
}

function buddySettings(index) {
  const m = db.members[index],
    account = buddyAccount(m);
  if (!account) return;
  const plan = m.together;
  const nickname = m.alias && m.alias !== account.nickname ? '原昵称 ' + account.nickname : '';
  const info = [nickname, buddyPreference(m)].filter(Boolean).join(' · ');
  const schedule = plan?.pending
    ? '查看邀请'
    : plan?.confirmed
      ? buddyRhythmText(plan)
      : '按需邀请';
  sheet(
    dinerDisplayName(m.name),
    card(row('称呼和偏好', info, 'me', 'member:' + index)) +
      section('我们一起') +
      card(
        buddyActionRow(
          buddyRhythmLabel(m),
          schedule,
          (plan?.pending ? 'buddyRequest:' : 'changeRhythm:') + index,
        ) +
          Object.keys(buddyGrantTitles)
            .map((kind) =>
              buddyActionRow(
                buddyGrantTitles[kind],
                buddyGrantSummary(m, kind),
                'buddyGrant:' + index + '|' + kind,
              ),
            )
            .join('') +
          buddyActionRow('共同回忆', '', 'buddyMoments:' + index),
      ) +
      btn('解除绑定', 'unlink:' + index, 'ghost'),
  );
}

function buddyAccess(kind) {
  if (!Object.hasOwn(buddyGrantTitles, kind)) return;
  const list = db.members
    .map((m, i) =>
      buddyAccount(m)
        ? buddyActionRow(
            dinerDisplayName(m.name),
            buddyGrantSummary(m, kind),
            'buddyGrant:' + i + '|' + kind + '|list',
          )
        : '',
    )
    .join('');
  sheet(
    buddyGrantTitles[kind],
    (list ? card(list) : note('先绑定一位吃饭搭子')) +
      btn('管理搭子', 'go:prefs', list ? 'light' : '') +
      btn('邀请搭子', 'ownBuddyInvite', 'ghost'),
  );
}

function buddyGrantFields(m, kind) {
  const grant = m.grants?.[kind];
  const choice = (name, text, checked) =>
    `<label class="listrow"><input type="checkbox" id="${name}" class="ck"${checked ? ' checked' : ''}><span class="grow">${text}</span></label>`;
  if (kind === 'recipes') {
    const folders = [...new Set(db.recipes.filter((r) => r.saved).flatMap(foldersOf))];
    const checklist = folders
      .map(
        (f) =>
          `<label class="listrow"><input type="checkbox" class="ck buddyFolder" value="${E(f)}" ${grant?.folders?.includes(f) ? 'checked' : ''}><span class="grow">${E(f)}</span></label>`,
      )
      .join('');
    return `<div class="buddyRecipeAccess">${section('可以查看做法的食谱夹')}${checklist ? card(checklist) : note('还没有可共享的食谱夹')}
      <div class="buddyExtras">${section('这些食谱夹还允许')}${card(choice('buddyCopies', '收藏独立副本', grant?.copy) + choice('buddyContribute', '共同添加食谱', grant?.add))}</div></div>`;
  }
  if (kind === 'preference')
    return card(choice('buddyAllow', '共享我的口味与忌口', buddySharesTaste(m)));
  if (kind === 'menu') return card(choice('buddyAllow', '可以点菜、许愿', grant));
  const modes = [
    ['', '不共享'],
    ['view', '仅查看'],
    ['edit', '共同管理'],
  ];
  return card(
    modes
      .map(
        ([id, text]) =>
          `<label class="listrow"><input type="radio" class="ck" name="buddyLevel" value="${id}" ${(grant || '') === id ? 'checked' : ''}><span>${text}</span></label>`,
      )
      .join(''),
  );
}

function shoppingManagers() {
  return db.members
    .filter((m) => buddyAccount(m) && m.grants?.shopping === 'edit')
    .map((m) => m.name);
}
function buddyFlow() {
  function storePlan(index, plan) {
    const m = db.members[index];
    if (!buddyAccount(m) || !writeBuddy(index, { ...m, together: plan })) return;
    if (plan?.pending) buddyRequest(index);
    else buddySettings(index);
  }

  function resolveRequest(index, accept) {
    const plan = db.members[index]?.together;
    if (!plan?.pending) return;
    const { pending, ...old } = plan;
    storePlan(index, accept ? { ...pending, confirmed: true } : old.confirmed ? old : null);
  }

  return {
    actions: {
      buddySettings,
      buddyAccess,
      buddyRequest,
      changeRhythm(index) {
        const m = db.members[index];
        if (!buddyAccount(m)) return;
        sheet(
          dinerDisplayName(m.name),
          buddyRhythmFields(m.together?.pending || m.together) +
            btn('确定', 'saveRhythm:' + index) +
            btn('返回搭子详情', 'buddySettings:' + index, 'light'),
        );
      },
      saveRhythm(index) {
        const next = readBuddyRhythm(),
          current = db.members[index]?.together;
        if (next === undefined) return;
        if (!next) return storePlan(index, null);
        if (current?.confirmed && buddyRhythmText(next) === buddyRhythmText(current))
          return storePlan(index, { ...next, confirmed: true });
        storePlan(index, { confirmed: false, ...current, pending: next });
      },
      confirmRhythm(index) {
        resolveRequest(index, true);
      },
      declineRhythm(index) {
        resolveRequest(index, false);
      },
      buddyGrant(value) {
        const [index, kind, from] = value.split('|');
        const m = db.members[index];
        if (!buddyAccount(m) || !Object.hasOwn(buddyGrantTitles, kind)) return;
        const back = from === 'list' ? 'buddyAccess:' + kind : 'buddySettings:' + index;
        sheet(
          buddyGrantTitles[kind] + ' · ' + dinerDisplayName(m.name),
          buddyGrantFields(m, kind) +
            btn('保存', 'saveBuddyGrant:' + value) +
            btn('返回', back, 'light'),
        );
      },
      saveBuddyGrant(value) {
        const [index, kind, from] = value.split('|');
        const m = db.members[index];
        if (!buddyAccount(m) || !Object.hasOwn(buddyGrantTitles, kind)) return;
        let grant;
        if (kind === 'recipes') {
          const folders = Array.from(
            document.querySelectorAll('.buddyFolder:checked'),
            (x) => x.value,
          );
          grant = {
            folders,
            copy: !!folders.length && $('#buddyCopies').checked,
            add: !!folders.length && $('#buddyContribute').checked,
          };
        } else if (kind === 'menu' || kind === 'preference') grant = $('#buddyAllow').checked;
        else grant = $('[name="buddyLevel"]:checked').value;
        const before = db.manual;
        if (kind === 'shopping' && grant !== 'edit')
          db.manual = db.manual.map((item) =>
            item.owner === m.name ? { ...item, owner: undefined } : item,
          );
        if (!writeBuddy(index, { ...m, grants: { ...m.grants, [kind]: grant } })) {
          db.manual = before;
          return;
        }
        if (from === 'list') buddyAccess(kind);
        else buddySettings(index);
      },
    },
  };
}
