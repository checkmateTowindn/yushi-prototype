// 创建餐单与共享入口
const mealCreationModes = [
  ['smart', 'mix', '智能创建', '按用餐人和搭配要求推荐菜品'],
  ['manual', 'book', '手动创建', '选已有菜谱，或直接输入菜名'],
  ['photo', 'movie', '图片创建', '拍照或从相册选图，确认识别结果'],
];
const mealStyles = ['家常搭配', '清淡少油', '快手', '带一道汤'];
let mealCreation = null;

Object.assign(names, { mealSmartCreate: '智能创建', mealPhotoCreate: '图片创建' });

function splitMealNames(text) {
  return [
    ...new Set(
      text
        .split(/[\n、，,；;]+/)
        .map((name) => name.trim())
        .filter(Boolean),
    ),
  ];
}

function commitMealPlan(k, plan, recipes = [], photo = null) {
  const savedPlan = db.plans[k];
  const savedRecipes = db.recipes;
  const photos = photo ? store12().photos : null;
  const savedPhotos = photos?.[k];
  db.recipes = [...db.recipes, ...recipes.filter((r) => plan.ids.includes(r.id))];
  const previousSharing = joinDefaultTable(k, plan);
  db.plans[k] = plan;
  if (photo) photos[k] = [...(savedPhotos || []), photo];
  if (persist()) return true;
  previousSharing?.();
  db.recipes = savedRecipes;
  if (savedPlan) db.plans[k] = savedPlan;
  else delete db.plans[k];
  if (photo) {
    if (savedPhotos) photos[k] = savedPhotos;
    else delete photos[k];
  }
  toast('本地存储不足，餐单还没有保存');
  return false;
}

function openMealCreation(k) {
  const [d, s] = splitKey(k);
  if (
    !Number.isInteger(+d) ||
    !slots.includes(s) ||
    db.plans[k]?.done ||
    titleMeal(db.plans[k] || p0())
  )
    return;
  sheet(
    '创建餐单',
    `<p class="mealCreationDate">${E(dateLabel12(k))}</p>
    ${tableChoice(k)}
    <div class="mealCreateOptions">${mealCreationModes
      .map(
        ([
          mode,
          icon,
          title,
          hint,
        ]) => `<button type="button" data-do="mealCreationMode:${mode}|${k}">
      <span class="mealCreateIcon">${mode === 'photo' ? icon8.photo : svg(icon)}</span>
      <span class="grow"><strong>${title}</strong><small>${hint}</small></span>${svg('next')}
    </button>`,
      )
      .join('')}</div>`,
  );
}

function startMealCreation(value) {
  const [mode, k] = value.split('|');
  const [d, s] = splitKey(k);
  if (
    !Number.isInteger(+d) ||
    !slots.includes(s) ||
    db.plans[k]?.done ||
    titleMeal(db.plans[k] || p0())
  )
    return;
  day = +d;
  slot = s;
  const p = db.plans[k] || planForTable(k, readTableChoice(k));
  if (mode === 'manual') return beginMealEdit16(true, p);
  mealCreation = {
    k,
    mode,
    tableGuests: p.tableGuests,
    people: [...p.people],
    serves: p.serves,
    style: mealStyles[0],
    requirements: p.requirements || '',
    note: p.note || '',
    ownOnly: false,
    suggestions: null,
    photo: null,
    foods: '',
  };
  if (mode === 'smart') return set('mealSmartCreate');
  set('mealPhotoCreate');
}

function smartMealMarkup(session) {
  const result = session.suggestions;
  $('.view').innerHTML = `<article class="meal16 mealCreation">
    ${mealTitle16(dateLabel12(session.k), '智能创建')}
    ${tableNameField(session)}
    <section class="mealBand16"><h2>用餐人</h2>
      ${db.members
        .map(
          (
            member,
            index,
          ) => `<label class="listrow mealCheck16"><input class="ck" type="checkbox" data-smart-diner="${index}" ${session.people.includes(member.name) ? 'checked' : ''}>
        ${dinerLabel(member.name, buddyPreference(member))}</label>`,
        )
        .join('')}
      ${label('制作份数', `<input id="smartMealServes" type="number" inputmode="numeric" min="1" max="20" value="${E(session.serves)}">`)}
    </section>
    <section class="mealBand16"><h2>搭配要求</h2>
      ${label('搭配方式', '<select id="smartMealStyle">' + options(mealStyles, session.style) + '</select>')}
      ${label('具体要求', `<textarea id="smartMealRequirements" rows="2" placeholder="例如少辣、不要香菜">${E(session.requirements)}</textarea>`)}
      ${label('备注', `<textarea id="smartMealNote" rows="2" placeholder="例如留一份明天带饭">${E(session.note)}</textarea>`)}
      <label class="mealOnlySwitch"><strong>仅使用自己的菜谱</strong><input id="smartMealOwnOnly" type="checkbox" role="switch" ${session.ownOnly ? 'checked' : ''}><span aria-hidden="true"></span></label>
    </section>
    ${
      result
        ? `<section class="mealBand16" id="smartMealResult"><h2>推荐搭配</h2>
      ${
        result.length
          ? result
              .map(
                (
                  r,
                  i,
                ) => `<label class="listrow mealCheck16"><input class="ck" type="checkbox" data-smart-choice="${i}" ${r.selected ? 'checked' : ''}>
          <span class="grow"><strong>${E(r.name)}</strong><small>${r.saved ? '我的菜谱' : '示例菜谱'}</small></span></label>`,
              )
              .join('')
          : '<p class="mealMuted16">没有符合要求的菜谱，请调整要求后重新生成。</p>'
      }
    </section>`
        : ''
    }
  </article>`;
  mealBar16(
    result?.length ? '创建餐单' : '生成搭配',
    result?.length ? 'saveSmartMeal' : 'suggestSmartMeal',
  );
  if (result?.length)
    $('.bar').insertAdjacentHTML('beforeend', btn('重新生成', 'suggestSmartMeal', 'light'));
}

function syncSmartMeal(session) {
  session.people = Array.from(
    document.querySelectorAll('[data-smart-diner]:checked'),
    (input) => db.members[+input.dataset.smartDiner].name,
  );
  session.serves = $('#smartMealServes').valueAsNumber;
  session.style = $('#smartMealStyle').value;
  session.requirements = $('#smartMealRequirements').value.trim();
  session.note = $('#smartMealNote').value.trim();
  session.ownOnly = $('#smartMealOwnOnly').checked;
}

function suggestSmartMeal(session) {
  syncSmartMeal(session);
  if (!session.people.length) return toast('至少选一位用餐人');
  if (
    !Number.isInteger(session.serves) ||
    session.serves < session.people.length ||
    session.serves > 20
  )
    return toast('份数须至少等于用餐人数，最多 20 份');
  const preferences = session.people.map((person) =>
    buddyPreference(db.members.find((m) => m.name === person)),
  );
  const blocked = [...preferences, session.requirements, session.note]
    .flatMap((text) => text.split(/[，、,。；;！! ]+/))
    .map(
      (term) =>
        term.match(/^(?:忌口|忌|不吃|不放|不要|去掉)(.+)$/)?.[1] || term.match(/^对(.+)过敏$/)?.[1],
    )
    .filter(Boolean);
  const own = db.recipes.filter((r) => r.saved);
  const candidates = session.ownOnly ? own : [...own, ...seedRecipes];
  const unique = [
    ...new Map(
      candidates
        .slice()
        .reverse()
        .map((r) => [r.name, r]),
    ).values(),
  ];
  const eligible = unique.filter(
    (r) =>
      !blocked.some(
        (word) => r.name.includes(word) || r.items.some(([item]) => item.includes(word)),
      ),
  );
  const instructions = [session.style, session.requirements, ...preferences].join(' ');
  const score = (r) => {
    const inventory = r.items.filter(([name]) =>
      db.pantry.some(([existing]) => existing === name),
    ).length;
    const soup = /汤/.test(r.name);
    return (
      inventory +
      (r.saved && own.includes(r) ? 2 : 0) +
      (/汤/.test(instructions) && soup ? 8 : 0) +
      (/快手|分钟/.test(instructions) && r.time > 0 && r.time <= 20 ? 5 : 0) +
      (/清淡|少油|少辣/.test(instructions) && /汤|蒸|青菜|豆腐/.test(r.name) ? 5 : 0) -
      (/少辣|清淡/.test(instructions) && /辣|麻辣/.test(r.name) ? 8 : 0)
    );
  };
  session.suggestions = eligible
    .sort((a, b) => score(b) - score(a))
    .slice(0, session.serves < 2 ? 2 : 3)
    .map((r) => ({ ...r, saved: own.includes(r), selected: true }));
  render(true);
  $('#smartMealResult')?.scrollIntoView({ block: 'nearest' });
}

function saveSmartMeal(session) {
  if (!session.suggestions) return suggestSmartMeal(session);
  syncSmartMeal(session);
  const selected = session.suggestions.filter((r) => r.selected);
  if (!selected.length) return toast('至少保留一道推荐菜');
  const suggested = selected
    .filter((r) => !r.saved)
    .map((r) => ({
      ...r,
      id: 'r-meal-' + next12(),
      exampleBase: r.id,
      source: '智能搭配示例',
      kind: '搭配示例',
    }));
  const plan = {
    ...(db.plans[session.k] || p0()),
    ids: [...selected.filter((r) => r.saved).map((r) => r.id), ...suggested.map((r) => r.id)],
    extra: [],
    mealName: session.mealName,
    tableGuests: session.tableGuests,
    serves: session.serves,
    people: session.people,
    requirements: [session.style, session.requirements].filter(Boolean).join(' · '),
    note: session.note,
    ownRecipesOnly: session.ownOnly,
  };
  if (
    !commitMealPlan(
      session.k,
      plan,
      suggested.map(({ selected, ...recipe }) => recipe),
    )
  )
    return;
  expandedMealKey = session.k;
  back();
  toast('餐单已创建');
}

function mealInviteCodeMarkup(k, code) {
  if (!code) return btn('生成邀请码', 'generateMealInviteCode:' + k);
  return inviteCodeField('mealInviteCode', code) + textAct16('撤销邀请码', 'revokeCode:' + k);
}

function shareMeal(k) {
  const resources = store12();
  const saved = resources.shared[k];
  const roomMembers = tagged12(k)?.members || [];
  const defaults =
    saved === undefined && !roomMembers.length
      ? db.members.filter((m) => m.name !== '我' && m.defaultShare).map((m) => m.name)
      : [];
  const active = new Set([...(saved || []), ...roomMembers, ...defaults]);
  const people = sharingFriendNames([...active]);
  sheet(
    '共享餐单',
    `<p class="mealCreationDate">${E(dateLabel12(k))}</p>
    <div id="mealInviteCodeSection">${mealInviteCodeMarkup(k, resources.inviteCodes?.[k])}</div>
    <p class="quiet12">邀请码和共享设置用于本地演示。</p>
    <h3 class="mealShareMembersTitle">共享给</h3>
    ${defaults.length ? '<p class="quiet12">已预选默认共享的搭子，可为这餐调整。</p>' : ''}
    ${card(people.map((name) => `<label class="listrow"><input type="checkbox" class="ck mealInviteMember" value="${E(name)}" ${active.has(name) ? 'checked' : ''}>${dinerLabel(name)}</label>`).join(''))}
    ${btn('保存共享设置', 'saveMealInvitation:' + k, 'light')}`,
  );
}

function generateMealInviteCode(k) {
  const section = $('#mealInviteCodeSection');
  if (!section) return;
  const resources = store12();
  const codes = (resources.inviteCodes ??= {});
  if (!codes[k]) {
    const used = new Set(Object.values(codes));
    let code;
    do {
      const bytes = crypto.getRandomValues(new Uint8Array(4));
      code = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
    } while (used.has(code));
    codes[k] = code;
    if (!persist()) {
      delete codes[k];
      return toast('邀请码还没有保存');
    }
  }
  section.innerHTML = mealInviteCodeMarkup(k, codes[k]);
  $('#mealInviteCode').focus();
}

function saveMealInvitation(k, roles = {}, cook = '我') {
  const resources = store12();
  const existingRoom = resources.rooms[k];
  const previousMembers = existingRoom?.members;
  const previousShare = resources.shared[k];
  const members = Array.from(
    document.querySelectorAll('.mealInviteMember:checked'),
    (input) => input.value,
  );
  const oldPermissions = db.permissions?.[k],
    p = db.plans[k],
    oldCook = p?.cook;
  if (!p) return;
  (db.permissions ??= {})[k] = roles;
  p.cook = cook;
  resources.shared[k] = members;
  if (members.length || existingRoom) newRoom12(k).members = [...members];
  if (!persist()) {
    db.permissions[k] = oldPermissions;
    p.cook = oldCook;
    if (previousShare) resources.shared[k] = previousShare;
    else delete resources.shared[k];
    if (existingRoom) existingRoom.members = previousMembers;
    else delete resources.rooms[k];
    return toast('共享设置还没有保存');
  }
  render(true);
  toast(members.length ? '共享设置已保存' : '已设为仅自己可见');
}

function showPhotoMealCreation(session) {
  $('.view').innerHTML = `<article class="meal16 mealCreation">
    ${mealTitle16(dateLabel12(session.k), '图片创建')}
    ${tableNameField(session)}
    <section class="mealBand16">
      ${session.photo ? `<img class="mealPhotoSample" src="${E(session.photo.url || plate5)}" alt="这顿饭的照片">` : ''}
      ${
        session.photo
          ? `<h2>确认菜名</h2><p class="mealMuted16" role="status">${E(session.photoStatus)}</p>
          ${label('识别结果（每行一道，可修改）', `<textarea id="mealPhotoFoods" rows="4" placeholder="例如番茄炒蛋、米饭">${E(session.foods)}</textarea>`)}`
          : '<h2>拍下这餐</h2><p class="mealMuted16">确认菜名后，照片会保存到这份餐单的资源库。</p>'
      }
      <div class="reviewActions16">
        ${textAct16(session.photo ? '重拍或换图' : '拍照或选图', 'mealPhotoFinder', 'plus')}
      </div>
    </section>
  </article>`;
  if (session.photo && !session.recognizing)
    $('.reviewActions16')?.insertAdjacentHTML(
      'beforebegin',
      '<label class="listrow"><input class="ck" type="checkbox" id="photoDone">已经吃过，记入回忆</label>',
    );
  mealBar16(session.photo && !session.recognizing ? '创建餐单' : '', 'savePhotoMeal');
}

function photoSignature(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 12;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      try {
        ctx.drawImage(img, 0, 0, 12, 12);
        resolve(ctx.getImageData(0, 0, 12, 12).data);
      } catch (error) {
        reject(error);
      }
    };
    img.onerror = reject;
    img.src = src;
  });
}

async function identifyDemoMealPhoto(photo) {
  if (!photo.url) return '番茄炒蛋';
  const signature = await photoSignature(photo.url);
  // 预计算示例缩略图的颜色，避免离线页面读取本地图片时污染画布。
  const examples = [
    [await photoSignature(plate5), '番茄炒蛋'],
    [
      Uint8Array.from(
        atob(
          'jWZP/3xZR/9kRjn/YEIz/2NBLf9gOyf/WjYg/1MxHv9SMBv/UjAa/1EvGv9FKhn/fVxM/3VUQ/9nSTr/aUg2/1w/K/9QNSP/TTIe/0cvH/9OMSD/VTUg/1ExHf9JKhj/hmNP/39cRv9OPC3/Jh4R/ysjEf86MRX/Qzgc/z8zIf8xJRb/Py0f/040Iv9GKxr/cVZG/zwsHP85LRj/gXFN/5iJUv+Fgi7/r59h/7ulcP+BckH/UkYt/0w8K/9JMSH/TDko/1hJMf+qlm3/vqlv/6ucU/+po13/qaJZ/7GhOP+gkTv/e3Au/2RUMP9cRjX/Rzcg/3pnQ/+4olz/m5ky/5aQNP9/gST/kI8l/6GVI/+3o2b/kHoi/3tsJv9rVD3/V0Mr/29jK/+yoF7/sp9B/6yiU/+WkUj/nZI2/5+ORP/Dq3D/sZdp/5eGZf9aSDf/Y0s8/1dFJf+Xg1T/wayC/42DPP+mm0n/qJc//5l/JP+Wf0L/dGMr/2BPN/86JRf/a1JF/1dBMv9TQCr/gnBG/5uHQP+smUX/mYMv/72nev+UfFv/TTsn/yscEf8tGw7/c1RD/2lLPf9cPy7/PigX/z0qFv9FMxj/OywV/zMlFv8jFw3/IhUL/ygYDP8pGQ3/dFRB/3BPPP9pRzP/TzMh/zEcEf8nFgr/HxMJ/yMTCf8mFgr/KhgL/yoZC/8oGQ3/ZUk5/2RIN/9lRTL/VDcl/0osGP84IBD/LBkM/y4aDf8vGw3/LRoN/ykYDf8nFw3/',
        ),
        (c) => c.charCodeAt(0),
      ),
      '白菜豆腐汤',
    ],
    [
      Uint8Array.from(
        atob(
          'eFE6/21JNP9iRDL/WTsq/2A8Jv9ZOCb/WjYh/1o2Iv9dOSP/UzAc/08wHP9TMRz/kGJE/3pUPP9kRjj/dVQ//39gSP+CaFH/hm5X/4JnUf91Uzz/VzUf/1UxG/9MLBn/flY9/4FeR/+PeWD/lXxc/6SIYv+riV//oIRd/7GVbf++qIr/rJV9/2ZHMf9VMhv/flxF/5R7Xv+jhl//elop/3ZOHf/Ehz3/qnAa/45ZFf+XYiT/pnhH/7aii/9gQy7/k3xj/5Z8VP9xTSD/qHY5/6qBM/9oVhT/Y0sR/4RZGv94RQ3/mWU4/5h2U/+MeGX/o4pr/41oOv+KZS//tnw3/25XHf9zZxL/XD0L/5tnMv+WXy7/ZTwV/4lmP/+voZL/qpN0/6x8Rv+4eTz/volL/7WEQv96VA3/XDsP/4RMEP9kQRn/SygK/6uFWP+sn5L/lXtl/7aUav+0ej7/iU4Q/5JfHv+gcEL/j1Ye/4FQGv82Jgj/gFAO/8++p/9tWkv/Z0o4/6SLcv+ac0n/mmg8/55kNf90Sib/XTgY/0klCf+SZi//0r+m/5mMff8zIRT/YkIu/2ZGMf98ZE//sp2F/6+Tdv+gg2X/s5Vx/8mxk/+2ppP/Xk9B/ysbEP81IBD/XT4s/2tGLf9VNyb/Qioa/z0uIv9IOi7/Sjos/z8sG/8rGQ3/LRkM/y0cD/83Ihb/WDoo/1w8Kf9TNib/Wzgj/0ctHf8+Jhj/PSUU/0MmEv8+JBL/RCgW/zwmGP8+Jhb/',
        ),
        (c) => c.charCodeAt(0),
      ),
      '葱油鸡腿饭',
    ],
  ];
  for (const [sample, name] of examples) {
    let difference = 0;
    for (let i = 0; i < signature.length; i += 4) {
      difference +=
        Math.abs(signature[i] - sample[i]) +
        Math.abs(signature[i + 1] - sample[i + 1]) +
        Math.abs(signature[i + 2] - sample[i + 2]);
    }
    if (difference / (12 * 12 * 3) < 10) return name;
  }
  return '';
}

async function identifyMealPhoto(photo) {
  const demo = await identifyDemoMealPhoto(photo);
  return demo ? [demo] : identifyPhotoNames(photo.url, '识别图片中清楚可见的每道菜或食物。');
}

async function identifyPhotoNames(src, instruction) {
  const vision = globalThis.LanguageModel;
  const options = {
    expectedInputs: [{ type: 'image' }, { type: 'text' }],
    expectedOutputs: [{ type: 'text', languages: ['zh'] }],
  };
  if (!vision || (await vision.availability(options)) !== 'available') return [];
  const model = await vision.create(options);
  try {
    const image = await (await fetch(src)).blob();
    const answer = await model.prompt(
      [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              value: instruction + '只返回中文名称的 JSON 数组。看不清时返回空数组。',
            },
            { type: 'image', value: image },
          ],
        },
      ],
      { signal: AbortSignal.timeout(10000) },
    );
    const names = JSON.parse(answer.trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
    return Array.isArray(names)
      ? names.filter((name) => typeof name === 'string').slice(0, 20)
      : [];
  } finally {
    model.destroy();
  }
}

async function confirmMealPhoto(capture) {
  const session = mealCreation;
  const photo = capture.media;
  dismiss5(false);
  session.photo = photo;
  session.foods = '';
  session.recognizing = true;
  session.photoStatus = '正在识别照片…';
  render(true);
  const allowed = canUseAI('菜品识别', true);
  const results = allowed ? await identifyMealPhoto(photo).catch(() => []) : [];
  if (mealCreation !== session || session.photo !== photo || page !== 'mealPhotoCreate') return;
  session.recognizing = false;
  if (results.length) chargeAI('菜品识别');
  session.foods = results.join('\n');
  session.photoStatus = results.length
    ? '请核对识别结果，可增删菜名。'
    : allowed
      ? '没有识别到菜名，可直接补记。'
      : '体验已用完，可手动填写。';
  render(true);
}

async function savePhotoMeal(session) {
  if (!session.photo || session.recognizing || session.saving) return;
  const foods = splitMealNames($('#mealPhotoFoods').value);
  const eaten = $('#photoDone')?.checked;
  if (!foods.length && !eaten) return toast('请填菜名，或勾选已吃过');
  const photo = session.photo;
  const records = foods.map((name) => db.recipes.find((r) => r.saved && r.name === name));
  const plan = {
    ...(db.plans[session.k] || p0()),
    mealName: session.mealName,
    tableGuests: session.tableGuests,
    people: session.people,
    serves: session.serves,
    ids: records.filter(Boolean).map((r) => r.id),
    extra: foods.filter((_, i) => !records[i]),
  };
  session.saving = true;
  $('[data-do="savePhotoMeal"]').disabled = true;
  try {
    const asset = await prepareLocalAsset12('photo', photo);
    if (mealCreation !== session || page !== 'mealPhotoCreate') return releaseLocalAsset12(asset);
    if (eaten) {
      const record = {
        id: next12(),
        planKey: session.k,
        ids: plan.ids,
        extra: plan.extra,
        name: foods.join('、') || '餐照',
        time: dateLabel12(session.k),
        people: plan.people,
        serves: plan.serves,
        kind: '在家做',
      };
      plan.done = record.id;
      db.records.unshift(record);
    }
    if (!commitMealPlan(session.k, plan, [], asset)) {
      if (eaten) db.records.shift();
      await releaseLocalAsset12(asset);
      return;
    }
    expandedMealKey = session.k;
    back();
    toast('餐单已创建，照片已保存到资源库');
  } catch {
    toast('照片还没有保存，请再试一次');
  } finally {
    session.saving = false;
    const save = $('[data-do="savePhotoMeal"]');
    if (save) save.disabled = false;
  }
}

const renderBeforeCreation = render;
render = function (keep = false) {
  renderBeforeCreation(keep);
  if (page === 'mealSmartCreate' && mealCreation) smartMealMarkup(mealCreation);
  else if (page === 'mealPhotoCreate' && mealCreation) showPhotoMealCreation(mealCreation);
  else mealCreation = null;
};

const paintBeforeMealCreation = paintCap5;
paintCap5 = function () {
  paintBeforeMealCreation();
  if (!capture5?.mealCreatePhoto) return;
  if (capture5.view === 'finder') {
    const controls = $('.captureControls5 > div');
    controls?.insertAdjacentHTML(
      'beforeend',
      '<button class="capAux5" data-do="mealActualCamera" aria-label="打开相机">' +
        recipeIcon('camera') +
        '<small>拍照</small></button>',
    );
    $('.capShutter5')?.setAttribute('aria-label', '使用示例照片');
    const hint = $('.captureControls5 p');
    if (hint && !capture5.error) hint.textContent = '拍照、选图，或轻点快门试用示例';
  }
  if (capture5.view === 'review') {
    $('.capActions5 [data-do="capSave"]').textContent = '识别照片';
    $('.localCap5')?.remove();
  }
};

const handleBeforeCreation = handle;
handle = function (action, value) {
  switch (action) {
    case 'createMeal':
      return openMealCreation(value);
    case 'mealCreationMode':
      return startMealCreation(value);
    case 'shareMeal':
      return shareMeal(value);
    case 'generateMealInviteCode':
      return generateMealInviteCode(value);
    case 'saveMealInvitation':
      return saveMealInvitation(value);
    case 'mealLibrary':
      reviewKey16 = value;
      return set('mealReview16');
    case 'suggestSmartMeal':
      if (page === 'mealSmartCreate') return suggestSmartMeal(mealCreation);
      return;
    case 'saveSmartMeal':
      if (page === 'mealSmartCreate') return saveSmartMeal(mealCreation);
      return;
    case 'mealPhotoFinder':
      if (page !== 'mealPhotoCreate' || mealCreation.saving) return;
      if ($('#mealPhotoFoods')) mealCreation.foods = $('#mealPhotoFoods').value;
      openRoomCapture12('photo', mealCreation.k, 2);
      capture5.mealCreatePhoto = true;
      return paintCap5();
    case 'mealActualCamera': {
      const picker = $('#capFiles5');
      picker.setAttribute('capture', 'environment');
      picker.click();
      picker.removeAttribute('capture');
      return;
    }
    case 'savePhotoMeal':
      if (page === 'mealPhotoCreate') return savePhotoMeal(mealCreation);
      return;
    case 'capSave':
      if (capture5?.mealCreatePhoto && capture5.media?.kind === 'photo')
        return confirmMealPhoto(capture5);
      break;
  }
  return handleBeforeCreation(action, value);
};

document.addEventListener('input', (event) => {
  if (page !== 'mealSmartCreate' || !mealCreation) return;
  const input = event.target;
  if (input.dataset.smartChoice !== undefined) {
    mealCreation.suggestions[+input.dataset.smartChoice].selected = input.checked;
    return;
  }
  if (!mealCreation.suggestions || !input.matches('[data-smart-diner], [id^="smartMeal"]')) return;
  syncSmartMeal(mealCreation);
  mealCreation.suggestions = null;
  $('#smartMealResult')?.remove();
  mealBar16('生成搭配', 'suggestSmartMeal');
});
