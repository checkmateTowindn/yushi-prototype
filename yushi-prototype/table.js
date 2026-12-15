// 日历展示约好的餐次，只有落笔写下菜品时才产生真实记录。
function defaultTable(k) {
  const [d, s] = splitKey(k);
  if (+d < dayOf() || store12().shared[k] !== undefined || tagged12(k)?.members?.length) return [];
  return frequentDiners(+d, s);
}

function tableChoice(k) {
  const people = defaultTable(k);
  if (!people.length) return '';
  return (
    '<div class="tableChoice">' +
    people
      .map(
        (n) =>
          `<label><input class="ck" type="checkbox" name="tableGuest" value="${E(n)}" ${people.length === 1 ? 'checked' : ''}>和${E(dinerDisplayName(n))}一起准备</label>`,
      )
      .join('') +
    '</div>'
  );
}

function readTableChoice(k) {
  const guests = defaultTable(k);
  return [...document.querySelectorAll('[name=tableGuest]:checked')]
    .map((el) => el.value)
    .filter((n) => guests.includes(n));
}

function planForTable(k, selection) {
  // 多位搭子分别确认过双人约定，仍需本次明确选择，避免把两个人直接拉入一餐。
  const options = defaultTable(k);
  const guests = selection ?? (options.length === 1 ? options : []);
  return { ...p0(), tableGuests: guests, people: ['我', ...guests], serves: guests.length + 1 };
}

function joinDefaultTable(k, p) {
  if (!p.tableGuests) return;
  const allowed = defaultTable(k);
  const guests = p.tableGuests.filter((n) => allowed.includes(n) && p.people.includes(n));
  const pending = p.tableGuests;
  delete p.tableGuests;
  if (db.plans[k] || store12().shared[k] !== undefined || !allowed.length) return;
  const rooms = store12().rooms,
    oldMembers = rooms[k]?.members,
    oldRoles = db.permissions?.[k];
  store12().shared[k] = guests;
  if (guests.length) {
    (db.permissions ??= {})[k] = Object.fromEntries(guests.map((n) => [n, '共同管理']));
    newRoom12(k).members = guests.slice();
  }
  return () => {
    p.tableGuests = pending;
    delete store12().shared[k];
    if (oldMembers) rooms[k].members = oldMembers;
    else delete rooms[k];
    if (db.permissions) {
      if (oldRoles) db.permissions[k] = oldRoles;
      else delete db.permissions[k];
    }
  };
}

function tableNameField(p) {
  return `<label class="mealTitleField"><span>餐单名</span><input id="tableTitle" value="${E(p.mealName || '')}" maxlength="24" placeholder="给这餐取个名字（选填）"></label>`;
}

function tableCaption(k, p, names) {
  if (!p.mealName && !names) return '';
  return `<div class="tableCaption">${p.mealName ? '<strong>' + E(p.mealName) + '</strong>' : ''}${names ? '<span>' + svg('me') + E(names) + '</span>' : ''}</div>`;
}
function fridgeHeader(mode) {
  const shopping = mode === 'buy',
    kind = shopping ? 'shopping' : 'fridge';
  const names = db.members
    .filter((m) => buddyAccount(m) && m.grants?.[kind])
    .map((m) => dinerDisplayName(m.name));
  return `<button class="fridgeName${db.fridgeName ? ' customName' : ''}" aria-label="修改冰箱名称" data-do="fridgeName"><strong>${E(db.fridgeName || '冰箱')}</strong>${icon8.manual}</button><i></i>
  <button class="quickBuddies" data-do="buddyAccess:${kind}" aria-label="${shopping ? '一起买菜' : '共用冰箱'}">${svg('me')}<span>${E(names.length ? names.join('、') : shopping ? '一起买菜' : '共用冰箱')}</span></button>`;
}

function tableFlow({ act, field }) {
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'tableTitle') return;
    const target = page === 'mealEdit16' ? draft16?.plan : mealCreation;
    if (target) target.mealName = e.target.value.trim();
  });
  // 仅以模拟邀请演示被邀请人选择归属；从未确认的邀请不能读取对方资料。
  let invitation;
  function invitationSheet() {
    const buddies = db.members.filter(buddyAccount);
    sheet(
      '加入餐单',
      label('单餐邀请码', field('joinTableCode', '输入邀请码')) +
        btn('查看邀请', 'readTableCode') +
        (buddies.length
          ? section('本机示例邀请') +
            card(
              buddies
                .map((m) =>
                  row(
                    dinerDisplayName(m.name) + ' 约你一起吃饭',
                    dayText(day) + ' · 晚餐',
                    'plan',
                    'tryTableInvite:' + db.members.indexOf(m),
                  ),
                )
                .join(''),
            )
          : btn('绑定搭子', 'go:prefs', 'light')),
    );
  }
  function receive(index) {
    const buddy = db.members[index];
    if (!buddyAccount(buddy)) return;
    const guest = buddy.name;
    const d = day,
      s = '晚餐';
    const candidates = Object.keys(db.plans).filter((k) => {
      const [date, slotName] = splitKey(k),
        p = db.plans[k];
      return +date === d && slotName?.split(' · ')[0] === s && !p.cancelled && !p.done;
    });
    const joined = candidates.find((k) => store12().shared[k]?.includes(guest));
    if (joined) return showSlot4(splitKey(joined)[1], d);
    const dish = '番茄炒蛋';
    invitation = { d, s, guest, dish, candidates };
    const target = candidates.length
      ? card(
          candidates
            .map((k, i) =>
              row(
                '加入我的' + splitKey(k)[1],
                db.plans[k].mealName || titleMeal(db.plans[k]),
                'plan',
                'mergeTable:' + i,
              ),
            )
            .join(''),
        )
      : '';
    sheet(
      dinerDisplayName(guest) + ' 约你一起吃晚餐',
      note(E(dayText(d) + ' · ' + dish)) +
        target +
        btn('加入对方的晚餐', 'acceptTable:new', candidates.length ? 'light' : '') +
        btn('这次就不了', 'skipTable', 'ghost'),
    );
  }
  function merge(index) {
    const k = invitation?.candidates[index],
      p = db.plans[k];
    if (!p) return;
    const whom = dinerDisplayName(invitation.guest);
    sheet(
      '一起准备这顿饭？',
      card(
        row(p.mealName || '我的晚餐', titleMeal(p), 'plan') +
          row(whom + ' 带来的菜', invitation.dish, 'book'),
      ) +
        note(
          E(
            p.mealSurprise
              ? '保留惊喜，开饭再揭晓。'
              : '确认后，' + whom + ' 可以和你一起改菜和完成这餐。',
          ),
        ) +
        btn('确认并入我的餐单', 'acceptTable:' + index) +
        btn('先不合并', 'close', 'ghost'),
    );
  }
  function accept(token) {
    if (!invitation) return;
    const { d, s, guest, dish, candidates } = invitation;
    if (!db.members.some((m) => m.name === guest && buddyAccount(m))) return toast('搭子已解绑');
    const k = token === 'new' ? key(d, freeSlot(d, s)) : candidates[+token];
    if (!k) return;
    const existing = db.plans[k];
    if (existing?.done || existing?.cancelled) return toast('这餐已经结束');
    const p = existing || p0();
    const prev = structuredClone(db);
    // 只接收对方本次选择的菜，不传递私人备注、私藏做法、其他权限或媒体。
    if (!p.extra.includes(dish) && !p.ids.some((id) => get(id)?.name === dish)) p.extra.push(dish);
    p.people = [...new Set([...p.people, '我', guest])];
    p.serves = Math.max(p.serves, p.people.length);
    db.plans[k] = p;
    const members = [...new Set([...(store12().shared[k] || []), guest])];
    store12().shared[k] = members;
    newRoom12(k).members = [...new Set([...newRoom12(k).members, guest])];
    ((db.permissions ??= {})[k] ??= {})[guest] = '共同管理';
    if (!persist()) {
      db = prev;
      return toast('尚未保存，请稍后再试');
    }
    invitation = null;
    showSlot4(splitKey(k)[1], d);
    toast(existing ? '已并入这顿饭' : '这顿饭一起准备');
  }
  return {
    render() {
      if (page === 'recipes') {
        $('.libraryTabs8')?.insertAdjacentHTML(
          'beforeend',
          act('buddyAccess:recipes', recipeIcon('share') + '共享食谱', 'bookAccess'),
        );
      }
    },
    actions: {
      fridgeName() {
        sheet(
          '冰箱名称',
          field('fridgeLabel', '冰箱', db.fridgeName || '') + btn('保存', 'saveFridgeLabel'),
        );
        $('#fridgeLabel').maxLength = 12;
      },
      saveFridgeLabel() {
        const old = db.fridgeName;
        db.fridgeName = $('#fridgeLabel').value.trim().slice(0, 12);
        if (!persist()) {
          db.fridgeName = old;
          return toast('名称还未保存');
        }
        render(true);
      },
      joinTable: invitationSheet,
      tryTableInvite: receive,
      readTableCode() {
        const code = $('#joinTableCode').value.trim().toUpperCase();
        if (!code) return toast('先填单餐邀请码');
        const k = Object.keys(store12().inviteCodes || {}).find(
          (k) => store12().inviteCodes[k] === code,
        );
        if (!k || !db.plans[k] || db.plans[k].cancelled)
          return toast('未找到本机邀请，请核对邀请码');
        showSlot4(splitKey(k)[1], +splitKey(k)[0]);
        toast('已在你的餐单中');
      },
      mergeTable: merge,
      acceptTable: accept,
      skipTable() {
        invitation = null;
        $('.overlay')?.remove();
        toast('这次就不了');
      },
    },
  };
}
