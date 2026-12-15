const buddyInvites = new Map([
  ['YUSHI26', { id: 'aning', nickname: '阿宁', sharedPreference: '少辣、不吃花生' }],
  ['YUSHI88', { id: 'xiaozhou', nickname: '小周', sharedPreference: null }],
]);
const buddyAccounts = new Map([...buddyInvites.values()].map((account) => [account.id, account]));

function buddyAccount(member) {
  return buddyAccounts.get(member?.accountId);
}

function buddyPreference(member) {
  if (member?.prefSource === 'account') {
    return buddyAccount(member)?.sharedPreference ?? member.pref ?? '';
  }
  return member?.pref || '';
}

function buddyIdentityDetail(member) {
  const account = buddyAccount(member);
  return [
    account ? buddyRhythmLabel(member) : '手动添加',
    account?.sharedPreference === null ? '对方已隐藏偏好' : '',
    buddyPreference(member),
  ]
    .filter(Boolean)
    .join(' · ');
}

function buddyListRow(member, index) {
  const editAction = (buddyAccount(member) ? 'buddySettings:' : 'member:') + index;
  if (member.name === '我')
    return `<div class="buddyListRow">${row('我的口味', member.pref, 'me', editAction)}</div>`;
  const name = dinerDisplayName(member.name);
  const nickname = dinerNickname(member.name);
  const detail = [
    member.alias && member.alias !== nickname ? '原昵称 ' + nickname : '',
    buddyIdentityDetail(member),
  ]
    .filter(Boolean)
    .join(' · ');
  const edit = row(name, detail, 'me', editAction, member.defaultShare ? pill('共享预选') : '');
  return `<div class="buddyListRow">${edit}${
    member.accountId
      ? ''
      : `
    <button type="button" class="buddyBind" data-do="buddyInvite:${index}" aria-label="绑定${E(name)}的账号" aria-haspopup="dialog"><span>绑定</span></button>`
  }</div>`;
}

function openBuddyAdd() {
  sheet(
    '添加搭子',
    card(
      row('填写邀请码', '添加玉食用户，使用对方愿意共享的偏好', 'me', 'buddyInvite:new') +
        row('手动添加', '还没用玉食也能添加，偏好由你记录', 'plus', 'member:manual'),
    ),
  );
}

function showOwnBuddyInvite() {
  if (!db.buddyInviteCode) {
    db.buddyInviteCode = 'YS-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    if (!persist()) {
      delete db.buddyInviteCode;
      return toast('邀请码保存失败，请重试');
    }
  }
  sheet(
    '邀请搭子',
    '<p class="quiet12">把邀请码发给好友，对方可在「添加搭子」中填写。</p>' +
      inviteCodeField('ownBuddyInviteCode', db.buddyInviteCode, '我的搭子邀请码') +
      '<p class="quiet12">本地演示邀请码</p>',
  );
}

function openBuddyEditor(target) {
  const member = db.members[+target];
  const self = member?.name === '我';
  const account = buddyAccount(member);
  const nickname = account?.nickname || member?.name;
  sheet(
    self ? '我的口味' : member ? '编辑搭子' : '手动添加搭子',
    (self
      ? ''
      : label(
          account ? '好友昵称' : '搭子名称',
          member ? `<input id="mn" value="${E(nickname)}" readonly>` : input('mn', '如妈妈'),
        ) + label('我的称呼', input('memberAlias', '留空时显示昵称', member?.alias))) +
      (account
        ? note(
            account.sharedPreference === null
              ? '对方已隐藏偏好，可以为自己记录一份。'
              : '<strong>对方共享的偏好</strong><br>' + E(account.sharedPreference),
          )
        : '') +
      label(
        account ? '我记录的偏好' : '口味与忌口备注',
        input('mp', '如少辣、不吃香菜', member?.pref),
      ) +
      (account?.sharedPreference != null
        ? label(
            '在餐单推荐中使用',
            `<select id="buddyPrefSource">
        <option value="account"${member.prefSource === 'account' ? ' selected' : ''}>对方共享的偏好</option>
        <option value="local"${member.prefSource === 'account' ? '' : ' selected'}>我记录的偏好</option>
      </select>`,
          )
        : '') +
      (self
        ? buddyPreferenceAudience()
        : account
          ? `<label class="listrow"><input id="memberDefaultShare" class="ck" type="checkbox"${member.defaultShare ? ' checked' : ''}><span>共享餐单时默认选中</span></label>`
          : '') +
      btn('保存', 'savemember:' + target) +
      (account ? btn('返回搭子详情', 'buddySettings:' + target, 'ghost') : ''),
  );
}

function writeBuddy(target, member, audience) {
  const previous = db.members;
  db.members = previous.map((other, i) =>
    audience && buddyAccount(other)
      ? { ...other, grants: { ...other.grants, preference: audience.has(i) } }
      : other,
  );
  if (target === 'manual' || target === 'new') db.members.push(member);
  else db.members[+target] = member;
  if (!persist()) {
    db.members = previous;
    toast('保存失败，请重试');
    return false;
  }
  render(true);
  return true;
}

function saveBuddyEditor(target) {
  const current = db.members[+target];
  const name = current?.name ?? $('#mn').value.trim();
  if (!name) return $('#mn').focus();
  if (!current && db.members.some((member) => member.name === name))
    return toast('这个名称已在搭子列表里');
  const pref = $('#mp').value.trim();
  const member =
    name === '我'
      ? { ...current, pref, sharePreference: false }
      : {
          ...current,
          name,
          alias: $('#memberAlias').value.trim(),
          pref,
          prefSource: $('#buddyPrefSource')?.value ?? current?.prefSource ?? 'local',
          defaultShare: $('#memberDefaultShare')?.checked ?? false,
        };
  const audience =
    name === '我'
      ? new Set([...document.querySelectorAll('.buddyAudience:checked')].map((x) => +x.value))
      : undefined;
  if (writeBuddy(target, member, audience) && buddyAccount(member)) buddySettings(+target);
}

// 在新建搭子和关联手动档案之间切换时保留已勾的餐次。
let inviteRhythm = null;
function openBuddyInvite(value) {
  inviteRhythm = null;
  const [target, previousCode = ''] = value.split('|');
  sheet(
    target === 'new' ? '填写邀请码' : '绑定' + dinerDisplayName(db.members[+target].name),
    `<form class="buddyInviteForm" novalidate>
      <label class="label" for="buddyCode">搭子邀请码</label>
      <input class="search" id="buddyCode" name="code" value="${E(previousCode)}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="输入对方给你的邀请码" aria-describedby="buddyCodeError">
      <p class="buddyCodeError" id="buddyCodeError" aria-live="polite"></p>
      <button type="submit" class="btn">查找搭子</button>
      <p class="quiet12">本地演示邀请码</p>
      <div class="buddyInviteExamples">${[...buddyInvites]
        .map(
          ([code, account]) =>
            `<button type="button" class="btn light" data-buddy-example="${code}">${E(account.nickname)} · ${account.sharedPreference === null ? '隐藏偏好' : '共享偏好'} <small>${code}</small></button>`,
        )
        .join('')}</div>
    </form>`,
  );
  const form = $('.buddyInviteForm');
  const field = $('#buddyCode');
  form.addEventListener('click', (event) => {
    const example = event.target.closest('[data-buddy-example]');
    if (!example) return;
    field.value = example.dataset.buddyExample;
    field.removeAttribute('aria-invalid');
    $('#buddyCodeError').textContent = '';
    field.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const code = field.value.trim().toUpperCase();
    const account = buddyInvites.get(code);
    const error = !code
      ? '请输入搭子邀请码。'
      : code === db.buddyInviteCode
        ? '这是你自己的邀请码。'
        : !account
          ? '未找到对应的搭子，请检查邀请码。'
          : db.members.some((member) => member.accountId === account.id)
            ? '这个账号已在搭子列表里。'
            : '';
    if (error) {
      $('#buddyCodeError').textContent = error;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      return;
    }
    showBuddyInvite(code, target);
  });
  field.focus();
}

function showBuddyInvite(code, target) {
  const account = buddyInvites.get(code);
  const shared = account.sharedPreference;
  if (target === 'new') {
    const hasManualBuddies = db.members.some((member) => member.name !== '我' && !member.accountId);
    sheet(
      '确认添加',
      card(
        row(account.nickname, shared === null ? '对方已隐藏偏好' : '共享偏好 · ' + shared, 'me'),
      ) +
        buddyRhythmFields(inviteRhythm) +
        btn('添加为新搭子', 'confirmBuddyInvite:new|' + code) +
        (hasManualBuddies ? btn('绑定到已有搭子', 'chooseBuddyLink:' + code, 'light') : '') +
        btn('重新填写邀请码', 'buddyInvite:new|' + code, 'ghost'),
    );
    return;
  }
  const member = db.members[+target];
  if (!member || member.name === '我' || member.accountId) return;
  const local = member.pref || '';
  sheet(
    '同步用餐偏好',
    note('将「' + E(dinerDisplayName(member.name)) + '」绑定到「' + E(account.nickname) + '」') +
      (shared === null
        ? card(row('我记录的偏好', local || '还没有记录') + row('对方的偏好', '对方已隐藏偏好'))
        : `<p class="quiet12">选择这边在餐单推荐中使用的偏好。</p>
      <div class="card" role="radiogroup" aria-label="使用哪份偏好">
        <label class="listrow"><input type="radio" class="ck" name="buddySync" value="local"${local ? ' checked' : ''}><span class="grow"><strong>保留我记录的偏好</strong><small>${E(local || '还没有记录')}</small></span></label>
        <label class="listrow"><input type="radio" class="ck" name="buddySync" value="account"${local ? '' : ' checked'}><span class="grow"><strong>使用对方共享的偏好</strong><small>${E(shared)}</small></span></label>
      </div>`) +
      buddyRhythmFields(inviteRhythm) +
      btn('确认绑定', 'confirmBuddyInvite:' + target + '|' + code),
  );
}

function chooseBuddyLink(code) {
  inviteRhythm = readBuddyRhythm();
  if (inviteRhythm === undefined) return;
  sheet(
    '选择要绑定的搭子',
    card(
      db.members
        .map((member, index) =>
          member.name === '我' || member.accountId
            ? ''
            : row(
                dinerDisplayName(member.name),
                member.pref,
                'me',
                'reviewBuddyLink:' + index + '|' + code,
              ),
        )
        .join(''),
    ) + btn('返回确认', 'reviewBuddyLink:new|' + code, 'ghost'),
  );
}

function confirmBuddyInvite(value) {
  const [target, code] = value.split('|');
  const account = buddyInvites.get(code);
  if (!account || db.members.some((member) => member.accountId === account.id))
    return toast('这个账号已在搭子列表里');
  const member = db.members[+target];
  if (target !== 'new' && (!member || member.name === '我' || member.accountId)) return;
  const requestedSource = target === 'new' ? 'account' : $('[name="buddySync"]:checked')?.value;
  const prefSource =
    account.sharedPreference !== null && requestedSource === 'account' ? 'account' : 'local';
  const next = member ?? { name: 'buddy-' + crypto.randomUUID(), pref: '', defaultShare: false };
  const alias = member?.alias || (member && member.name !== account.nickname ? member.name : '');
  const rhythm = readBuddyRhythm();
  if (rhythm === undefined) return;
  const together = rhythm ? { confirmed: false, pending: rhythm } : null;
  if (
    writeBuddy(target, {
      ...next,
      alias,
      accountId: account.id,
      prefSource,
      together,
      grants: { preference: false },
    })
  ) {
    announce('已绑定 · ' + account.nickname, 'go:prefs');
    const index = db.members.findIndex((m) => m.accountId === account.id);
    if (rhythm) buddyRequest(index);
    else buddySettings(index);
  }
}
