function localISO(d) {
  const x = calendarDate(d);
  return [
    x.getFullYear(),
    String(x.getMonth() + 1).padStart(2, '0'),
    String(x.getDate()).padStart(2, '0'),
  ].join('-');
}
function alerts() {
  return (db.messages ??= []);
}
function announce(title, action = 'orders', category = '互动') {
  alerts().unshift({
    title,
    action,
    category,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    read: false,
  });
  persist();
}
function socialFlow({
  act,
  line,
  field,
  options,
  art,
  menu,
  order,
  orders,
  ticket,
  offered,
  saved,
  tickets,
  place,
  currentPick,
  baseHandle,
}) {
  const connected = () => db.members.filter((m) => buddyAccount(m));
  const links = () => (db.links ??= []);
  const server = location.hostname === '127.0.0.1' && location.port === '4177';
  async function api(op, link = {}, extra = {}) {
    const r = await fetch('/preview-api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, id: link.id, secret: link.secret, ...extra }),
    });
    if (!r.ok) throw Error('邀请已失效');
    return r.json();
  }
  let fetching = false;
  async function sync() {
    if (!server || fetching || db.loggedOut) return;
    fetching = true;
    try {
      for (const link of links().filter((x) => x.kind === '菜单' && x.expires > Date.now())) {
        const list = await api('inbox', link).catch(() => []);
        if (!links().includes(link)) continue;
        for (const o of list) {
          if (tickets().some((t) => t.receipt === o.receipt)) continue;
          const ids = o.ids.filter((i) => get(i)),
            extra = splitMealNames(o.wish),
            names = [...ids.map((i) => get(i).name), ...extra];
          const k = o.later ? null : key(o.day, o.slot);
          tickets().push({
            ids,
            extra,
            names,
            k,
            by: o.by,
            note: o.note,
            receipt: o.receipt,
            link: link.id,
          });
          announce(
            o.by + ' 想吃 ' + names.join('、'),
            'ticket:' + (tickets().length - 1),
            '待处理',
          );
          $('.top [aria-label="消息"]')?.classList.add('dot');
        }
      }
    } finally {
      fetching = false;
    }
  }
  if (server) {
    sync();
    setInterval(sync, 1800);
  }
  async function publish(kind, title, content = '', temporary = false) {
    if (!server)
      return sheet(
        '本地预览',
        note('跨浏览器邀请需要本机预览服务。') +
          (kind === '菜单' ? btn('以搭子身份点菜', 'order') : ''),
      );
    const info = { kind, title, content, temporary };
    if (kind === '菜单')
      Object.assign(info, {
        list: offered().map(({ id, name }) => ({ id, name })),
        slots: slotList(),
        date: localISO(day),
      });
    try {
      const link = await api('publish', {}, { info });
      links().push({ ...link, kind, title });
      persist();
      showLink(links().length - 1);
    } catch {
      toast('分享失败，请重试');
    }
  }
  const url = (l) => new URL('./yushi-prototype/guest.html#' + l.id, location.href).href;
  function showLink(i) {
    const l = links()[i];
    if (!l || Date.now() >= l.expires) return toast('邀请已失效');
    sheet(
      '分享' + l.kind,
      `<p>有效至 ${new Date(l.expires).toLocaleDateString('zh-CN')}</p><input readonly aria-label="预览链接" value="${E(url(l))}"><a class="btn light" href="${E(url(l))}" target="_blank" rel="noopener">打开访客页</a>` +
        btn('复制链接', 'copyUrl:' + i) +
        btn('撤销分享', 'revoke:' + i, 'ghost'),
    );
  }
  function reply(o, status) {
    const l = links().find((x) => x.id === o.link);
    if (l) api('reply', l, { receipt: o.receipt, status }).catch(() => toast('回执发送失败'));
  }
  function inbox(filter = '全部') {
    const list = alerts()
      .map((x, i) => ({ ...x, i }))
      .filter((x) => filter === '全部' || x.category === filter);
    sheet(
      '消息',
      line(
        ...['全部', '待处理', '互动'].map((x) =>
          act('inbox:' + x, x, x === filter ? 'solid' : 'dtext'),
        ),
      ) +
        card(
          list
            .map((x) => row((x.read ? '' : '• ') + x.title, x.time, 'mix', 'readMsg:' + x.i))
            .join('') || '<p class="vacant">暂无消息</p>',
        ) +
        btn('加入餐单', 'joinTable', 'light') +
        btn('全部已读', 'readAll', 'ghost'),
    );
  }
  function groupOrders() {
    const map = new Map();
    for (const o of tickets().filter((x) => !x.accepted))
      for (const n of new Set(o.names)) map.set(n, [...(map.get(n) || []), o.by]);
    orders(false);
    $('.sheet h2').insertAdjacentHTML(
      'afterend',
      line(act('ownWish', '＋ 写愿望', 'dtext'), '<i></i>', act('byDish', '按菜汇总', 'dtext')),
    );
    $('[data-do=byDish]').onclick = (e) => {
      e.stopPropagation();
      sheet(
        '按菜汇总',
        card(
          [...map].map(([n, p]) => row(n + ' · ' + p.length + ' 份', p.join('、'))).join('') ||
            '<p class="vacant">还没有愿望</p>',
        ),
      );
    };
  }
  function openTicket(i) {
    const o = tickets()[i];
    if (!o) return toast('小票已失效');
    ticket(i);
    if (o.accepted) return;
    if (o.k) {
      const [d, s] = splitKey(o.k);
      if (![...$('#when').options].some((x) => x.value === d))
        $('#when').add(new Option(dayText(+d), d));
      $('#when').value = d;
      if (![...$('#which').options].some((x) => x.value === s)) $('#which').add(new Option(s, s));
      $('#which').value = s;
    }
    $('.receipt').insertAdjacentHTML(
      'afterend',
      line(act('changeOrder:' + i, '换菜', 'dtext'), act('discuss:' + i, '商量一下', 'dtext')) +
        `<label class="listrow"><input id="independent" type="checkbox" class="ck">另建一餐</label>`,
    );
  }
  function accept(i) {
    const o = tickets()[i];
    if (!o || o.accepted) return;
    const { d, s } = currentPick(),
      target = $('#independent').checked ? freeSlot(d, s) : s;
    if (!place(o.ids, o.extra, d, target)) return toast('这餐已完成，请另建一餐');
    day = d;
    slot = target;
    o.k = key();
    o.accepted = true;
    const p = edit();
    p.note = [p.note, o.note].filter(Boolean).join(' · ');
    p.serves = Math.max(p.serves, 1 + tickets().filter((x) => x.accepted && x.k === o.k).length);
    for (const x of alerts())
      if (x.action === 'ticket:' + i) {
        x.category = '互动';
        x.read = true;
      }
    announce('已接单 · ' + o.names.join('、'), 'locate:' + i);
    reply(o, '已接单 · ' + dateLabel12(o.k) + ' · ' + o.names.join('、'));
    expandedMealKey = '';
    root('plan');
    toast('接单啦！');
  }
  function removeBuddy(i) {
    const m = db.members[i];
    if (!buddyAccount(m)) return;
    m.alias ||= dinerDisplayName(m.name);
    delete m.accountId;
    m.prefSource = 'local';
    m.defaultShare = false;
    delete m.grants;
    delete m.together;
    for (const scope of [db, db.spareHome].filter(Boolean)) {
      for (const p of Object.values(scope.plans || {})) if (p.cook === m.name) p.cook = '我';
      for (const [k, list] of Object.entries(scope.flow12?.shared || {}))
        scope.flow12.shared[k] = list.filter((n) => n !== m.name);
      for (const r of Object.values(scope.flow12?.rooms || {}))
        r.members = r.members.filter((n) => n !== m.name);
      for (const roles of Object.values(scope.permissions || {})) delete roles[m.name];
      for (const x of scope.manual || []) if (x.owner === m.name) delete x.owner;
    }
    announce('已解除绑定 · ' + m.alias, 'go:prefs');
    render(true);
  }
  function sharing(k) {
    shareMeal(k);
    const p = db.plans[k];
    if (!p) return;
    $('.mealShareMembersTitle').textContent = '共享给';
    if (connected().length)
      $('.mealShareMembersTitle').insertAdjacentHTML(
        'afterend',
        '<p class="muted">邀请吃饭可留言和补拍，一起准备还可改菜和完成。</p>',
      );
    if (!connected().length)
      $('.mealShareMembersTitle').insertAdjacentHTML(
        'afterend',
        btn('先绑定搭子', 'go:prefs', 'light'),
      );
    $('.sheet')
      .querySelectorAll('.mealInviteMember')
      .forEach((el) =>
        el
          .closest('label')
          .insertAdjacentHTML(
            'beforeend',
            `<select aria-label="${E(dinerDisplayName(el.value))}的权限" class="roleSelect"><option value="仅查看">邀请吃饭</option><option value="共同管理" ${db.permissions?.[k]?.[el.value] === '共同管理' ? 'selected' : ''}>一起准备</option></select>`,
          ),
      );
    $('.sheet .quiet12')?.remove();
    $('#mealInviteCodeSection').insertAdjacentHTML(
      'afterend',
      line(act('publishMeal:' + k, '分享单餐链接', 'dtext')) +
        label(
          '做饭人',
          `<select id="cookWho">${['我', ...sharingFriendNames()].map((n) => `<option value="${E(n)}" ${p.cook === n ? 'selected' : ''}>${E(dinerDisplayName(n))}</option>`).join('')}</select>`,
        ),
    );
  }

  return {
    render() {
      if (page === 'plan')
        for (const cardEl of view().querySelectorAll('.dmeal[id]')) {
          const k = cardEl.id.slice(10),
            p = db.plans[k];
          if (p?.cook && p.cook !== '我')
            cardEl.querySelector('.mealname small').textContent +=
              ' · ' + dinerDisplayName(p.cook) + ' 做饭';
        }
      if (page === 'plan')
        $('.top [aria-label="消息"]')?.classList.toggle(
          'dot',
          alerts().some((x) => !x.read),
        );
      if (page === 'record')
        view()
          .querySelector('.diary')
          ?.insertAdjacentHTML('beforeend', btn('分享回忆', 'publishRecord', 'light'));
    },
    actions: {
      shareMeal: sharing,
      saveMealInvitation(k) {
        const roles = {};
        for (const el of document.querySelectorAll('.mealInviteMember:checked'))
          roles[el.value] = el.closest('label').querySelector('select').value;
        const cook = $('#cookWho').value;
        if (cook !== '我' && roles[cook] !== '共同管理') return toast('请勾选做饭人并选择一起准备');
        saveMealInvitation(k, roles, cook);
      },
      unlink(i) {
        sheet(
          '解除绑定？',
          note('保留我的称呼、手记和历史，停止一起吃的约定并移除单项授权。') +
            btn('解除绑定', 'confirmUnlink:' + i),
        );
      },
      confirmUnlink: removeBuddy,
      revokeCode(k) {
        delete store12().inviteCodes?.[k];
        persist();
        sharing(k);
        toast('邀请码已撤销');
      },
      publishMeal(k) {
        if (mealSurpriseLabel(k)) return toast('开饭揭晓后再分享吧');
        publish('餐单', db.plans[k].mealName || dateLabel12(k), titleMeal(db.plans[k]), true);
      },
      publishRecord() {
        const r = db.records.find((x) => x.id === recordId);
        if (mealSurpriseLabel(r.planKey)) return toast('开饭揭晓后再分享吧');
        publish('回忆', r.time, r.name, true);
      },
      recipeShare() {
        const r = get(id);
        sheet(
          '分享食谱',
          note(E(r.name)) +
            btn('生成做法链接', 'publishRecipe') +
            btn('复制做法', 'copyRecipe', 'light'),
        );
      },
      publishRecipe() {
        const r = get(id);
        publish('食谱', r.name, r.steps.join('\n'), true);
      },
      copyRecipe() {
        const r = get(id);
        navigator.clipboard
          .writeText([r.name, ...r.steps].join('\n'))
          .then(() => toast('已复制'))
          .catch(() => toast('复制失败'));
      },
      menu() {
        menu();
        $('.menuHero').insertAdjacentHTML(
          'afterend',
          line(
            act('menuName', '编辑店名', 'dtext'),
            '<i></i>',
            act('menuFolder', '按食谱夹选择', 'dtext'),
          ),
        );
      },
      menuName() {
        sheet(
          '小馆名称',
          field('storeName', '小馆名称', db.menuName || db.nick + '的小馆') +
            btn('保存', 'saveMenuName'),
        );
      },
      saveMenuName() {
        db.menuName = $('#storeName').value.trim().slice(0, 18);
        persist();
        handle('menu');
      },
      menuFolder() {
        sheet(
          '选择食谱夹',
          card(
            ['全部', ...new Set(saved().flatMap(foldersOf))]
              .map((n, i) => row(n, '', 'book', 'chooseFolder:' + i))
              .join(''),
          ),
        );
      },
      chooseFolder(i) {
        const f = ['全部', ...new Set(saved().flatMap(foldersOf))][+i];
        db.hiddenMenu = +i
          ? saved()
              .filter((x) => !foldersOf(x).includes(f))
              .map((x) => x.id)
          : [];
        persist();
        handle('menu');
      },
      sendMenu() {
        sheet(
          '邀请搭子点菜',
          art +
            btn('以搭子身份点菜', 'order') +
            btn('谁可以点菜', 'buddyAccess:menu', 'light') +
            btn('临时菜单 · 24 小时', 'publishMenu:day', 'light') +
            btn('一周菜单', 'publishMenu:week', 'light') +
            btn('管理分享链接', 'linkList', 'ghost'),
        );
      },
      publishMenu(v) {
        publish('菜单', db.menuName || db.nick + '的小馆', '', v === 'day');
      },
      linkList() {
        sheet(
          '分享链接',
          card(
            links()
              .map((l, i) =>
                row(
                  l.title,
                  l.kind +
                    ' · ' +
                    (Date.now() >= l.expires
                      ? '已失效'
                      : new Date(l.expires).toLocaleDateString('zh-CN') + ' 到期'),
                  'book',
                  'openLink:' + i,
                ),
              )
              .join('') || '<p class="vacant">暂无分享</p>',
          ),
        );
      },
      openLink: showLink,
      async copyUrl(i) {
        try {
          await navigator.clipboard.writeText(url(links()[i]));
          toast('已复制');
        } catch {
          $('.sheet input').select();
        }
      },
      async revoke(i) {
        try {
          await api('revoke', links()[i]);
          links().splice(i, 1);
          persist();
          handle('linkList');
        } catch {
          toast('撤销失败，请检查预览服务');
        }
      },
      messages() {
        inbox();
      },
      inbox,
      readMsg(i) {
        const x = alerts()[i];
        x.read = true;
        persist();
        const [a, v] = x.action.split(':');
        handle(a, v);
      },
      readAll() {
        alerts().forEach((x) => (x.read = true));
        persist();
        render(true);
        inbox();
      },
      orders: groupOrders,
      ownWish() {
        sheet('我想吃', field('want', '输入菜名') + btn('存入想吃', 'want'));
      },
      want() {
        const names = splitMealNames($('#want').value);
        if (!names.length) return;
        tickets().push({ names, by: '我', ids: [], extra: names, note: '' });
        persist();
        groupOrders();
      },
      ticket: openTicket,
      take: accept,
      changeOrder(i) {
        sheet(
          '换菜',
          field('changeDish', '输入菜名', tickets()[i].names.join('、')) +
            btn('确认换菜', 'saveChange:' + i),
        );
      },
      saveChange(i) {
        const names = splitMealNames($('#changeDish').value);
        if (!names.length) return;
        const o = tickets()[i],
          rs = names.map((n) => saved().find((x) => x.name === n));
        Object.assign(o, {
          names,
          ids: rs.filter(Boolean).map((r) => r.id),
          extra: names.filter((_, i) => !rs[i]),
        });
        persist();
        openTicket(i);
      },
      discuss(i) {
        sheet('商量一下', field('discussNote', '想跟搭子说什么？') + btn('回复', 'sendReply:' + i));
      },
      sendReply(i) {
        const text = $('#discussNote').value.trim();
        if (!text) return;
        const o = tickets()[i];
        o.note = [o.note, text].filter(Boolean).join(' · ');
        reply(o, '商量一下 · ' + text);
        persist();
        openTicket(i);
      },
    },
  };
}
