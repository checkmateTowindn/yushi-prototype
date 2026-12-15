function foldersOf(r) {
  return [...new Set([r.cat || '未分类', ...(r.folders || [])])];
}
function archiveRecipe(r) {
  if (!r) return;
  const h = ((db.versions ??= {})[r.id] ??= []);
  h.unshift({ at: new Date().toLocaleString('zh-CN'), data: structuredClone(r) });
}
function kitchenFlow({ act, line, field, options, cover, baseHandle, saved }) {
  let filter = { folder: '', max: 0, stock: false, person: '', extra: '' },
    selectedId = '',
    suggestion = '',
    range = null,
    rows = [];
  function draw(last) {
    const prefs =
      db.members
        .filter((m) => m.name === '我' || m.name === filter.person)
        .map(buddyPreference)
        .join('、') +
      '、' +
      filter.extra;
    const blocked = prefs
      .split(/[，、,。；;！! ]+/)
      .map((x) => x.match(/^(?:忌口|不吃|不放|不要|忌|对)(.+?)(?:过敏)?$/)?.[1])
      .filter(Boolean);
    const recent = new Set(db.records.slice(0, 3).flatMap((r) => r.ids || []));
    let pool = saved().filter(
      (r) =>
        (!filter.folder || foldersOf(r).includes(filter.folder)) &&
        (!filter.max || (r.time && r.time <= filter.max)) &&
        !blocked.some((n) => [r.name, ...r.items.map((a) => a[0])].some((x) => x.includes(n))) &&
        (!filter.stock ||
          (r.items.length && r.items.every(([n]) => db.pantry.some(([m]) => m === n)))),
    );
    if (pool.length > 1) pool = pool.filter((r) => r.id !== last);
    if (pool.some((r) => !recent.has(r.id))) pool = pool.filter((r) => !recent.has(r.id));
    const r = pool[Math.floor(Math.random() * pool.length)];
    selectedId = r?.id;
    sheet(
      '今天吃什么',
      line(act('filters', '筛选', 'dtext'), '<i></i>', filter.stock ? '冰箱优先' : '') +
        (r
          ? `<div class="todayRecipe8">${cover(r)}<div><strong>${E(r.name)}</strong><small>${r.time || '—'} 分钟</small></div></div>` +
            btn('就吃它', 'chooseDish:' + r.id) +
            line(
              btn('查看食谱', 'detail:' + r.id, 'light'),
              btn('再抽一次', 'drawTodaysRecipe8:' + r.id, 'light'),
            )
          : note('没有匹配的食谱') + btn('调整条件', 'filters')),
    );
  }
  function optimize() {
    const r = get(id);
    sheet(
      '智能优化',
      `<div class="formDaily"><select aria-label="优化方向" id="direction">${options(['更简单', '少油', '口味调整', '火候提醒'])}</select>${field('extraTip', '补充要求')}</div>` +
        btn('对比做法', 'diffRecipe'),
    );
  }
  function panedit(v) {
    const [name, q, u, , m = {}] = db.pantry[+v] || [];
    sheet(
      name ? '编辑食材' : '添加食材',
      `<div class="formDaily">${field('pn', '食材名称', name)}${line(field('pq', '数量（选填）', q || ''), field('pu', '单位', u))}<details ${name ? 'open' : ''}><summary>存放与日期</summary><select id="storage" aria-label="存放位置">${options(['冷藏', '冷冻', '常温'], m.place)}</select>
 ${label('购买日', '<input type="date" id="purchased" value="' + E(m.purchased) + '">')}${label('到期日', '<input type="date" id="expiry" value="' + E(m.expiry) + '">')}${field('price', '价格（元）', m.price)}</details></div>` +
        btn('保存', 'savepan:' + v) +
        (name ? btn('丢弃', 'discard:' + v, 'ghost') : ''),
    );
  }
  function need() {
    const scope = shopMode,
      start = scope === '本周' ? weekStart() : scope === '自定义' ? range[0] : day,
      end = scope === '本周' ? start + 6 : scope === '自定义' ? range[1] : day;
    const map = new Map(),
      missing = [];
    for (const [k, p] of Object.entries(db.plans)) {
      const d = +splitKey(k)[0];
      if (p.done || p.cancelled || d < start || d > end || (scope === '当餐' && k !== key()))
        continue;
      missing.push(...p.extra);
      for (const id of p.ids) {
        const r = get(id);
        if (!r?.items.length) {
          missing.push(r?.name);
          continue;
        }
        for (const [n, q, u] of r.items) {
          const token = n + '|' + u;
          const x = map.get(token) || { n, u, q: 0, unknown: false };
          x.q += (Number(q || 0) * p.serves) / recipeServings(r);
          if (!q || !u) x.unknown = true;
          map.set(token, x);
        }
      }
    }
    const list = [...map.values()].filter((x) => {
      for (const [n, q, u] of db.pantry)
        if (x.n === n) {
          if (!q || u !== x.u) x.unknown = true;
          else x.q -= q;
        }
      for (const m of db.manual)
        if (m.name === x.n) {
          const match = m.amount?.match(/^(\d+(?:\.\d+)?)\s*([^\s\d].*)$/);
          if (match && match[2] === x.u) x.q -= +match[1];
          else if (m.unknown && x.unknown) return false;
          else x.unknown = true;
        }
      x.q = round(x.q);
      return x.q > 0 || x.unknown;
    });
    return { list, missing };
  }
  function purchases() {
    const { list, missing } = need();
    rows = list;
    view().innerHTML =
      $('.stockTabs').outerHTML +
      line(
        ...['当餐', '当天', '本周', '自定义'].map((x) =>
          act('scope:' + x, x, x === shopMode ? 'solid' : 'dtext'),
        ),
      ) +
      '<small>' +
      E(
        shopMode === '当餐'
          ? dateLabel12(key())
          : shopMode === '自定义'
            ? range.map(dayText).join(' – ')
            : shopMode === '当天'
              ? dayText(day)
              : dayText(weekStart()) + ' – ' + dayText(weekStart() + 6),
      ) +
      '</small>' +
      (missing.length ? '<p class="muted">待补用料 · ' + E(missing.join('、')) + '</p>' : '') +
      (list.length
        ? section('还缺 ' + list.length + ' 样') +
          card(
            list
              .map(
                (x, i) =>
                  `<label class="listrow"><input type="checkbox" class="ck gapPick" value="${i}" ${x.unknown ? '' : 'checked'}><strong class="grow">${E(x.n)}</strong>${x.unknown ? '核对数量' : E(x.q + ' ' + x.u)}</label>`,
              )
              .join(''),
          ) +
          btn('加入待购', 'addGap', 'light')
        : '') +
      line(
        '<h3>待购清单</h3>',
        '<i></i>',
        act('copyshop', '复制', 'dtext'),
        act('addshop', '＋ 添加', 'dtext'),
      ) +
      card(
        db.manual
          .map(
            (m, i) =>
              `<div class="listrow"><label class="grow"><input type="checkbox" class="ck" data-check="manual:${i}" ${m.done ? 'checked' : ''}> ${E(m.name)} · ${E(m.amount)}</label>${act('assign:' + i, E(m.owner ? dinerDisplayName(m.owner) : '分配'), 'dtext')}</div>`,
          )
          .join('') || '<p class="vacant">暂无待购</p>',
      );
    $('.bar').innerHTML = db.manual.some((x) => x.done) ? btn('已购入库', 'stockIn') : '';
  }
  function renderKitchen() {
    if (page === 'shop' && shopView === 'buy') {
      if (shopMode === '自定义' && !range) shopMode = '本周';
      purchases();
    }
    if (page === 'plan')
      for (const link of document.querySelectorAll('[data-do^="mealCardShopping:"]')) {
        const old = shopMode,
          prev = slot;
        shopMode = '当餐';
        slot = splitKey(link.dataset.do.slice(link.dataset.do.indexOf(':') + 1))[1];
        const remaining = need().list.length;
        shopMode = old;
        slot = prev;
        link.previousElementSibling.textContent = remaining
          ? '还缺 ' + remaining + ' 样食材'
          : '已加入待购';
      }
    if (page === 'shop' && shopView === 'pantry') {
      $('.bar').innerHTML = line(
        btn('拍照入库', 'stockSnap', 'light'),
        btn('添加食材', 'panedit:new'),
      );
      $('.stockTabs')?.insertAdjacentHTML(
        'afterend',
        `<div class="formDaily"><input type="search" id="stockSearch" placeholder="搜索食材"></div>`,
      );
      $('#stockSearch').oninput = (e) =>
        document
          .querySelectorAll('.stockItem')
          .forEach((x) => (x.hidden = !x.textContent.includes(e.target.value.trim())));
    }
    if (page === 'detail') {
      const r = get(id);
      $('.recipeIdentity')?.insertAdjacentHTML(
        'afterend',
        line(
          act('recipeDetailFolder', '食谱夹和标签', 'dtext'),
          '<i></i>',
          act('historyRecipe', '版本记录', 'dtext'),
        ) +
          '<small>' +
          E([...foldersOf(r), ...(r.tags || [])].join(' · ')) +
          '</small>',
      );
    }
    if (page === 'importLink8') $('#importText').placeholder = '小红书、抖音、B 站或网页链接';
  }
  return {
    render: renderKitchen,
    camera(c) {
      if (c?.stockOnly && c.view === 'review' && c.media?.kind === 'photo') {
        const stock = $('[data-do=capStock]');
        if (stock) {
          stock.className = 'btn';
          stock.textContent = '核对食材';
          $('.capActions5').replaceChildren(stock);
        }
      }
    },
    actions: {
      drawTodaysRecipe8: draw,
      filters() {
        sheet(
          '抽菜条件',
          `<div class="formDaily"><select id="folderPick" aria-label="食谱夹"><option value="">全部食谱</option>${options([...new Set(saved().flatMap(foldersOf))], filter.folder)}</select><select id="filterMember" aria-label="一起吃饭的人"><option value="">自己吃</option>${db.members
            .slice(1)
            .map(
              (m) =>
                `<option value="${E(m.name)}" ${m.name === filter.person ? 'selected' : ''}>${E(dinerDisplayName(m.name))}</option>`,
            )
            .join(
              '',
            )}</select>${field('filterTime', '最多几分钟', filter.max || '')}${field('filterExtra', '忌口，如不吃鸡蛋', filter.extra)}<label class="listrow"><input id="filterStock" type="checkbox" class="ck" ${filter.stock ? 'checked' : ''}>只用冰箱里的食材</label></div>` +
            btn('抽一道', 'applyDraw'),
        );
      },
      applyDraw() {
        filter = {
          folder: $('#folderPick').value,
          max: Number($('#filterTime').value),
          stock: $('#filterStock').checked,
          person: $('#filterMember').value,
          extra: $('#filterExtra').value,
        };
        draw();
      },
      fan8() {
        sheet(
          '添加食谱',
          card(
            [
              ['链接', 'link'],
              ['图片', 'photo'],
              ['本地视频', 'video'],
              ['文字', 'text'],
              ['手动添加', 'manual'],
            ]
              .map(([n, v]) =>
                row(
                  n,
                  '',
                  v === 'video' ? 'movie' : 'book',
                  v === 'video' ? 'videoDraft' : 'entry8:' + v,
                ),
              )
              .join(''),
          ) + btn('批量录入菜名', 'addNames', 'light'),
        );
      },
      videoDraft() {
        sheet(
          '本地视频',
          `<div class="formDaily"><input id="recipeClip" type="file" accept="video/*"><video hidden controls playsinline class="clipReview"></video><textarea id="clipText" placeholder="第一行写菜名，后面补充步骤"></textarea></div>` +
            btn('核对草稿', 'readClip'),
        );
        $('#recipeClip').onchange = (e) => {
          const f = e.target.files[0];
          if (!f) return;
          const el = $('.clipReview');
          el.hidden = false;
          el.src = URL.createObjectURL(f);
          $('#clipText').value = f.name.replace(/\.[^.]+$/, '');
        };
      },
      readClip() {
        const f = $('#recipeClip').files[0];
        if (!f) return toast('请选择视频');
        const [name, ...steps] = $('#clipText').value.split('\n');
        draft = {
          name,
          steps,
          items: [],
          k: 2,
          cat: '未分类',
          time: 0,
          source: f.name,
          kind: '本地视频',
        };
        set('draft');
      },
      recipeDetailFolder() {
        const r = get(id);
        sheet(
          '食谱夹和标签',
          label('食谱夹，用顿号分隔', field('folders', '家常、周末', foldersOf(r).join('、'))) +
            label('标签', field('tags', '快手、微辣', r.tags?.join('、'))) +
            btn('保存', 'changeFolders'),
        );
      },
      changeFolders() {
        const [cat, ...folders] = splitMealNames($('#folders').value);
        updateRecipeDetails(get(id), {
          cat: cat || '未分类',
          folders,
          tags: splitMealNames($('#tags').value),
        });
        render(true);
      },
      recipeOptimize: optimize,
      diffRecipe() {
        const r = get(id);
        if (!canUseAI('智能优化')) return;
        const tip = {
          更简单: '提前按下锅顺序分装食材，调料先混合。',
          少油: '用不粘锅，先薄刷一层油，干锅时分次补水。',
          口味调整: buddyPreference(db.members[0]) || '少量多次调味，出锅前尝味。',
          火候提醒: '先预热锅，加入酱汁后转小火，避免糊底。',
        }[$('#direction').value];
        suggestion = [$('#extraTip').value.trim(), tip].filter(Boolean).join(' · ');
        chargeAI('智能优化');
        sheet(
          '优化对比',
          section('原做法') +
            note(E(r.steps.join(' ') || '暂无步骤')) +
            section('新增提示') +
            note(E(suggestion)) +
            line(btn('覆盖保存', 'keepOpt'), btn('另存食谱', 'newOpt', 'light')) +
            btn('再调整', 'recipeOptimize', 'ghost'),
        );
      },
      keepOpt() {
        const r = get(id);
        archiveRecipe(r);
        if (updateRecipeDetails(r, { steps: [suggestion, ...r.steps] })) render(true);
      },
      newOpt() {
        const r = get(id);
        draft = { ...r, name: r.name + ' · 改良版', steps: [suggestion, ...r.steps] };
        set('draft');
      },
      historyRecipe() {
        sheet(
          '版本记录',
          card(
            db.versions?.[id]
              ?.map(({ at, data }, i) => row(data.name, at, 'book', 'restoreRecipe:' + i))
              .join('') || '<p class="vacant">暂无历史版本</p>',
          ),
        );
      },
      restoreRecipe(i) {
        const r = get(id),
          old = db.versions[id][i].data;
        archiveRecipe(r);
        db.recipes[db.recipes.indexOf(r)] = structuredClone(old);
        persist();
        render(true);
      },
      panedit,
      stockSnap() {
        openCam5();
        capture5.stockOnly = true;
        paintCap5();
      },
      savepan(i) {
        const n = $('#pn').value.trim(),
          u = $('#pu').value.trim(),
          q = Number($('#pq').value),
          meta = {
            place: $('#storage').value,
            purchased: $('#purchased').value,
            expiry: $('#expiry').value,
            price: $('#price').value,
          };
        if (!n || ($('#pq').value && (!u || !Number.isFinite(q) || q <= 0)))
          return toast('请核对食材和数量单位');
        if (meta.purchased && meta.expiry && meta.expiry < meta.purchased)
          return toast('到期日早于购买日');
        db.pantry[i === 'new' ? db.pantry.length : +i] = [n, q, u, pantryCategory(n), meta];
        persist();
        render(true);
      },
      discard(i) {
        sheet('丢弃食材', field('reason', '原因（选填）') + btn('确认丢弃', 'trash:' + i));
      },
      trash(i) {
        (db.discarded ??= []).push({
          item: db.pantry.splice(+i, 1)[0],
          reason: $('#reason').value,
        });
        persist();
        render(true);
      },
      scope(v) {
        if (v === '自定义')
          return sheet(
            '采购范围',
            label('起始日', `<input type="date" value="${localISO(day)}" id="firstBuy">`) +
              label('结束日', `<input type="date" value="${localISO(day + 6)}" id="lastBuy">`) +
              btn('确认', 'applyRange'),
          );
        shopMode = v;
        render(true);
      },
      applyRange() {
        const a = $('#firstBuy').valueAsNumber,
          b = $('#lastBuy').valueAsNumber;
        if (!Number.isFinite(a + b) || b < a) return toast('核对日期范围');
        range = [a, b].map((t) => (t - Date.UTC(2026, 11, 14)) / 86400000);
        shopMode = '自定义';
        render(true);
      },
      addGap() {
        const list = [...document.querySelectorAll('.gapPick:checked')];
        if (!list.length) return toast('先勾选食材');
        for (const el of list) {
          const x = rows[el.value];
          db.manual.push({
            name: x.n,
            amount: x.unknown ? '待确认' : x.q + ' ' + x.u,
            unknown: x.unknown,
            done: false,
          });
        }
        persist();
        render(true);
      },
      assign(i) {
        const choices = ['我', ...shoppingManagers()];
        sheet(
          '谁去买？',
          card(
            choices
              .map((n, j) => row(dinerDisplayName(n), '', 'me', 'assignTo:' + i + '|' + j))
              .join(''),
          ) + btn('一起买菜', 'buddyAccess:shopping', 'light'),
        );
      },
      assignTo(v) {
        const [i, j] = v.split('|'),
          m = db.manual[i];
        const buyer = ['我', ...shoppingManagers()][j];
        if (!m || !buyer) return toast('请重新选择采购人');
        m.owner = buyer;
        announce(dinerDisplayName(m.owner) + ' 采购 ' + m.name, 'buyList', '待处理');
        render(true);
      },
      buyList() {
        shopView = 'buy';
        root('shop');
      },
      copyshop() {
        navigator.clipboard
          .writeText(
            db.manual
              .filter((m) => !m.done)
              .map((m) => m.name + ' ' + m.amount)
              .join('\n'),
          )
          .then(() => toast('已复制'))
          .catch(() => toast('复制失败'));
      },
      stockIn() {
        sheet(
          '实际购买量',
          '<div class="formDaily">' +
            db.manual
              .map((m, i) =>
                m.done
                  ? label(
                      m.name,
                      field('qty' + i, '例如 2 个', m.amount === '待确认' ? '' : m.amount),
                    )
                  : '',
              )
              .join('') +
            '</div>' +
            btn('放入冰箱', 'confirmStock'),
        );
      },
      confirmStock() {
        const items = [];
        for (const [i, m] of db.manual.entries())
          if (m.done) {
            const raw = $('#qty' + i).value.trim(),
              q = raw.match(/^(\d+(?:\.\d+)?)\s*([^\d\s].*)$/);
            if (raw && (!q || !(+q[1] > 0))) return toast('请输入数量和单位，或留空');
            items.push([
              m.name,
              q ? +q[1] : 0,
              q?.[2] || '',
              pantryCategory(m.name),
              { purchased: localISO(dayOf()) },
            ]);
          }
        db.pantry.push(...items);
        db.manual = db.manual.filter((m) => !m.done);
        persist();
        shopView = 'pantry';
        render();
      },
    },
  };
}
