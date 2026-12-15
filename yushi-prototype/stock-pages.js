// 冰箱库存与照片录入
names.stockPhoto = '录入清单';

let photoStockDraft = null;

function pantryCategory(name) {
  for (const recipe of [...db.recipes, ...seedRecipes]) {
    const ingredient = recipe.items.find(([ingredientName]) => ingredientName === name);
    if (ingredient?.[3] && ingredient[3] !== '其他') return ingredient[3];
  }
  return '其他';
}

function pantryInventory() {
  const groups = new Map();
  db.pantry.forEach(([name, quantity, unit, category], index) => {
    const group = category && category !== '手边' ? category : pantryCategory(name);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(`<div class="listrow stockItem">
      <span class="grow"><strong>${E(name)}</strong><small>${E([db.pantry[index][4]?.place, db.pantry[index][4]?.expiry].filter(Boolean).join(' · '))}</small></span>
      <span class="stockQuantity">${quantity ? E(quantity) + ' ' + E(unit) : '有库存'}</span>
      <button type="button" class="stockEdit" data-do="panedit:${index}" aria-label="编辑${E(name)}">${icon8.manual}</button>
      <button type="button" class="dtext" data-do="consume:${index}">已消耗</button>
    </div>`);
  });
  if (!groups.size) return empty('冰箱里还没有食材');
  return Array.from(groups, ([title, rows]) => section(E(title)) + card(rows.join(''))).join('');
}

function recipeIngredientCandidates(name) {
  const recipe = seedRecipes.find((item) => item.name === name);
  return (
    recipe?.items.map(([ingredient, , unit]) => ({ name: ingredient, quantity: '', unit })) || []
  );
}

async function openPhotoStock() {
  const capture = capture5;
  if (capture?.view !== 'review' || capture.media?.kind !== 'photo' || capture.scope12) return;
  const photo = capture.media;
  const allowed = canUseAI('食材识别', true);
  const draft = {
    capture,
    target: 'pantry',
    rows: photo.sample
      ? recipeIngredientCandidates('番茄炒蛋')
      : [{ name: '', quantity: '', unit: '' }],
    status: photo.sample ? '这是示例食材，请核对后保存。' : '正在查看照片…',
    edited: false,
  };
  photoStockDraft = draft;
  dismiss5(false);
  set('stockPhoto');
  if (!allowed) {
    draft.rows = [{ name: '', quantity: '', unit: '' }];
    draft.status = '体验已用完，可手动录入';
    render();
    return;
  }
  if (photo.sample) {
    chargeAI('食材识别');
    return;
  }

  let candidates = [];
  try {
    const demo = await identifyDemoMealPhoto(photo);
    if (demo) candidates = recipeIngredientCandidates(demo);
    else {
      const names = await identifyPhotoNames(photo.url, '识别照片中清楚可见的食材。');
      candidates = [...new Set(names.map((name) => name.trim()).filter(Boolean))].map((name) => ({
        name,
        quantity: '',
        unit: '',
      }));
    }
  } catch {}
  if (photoStockDraft !== draft || page !== 'stockPhoto') return;
  draft.status = candidates.length
    ? '请核对照片中的食材和数量。'
    : '照片未识别出食材，可以手动填写。';
  if (draft.edited || !candidates.length) {
    $('#photoStockStatus').textContent = draft.status;
    return;
  }
  chargeAI('食材识别');
  draft.rows = candidates;
  render(true);
}

function renderPhotoStock(draft) {
  $('.view').innerHTML = `<article class="photoStock">
    <div class="photoStockHeader">
      <img src="${E(draft.capture.media.url || plate5)}" alt="用于录入的照片">
      <p id="photoStockStatus" role="status">${E(draft.status)}</p>
    </div>
    <div class="stockTabs" role="group" aria-label="保存到">
      <button type="button" aria-pressed="${draft.target === 'pantry'}" data-do="photoStockTarget:pantry">存到冰箱</button>
      <button type="button" aria-pressed="${draft.target === 'buy'}" data-do="photoStockTarget:buy">加入待购</button>
    </div>
    <section aria-label="食材">
      ${draft.rows
        .map(
          (item, index) => `<div class="photoStockRow" data-photo-stock-row>
        <input type="text" placeholder="食材名" aria-label="食材 ${index + 1}" value="${E(item.name)}">
        <input type="number" inputmode="decimal" step="any" min="0" placeholder="数量" aria-label="第 ${index + 1} 项数量" value="${E(item.quantity)}">
        <input type="text" placeholder="单位" aria-label="第 ${index + 1} 项单位" value="${E(item.unit)}">
        <button type="button" class="stockEdit" aria-label="移除第 ${index + 1} 项" data-do="photoStockRemove:${index}">${cross5}</button>
      </div>`,
        )
        .join('')}
      ${textAct16('添加一项', 'photoStockAdd', 'plus')}
    </section>
  </article>`;
  mealBar16(draft.target === 'pantry' ? '存入冰箱' : '加入待购', 'photoStockSave');
}

function readPhotoStockRows() {
  return Array.from(document.querySelectorAll('[data-photo-stock-row]'), (row) => {
    const [name, quantity, unit] = row.querySelectorAll('input');
    return { name: name.value.trim(), quantity: quantity.value, unit: unit.value.trim() };
  });
}

function savePhotoStock(draft) {
  draft.rows = readPhotoStockRows();
  const rows = draft.rows.filter((item) => item.name || item.quantity || item.unit);
  if (!rows.length || rows.some((item) => !item.name)) return toast('请填写食材名');
  const pantry = draft.target === 'pantry';
  for (const item of rows) {
    const hasQuantity = item.quantity !== '';
    if (
      (pantry || hasQuantity) &&
      (!hasQuantity ||
        !item.unit ||
        !(Number(item.quantity) > 0) ||
        !Number.isFinite(Number(item.quantity)))
    )
      return toast('请填写大于 0 的数量和单位');
  }

  const previousPantry = db.pantry;
  const previousManual = db.manual;
  if (pantry) {
    const inventory = previousPantry.map((item) => [...item]);
    for (const { name, quantity, unit } of rows) {
      const match = inventory.find((item) => item[0] === name && item[2] === unit);
      if (match) {
        const total = Number(match[1]) + Number(quantity);
        if (!Number.isFinite(total)) return toast('食材数量超出可保存的范围');
        match[1] = Number(total.toPrecision(15));
      } else {
        inventory.push([name, Number(quantity), unit, pantryCategory(name)]);
      }
    }
    db.pantry = inventory;
  } else {
    db.manual = [...previousManual];
    for (const { name, quantity, unit } of rows) {
      const amount = quantity ? quantity + ' ' + unit : '待确认';
      if (!db.manual.some((item) => !item.done && item.name === name && item.amount === amount))
        db.manual.push({ name, amount, done: false });
    }
  }
  if (!persist()) {
    db.pantry = previousPantry;
    db.manual = previousManual;
    return toast('本地存储不足，食材还没有保存');
  }
  shopView = draft.target;
  shopMode = '本周';
  root('shop');
  toast(pantry ? '已存入冰箱' : '已加入待购');
}

const renderBeforePhotoStock = render;
render = function (keep = false) {
  renderBeforePhotoStock(keep);
  if (page === 'stockPhoto' && photoStockDraft) renderPhotoStock(photoStockDraft);
  else photoStockDraft = null;
};

const handleBeforePhotoStock = handle;
handle = function (action, value) {
  if (action === 'capStock') return openPhotoStock();
  if (page !== 'stockPhoto' || !photoStockDraft) return handleBeforePhotoStock(action, value);
  const draft = photoStockDraft;
  if (action === 'back') {
    back();
    capture5 = draft.capture;
    capture5.lastFocus = $('[data-do="v3Global"]');
    return paintCap5();
  }
  if (action === 'photoStockSave') return savePhotoStock(draft);
  if (
    action === 'photoStockTarget' ||
    action === 'photoStockAdd' ||
    action === 'photoStockRemove'
  ) {
    draft.rows = readPhotoStockRows();
    if (action === 'photoStockTarget') draft.target = value;
    if (action === 'photoStockAdd') draft.rows.push({ name: '', quantity: '', unit: '' });
    if (action === 'photoStockRemove') draft.rows.splice(+value, 1);
    draft.edited = true;
    render(true);
    if (action === 'photoStockAdd') {
      $('[data-photo-stock-row]:last-child input')?.focus();
    }
    return;
  }
  return handleBeforePhotoStock(action, value);
};

document.addEventListener('input', (event) => {
  if (photoStockDraft && event.target.closest('[data-photo-stock-row]'))
    photoStockDraft.edited = true;
});
