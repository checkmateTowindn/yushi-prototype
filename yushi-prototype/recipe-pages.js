// 食谱新建、编辑与详情
/* Lucide icons, https://lucide.dev
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const recipeIconShapes = {
  'image-plus':
    '<path d="M16 5h6" /><path d="M19 2v6" /><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /><circle cx="9" cy="9" r="2" />',
  camera:
    '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /><circle cx="12" cy="13" r="3" />',
  'bookmark-plus':
    '<path d="M12 7v6" /><path d="M15 10H9" /><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />',
  'calendar-plus':
    '<path d="M16 18h6" /><path d="M16 2v3" /><path d="M19 15v6" /><path d="M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3" /><path d="M3 9h18" /><path d="M8 2v3" />',
  'shopping-basket':
    '<path d="m15 11-1 9" /><path d="m19 11-4-7" /><path d="M2 11h20" /><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" /><path d="M4.5 15.5h15" /><path d="m5 11 4-7" /><path d="m9 11 1 9" />',
  pin: '<path d="M12 17v5" /><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />',
  share:
    '<path d="M12 2v13" /><path d="m16 6-4-4-4 4" /><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />',
  'user-plus':
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6m-3-3h6" />',
  'circle-check': '<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />',
};

const recipeNutritionFields = [
  ['energy', '热量', '千卡'],
  ['protein', '蛋白质', '克'],
  ['fat', '脂肪', '克'],
  ['carbs', '碳水化合物', '克'],
];
const recipeInfoFields = {
  servings: { label: '份数', unit: '人份', min: 1 },
  prepTime: { label: '准备时间', unit: '分钟', min: 0 },
  cookTime: { label: '烹饪时间', unit: '分钟', min: 0 },
};
names.recipeInfo = '基本信息';
const recipePhotoLimit = 5;
let recipePhotoJob = null;

function recipeIcon(name) {
  return (
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + recipeIconShapes[name] + '</svg>'
  );
}

function recipeHeader(r) {
  if (page === 'draft') {
    return `<button type="button" class="recipePill" data-do="back">取消</button>
      <button type="button" class="recipePill" data-do="savedraft"${draft?.name.trim() && recipePhotoJob !== draft ? '' : ' disabled'}>保存</button>`;
  }
  if (page === 'recipeInfo') {
    return `<button type="button" class="recipePill recipeRound" data-do="back" aria-label="返回食谱编辑">${svg('back')}</button>`;
  }
  const more = r.saved ? '食谱选项' : '更多食谱操作';
  return `<button type="button" class="recipePill recipeRound" data-do="back" aria-label="返回">${svg('back')}</button>
    <div class="recipeHeaderActions">
      <button type="button" data-do="editrecipe">编辑</button>
      <button type="button" data-do="recipeMore" aria-label="${more}">${svg('more')}</button>
    </div>`;
}

function recipeEditorBody() {
  if (!draft) return '';
  const pictures = draft.photos ?? [];
  const addPicture =
    pictures.length < recipePhotoLimit
      ? `<button type="button" class="recipeAddPhoto" data-do="chooseRecipePhotos"${recipePhotoJob === draft ? ' disabled' : ''}>
        ${recipeIcon('image-plus')}<strong>添加照片</strong><small>还可添加 ${recipePhotoLimit - pictures.length} 张</small>
      </button>`
      : '';
  const fields = [
    ['cat', '食谱夹', draft.cat || '未分类'],
    [
      'info',
      '基本信息',
      [draft.servings ? draft.servings + ' 人份' : '', draft.time ? draft.time + ' 分钟' : '']
        .filter(Boolean)
        .join(' · '),
    ],
    [
      'nutrition',
      '营养信息',
      recipeNutritionFields.some(([key]) => draft.nutrition?.[key] != null) ? '已填写' : '',
    ],
    ['tags', '标签', draft.tags?.join('、') || ''],
  ];
  return `<div class="recipeEditor">
    <div class="recipeTitleField"><input id="recipeName" aria-label="食谱标题" placeholder="菜名" value="${E(draft.name)}" maxlength="100"></div>
    <section class="recipeEditorPhotos" aria-labelledby="recipePhotosHeading">
      <h2 id="recipePhotosHeading">图片</h2>
      <div class="recipePhotoStrip">
        ${pictures
          .map(
            (src, i) => `<div class="recipePhotoThumb">
          <img src="${E(src)}" alt="食谱照片 ${i + 1}">
          <button type="button" data-do="removeRecipePhoto:${i}" aria-label="移除照片 ${i + 1}">${cross5}</button>
        </div>`,
          )
          .join('')}
        ${addPicture}
      </div>
      <input id="recipePhotos" type="file" accept="image/*" multiple hidden>
    </section>
    <div class="recipeFields">${fields
      .map(
        ([key, title, value]) => `<button type="button" data-do="recipeField:${key}">
      <span>${title}</span><span class="recipeFieldValue">${E(value)}</span>${svg('next')}
    </button>`,
      )
      .join('')}</div>
    <section class="recipeEditorSection">
      <h2>食材</h2>
      <div id="recipeIngredients">
        ${draft.items
          .map(
            ([name, quantity, unit], i) => `<div class="recipeIngredientEdit" data-ingredient>
          <input class="recipeIngredientName" aria-label="食材 ${i + 1}" placeholder="食材名称" value="${E(name)}">
          <input class="recipeIngredientQuantity" type="number" inputmode="decimal" min="0" step="any" aria-label="食材 ${i + 1} 用量" placeholder="用量" value="${E(quantity)}">
          <input class="recipeIngredientUnit" aria-label="食材 ${i + 1} 单位" placeholder="单位" value="${E(unit)}">
          <button type="button" class="recipeRemove" data-do="removeRecipeIngredient:${i}" aria-label="移除食材 ${i + 1}">${cross5}</button>
        </div>`,
          )
          .join('')}
      </div>
      <button type="button" class="recipeAddRow" data-do="addRecipeIngredient">${svg('plus')}添加食材</button>
    </section>
    <section class="recipeEditorSection">
      <h2>做法</h2>
      <div id="recipeSteps">
        ${draft.steps
          .map(
            (step, i) => `<div class="recipeStepEdit">
          <span aria-hidden="true">${i + 1}</span>
          <textarea data-recipe-step aria-label="步骤 ${i + 1}" placeholder="写下这一步的做法" rows="2">${E(step)}</textarea>
          <button type="button" class="recipeRemove" data-do="removeRecipeStep:${i}" aria-label="移除步骤 ${i + 1}">${cross5}</button>
        </div>`,
          )
          .join('')}
      </div>
      <button type="button" class="recipeAddRow" data-do="addRecipeStep">${svg('plus')}添加步骤</button>
    </section>
  </div>`;
}

function readRecipeDraft() {
  if (page !== 'draft' || !draft || !$('#recipeName')) return;
  draft.name = $('#recipeName').value;
  draft.items = Array.from(document.querySelectorAll('[data-ingredient]'), (row, i) => {
    const [name, quantity, unit] = row.querySelectorAll('input');
    return [
      name.value.trim(),
      quantity.valueAsNumber > 0 ? quantity.valueAsNumber : null,
      unit.value.trim(),
      draft.items[i][3],
    ];
  });
  draft.steps = Array.from(document.querySelectorAll('[data-recipe-step]'), (step) => step.value);
}

function openRecipeEditor(r, steps = r.steps) {
  draft = { ...r, steps, editingId: r.id };
  set('draft');
}

function saveRecipeDraft() {
  readRecipeDraft();
  if (!draft?.name.trim() || recipePhotoJob === draft) return;
  const { editingId, ...data } = draft;
  const previous = db.recipes;
  const recipe = {
    ...data,
    id: editingId || 'r' + Date.now(),
    name: data.name.trim(),
    items: data.items.filter(([name]) => name),
    steps: data.steps.map((step) => step.trim()).filter(Boolean),
    saved: true,
  };
  if (editingId) archiveRecipe(get(editingId));
  db.recipes = editingId
    ? previous.map((item) => (item.id === editingId ? recipe : item))
    : [recipe, ...previous];
  if (!persist()) {
    db.recipes = previous;
    return toast('本地存储空间不足，试试移除几张照片再保存');
  }
  draft = null;
  id = recipe.id;
  if (stack.at(-1)?.[0] === 'detail') back();
  else {
    // 用详情替换编辑页，返回时回到进入编辑器前的页面。
    page = 'detail';
    render();
  }
  toast('已保存食谱');
}

function recipeInfoValue(recipe, key) {
  if (key === 'servings' && !recipe.servings) return '添加份数';
  return (recipe[key] ?? 0) + ' ' + recipeInfoFields[key].unit;
}

function recipeInfoBody() {
  if (!draft) return '';
  return `<div class="recipeInfo">
    <section class="recipeFields" aria-label="基本信息">
      ${Object.entries(recipeInfoFields)
        .map(
          ([
            key,
            field,
          ]) => `<button type="button" data-do="recipeInfoNumber:${key}" aria-haspopup="dialog">
        <span>${field.label}</span><span class="recipeFieldValue">${E(recipeInfoValue(draft, key))}</span>${svg('next')}
      </button>`,
        )
        .join('')}
    </section>
    <section class="recipeInfoSources" aria-labelledby="recipeSourcesHeading">
      <h2 id="recipeSourcesHeading">食谱来源</h2>
      ${[0, 1, 2]
        .map((index) => {
          const title = '粘贴链接 ' + (index + 1);
          return `<input type="url" data-recipe-source aria-label="${title}" placeholder="${title}" value="${E(draft.sourceUrls?.[index])}" autocapitalize="off" spellcheck="false">`;
        })
        .join('')}
    </section>
  </div>`;
}

function openRecipeInfoNumber(key) {
  const { label: title, unit, min } = recipeInfoFields[key];
  sheet(
    title,
    `<form id="recipeInfoNumberForm" data-field="${key}" novalidate>
    ${label(title + '（' + unit + '）', `<input id="recipeInfoNumber" type="number" inputmode="numeric" min="${min}" step="1" value="${E(draft[key])}">`)}
    <button type="submit" class="btn">确定</button>
  </form>`,
  );
}

function saveRecipeInfoNumber(form) {
  const { field } = form.dataset;
  const control = $('#recipeInfoNumber');
  const { min } = recipeInfoFields[field];
  const value = control.value === '' && !control.validity.badInput ? null : control.valueAsNumber;
  if (value != null && (!Number.isSafeInteger(value) || value < min)) {
    control.setCustomValidity(min ? '份数须为正整数' : '分钟数须为非负整数');
    control.reportValidity();
    return;
  }
  if (value !== (draft[field] ?? null)) {
    draft[field] = value;
    if (field !== 'servings') draft.time = (draft.prepTime ?? 0) + (draft.cookTime ?? 0);
  }
  $('.overlay')?.remove();
  const row = $(`[data-do="recipeInfoNumber:${field}"]`);
  row.querySelector('.recipeFieldValue').textContent = recipeInfoValue(draft, field);
  row.focus();
}

function returnFromRecipeInfo() {
  const urls = [];
  for (const control of document.querySelectorAll('[data-recipe-source]')) {
    const value = control.value.trim();
    const url = recipeSourceUrl(value);
    control.setCustomValidity(
      value && !url ? '请输入完整的网页链接，以 http:// 或 https:// 开头' : '',
    );
    if (!control.reportValidity()) return;
    urls.push(url);
  }
  draft.sourceUrls = urls;
  back();
  $('[data-do="recipeField:info"]')?.focus();
}

function recipeFieldSheet(field) {
  readRecipeDraft();
  if (field === 'info') return set('recipeInfo');
  const fields = {
    cat: [
      '食谱夹',
      label(
        '食谱夹名称',
        input('recipeFolder', '例如家常菜', draft.cat === '未分类' ? '' : draft.cat),
      ),
    ],
    nutrition: [
      '营养信息',
      recipeNutritionFields
        .map(([key, title, unit]) =>
          label(
            title + '（' + unit + '）',
            `<input data-nutrition="${key}" type="number" min="0" step="any" inputmode="decimal" value="${E(draft.nutrition?.[key])}">`,
          ),
        )
        .join(''),
    ],
    tags: [
      '标签',
      label(
        '用顿号或逗号隔开',
        input('recipeTags', '例如家常、下饭', draft.tags?.join('、') || ''),
      ),
    ],
  };
  const [title, markup] = fields[field];
  sheet(title, markup + btn('完成', 'saveRecipeField:' + field));
}

function saveRecipeField(field) {
  if (field === 'cat') draft.cat = $('#recipeFolder').value.trim() || '未分类';
  if (field === 'nutrition') {
    draft.nutrition = Object.fromEntries(
      Array.from(document.querySelectorAll('[data-nutrition]'))
        .filter((item) => Number.isFinite(item.valueAsNumber) && item.valueAsNumber >= 0)
        .map((item) => [item.dataset.nutrition, item.valueAsNumber]),
    );
  }
  if (field === 'tags')
    draft.tags = [
      ...new Set(
        $('#recipeTags')
          .value.split(/[、，,]/)
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    ];
  render(true);
  $(`[data-do="recipeField:${field}"]`)?.focus();
}

async function readRecipePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 720 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.76);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function addRecipePhotos(inputNode) {
  const active = draft;
  if (!active || recipePhotoJob === active) return;
  const existing = active.photos ?? [];
  const files = Array.from(inputNode.files);
  inputNode.value = '';
  if (!files.length) return;
  recipePhotoJob = active;
  $('[data-do="chooseRecipePhotos"]').disabled = true;
  $('[data-do="savedraft"]').disabled = true;
  const results = await Promise.allSettled(
    files.slice(0, recipePhotoLimit - existing.length).map(readRecipePhoto),
  );
  if (recipePhotoJob === active) recipePhotoJob = null;
  if (draft !== active || (page !== 'draft' && page !== 'recipeInfo')) return;
  readRecipeDraft();
  active.photos = [
    ...existing,
    ...results.filter((result) => result.status === 'fulfilled').map((result) => result.value),
  ];
  if (page === 'recipeInfo') return;
  render(true);
  if (results.some((result) => result.status === 'rejected')) toast('有照片无法读取，请换一张试试');
  else if (files.length > results.length) toast('每份食谱最多添加 5 张照片');
}

function recipeIngredientText([name, quantity, unit]) {
  return [name, quantity, unit].filter((item) => item != null && item !== '').join(' ');
}

const recipeNoSugarStep = '出锅前尝味，不额外加糖。';

function showRecipeOptimization(recipe) {
  const preference = (db.members.find((member) => member.name === '我')?.pref || '').trim();
  const steps = recipe.steps.join('\n').trim();
  const title = '智能优化';
  if (!steps) return sheet(title, note('先添加一条做法，再查看优化建议。'));
  if (!preference)
    return sheet(title, note('在「我的 → 吃饭搭子 → 我的口味」填写常用口味后，可以查看对应建议。'));
  if (!preference.includes('不放糖'))
    return sheet(title, note('已记录「' + E(preference) + '」偏好，当前暂无匹配的优化建议。'));
  if (/不额外加糖|不另加糖|不再额外加糖/.test(steps))
    return sheet(title, note('做法已符合「不额外加糖」的偏好。'));

  const ingredients = recipe.items.map(recipeIngredientText).join('\n');
  if (/白糖|冰糖|红糖|砂糖|蜂蜜|放糖|加糖|糖\s+\d/.test(steps + '\n' + ingredients))
    return sheet(title, note('食谱含糖相关步骤或用量，请先核对食材与做法。'));

  sheet(
    title,
    note('根据你的「不放糖」偏好，建议在最后补一个步骤。') +
      '<p><strong>' +
      E(recipeNoSugarStep) +
      '</strong></p>' +
      btn('采用并编辑', 'recipeApplyOptimization'),
  );
}

function recipeDetailBody(r) {
  const photos = r.photos?.length
    ? r.photos
    : [recipePhoto5(r.exampleBase || r.id)].filter(Boolean);
  const actions = [
    ['calendar-plus', '餐单', 'where'],
    ['shopping-basket', '购物清单', 'recipeGroceries'],
    ['pin', r.pinned ? '已置顶' : '置顶', 'recipePin'],
    ['share', '分享', 'recipeShare'],
  ];
  const nutrition = recipeNutritionFields.filter(([key]) => r.nutrition?.[key] != null);
  const info = Object.keys(recipeInfoFields).filter((key) => r[key] != null);
  const sourceLinks = (r.sourceUrls || []).map(recipeSourceUrl).filter(Boolean);
  const legacyTotal = r.time && r.prepTime == null && r.cookTime == null;
  return `<article class="recipeDetail">
    <div class="recipeDetailCover">
      ${photos.length ? `<img class="recipeCoverImage" src="${E(photos[0])}" alt="${E(r.name)}">` : ''}
      <button type="button" class="recipePill recipeRound" data-do="recipeCoverPhoto" aria-label="添加食谱照片">${recipeIcon('camera')}</button>
    </div>
    <div class="recipeDetailPaper">
      <header class="recipeIdentity">
        <h1>${E(r.name)}</h1>
        <button type="button" class="recipePill recipeFolder" data-do="recipeDetailFolder">${recipeIcon('bookmark-plus')}${r.saved && r.cat && r.cat !== '未分类' ? E(r.cat) : '加入食谱夹'}</button>
        <div class="recipeQuickActions">
          ${actions.map(([icon, title, action]) => `<button type="button" data-do="${action}"${action === 'recipeGroceries' && !r.items.length ? ' disabled' : ''}${action === 'recipePin' ? ' aria-pressed="' + Boolean(r.pinned) + '"' : ''}><span>${recipeIcon(icon)}</span>${title}</button>`).join('')}
        </div>
      </header>
      <section class="recipeJournalSection" aria-label="烹饪记录">
        <div class="recipeJournal">
          <button type="button" class="recipePill recipeFullButton" data-do="recipeCooked" aria-pressed="${Boolean(r.cooked)}">${recipeIcon('circle-check')}${r.cooked ? '已标记做过' : '标记为做过'}</button>
          <div class="recipeStars" role="group" aria-label="食谱评分">
            ${[1, 2, 3, 4, 5].map((rating) => `<button type="button" data-do="recipeRating:${rating}" aria-label="${rating} 星" aria-pressed="${r.rating === rating}" class="${rating <= r.rating ? 'rated' : ''}">${recipeIcon('star')}</button>`).join('')}
          </div>
          <textarea id="recipeNote" aria-label="烹饪笔记" placeholder="添加笔记…" maxlength="2000" rows="1">${E(r.cookNote)}</textarea>
        </div>
      </section>
      <section class="recipeDetailSection">
        <h2>食材</h2>
        ${r.items.length ? `<ul>${r.items.map(([name, q, unit]) => `<li><span>${E(name)}</span><span>${q ? E([q, unit].filter(Boolean).join(' ')) : '用量待确认'}</span></li>`).join('')}</ul>` : ''}
        <button type="button" class="recipePill recipeFullButton" data-do="recipeDetailIngredient">${svg('plus')}添加食材</button>
      </section>
      <section class="recipeDetailSection">
        <h2>做法</h2>
        ${r.steps.length ? `<ol>${r.steps.map((step) => '<li>' + E(step) + '</li>').join('')}</ol>` : ''}
        <button type="button" class="recipePill recipeFullButton" data-do="recipeDetailStep">${svg('plus')}添加步骤</button>
      </section>
      ${
        nutrition.length ||
        info.length ||
        legacyTotal ||
        sourceLinks.length ||
        r.tags?.length ||
        r.kind?.includes('建议') ||
        (r.source && r.source !== '手动添加')
          ? `<section class="recipeDetailSection">
        <h2>基本信息</h2>
        ${info.map((key) => `<p>${recipeInfoFields[key].label} · ${E(recipeInfoValue(r, key))}</p>`).join('')}
        ${legacyTotal ? `<p>总用时 · ${E(r.time)} 分钟</p>` : ''}
        ${r.source && r.source !== '手动添加' ? `<p>来源 · ${E(r.source)}</p>` : ''}
        ${sourceLinks.length ? `<h3>食谱来源</h3><ul class="recipeSourceLinks">${sourceLinks.map((url) => `<li><a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(url)}</a></li>`).join('')}</ul>` : ''}
        ${r.kind?.includes('建议') ? '<p>这份做法由原型生成，请核对食材用量与步骤。</p>' : ''}
        ${r.tags?.length ? `<p>标签 · ${E(r.tags.join('、'))}</p>` : ''}
        ${nutrition.length ? `<h3>营养信息</h3><ul>${nutrition.map(([key, title, unit]) => `<li><span>${title}</span><span>${E(r.nutrition[key])} ${unit}</span></li>`).join('')}</ul>` : ''}
      </section>`
          : ''
      }
      ${
        photos.length > 1
          ? `<section class="recipeDetailSection"><h2>图片</h2><div class="recipePhotoStrip">${photos
              .slice(1)
              .map(
                (photo) =>
                  `<div class="recipePhotoThumb"><img src="${E(photo)}" alt="${E(r.name)}"></div>`,
              )
              .join('')}</div></section>`
          : ''
      }
    </div>
  </article>`;
}

function updateRecipeDetails(r, values) {
  const previous = Object.fromEntries(Object.keys(values).map((key) => [key, r[key]]));
  Object.assign(r, values);
  if (persist()) return true;
  Object.assign(r, previous);
  toast('本地存储空间不足，无法保存');
  return false;
}

const handleBeforeRecipePages = handle;
handle = function (action, value) {
  if (page === 'recipeInfo' && draft) {
    if (action === 'back') return returnFromRecipeInfo();
    if (action === 'recipeInfoNumber') return openRecipeInfoNumber(value);
  }
  if (page === 'draft' && draft) {
    const index = Number(value);
    switch (action) {
      case 'back':
        draft = null;
        return handleBeforeRecipePages(action, value);
      case 'chooseRecipePhotos':
        return $('#recipePhotos').click();
      case 'recipeField':
        return recipeFieldSheet(value);
      case 'saveRecipeField':
        return saveRecipeField(value);
      case 'removeRecipePhoto':
        if (recipePhotoJob === draft) return;
        readRecipeDraft();
        draft.photos = draft.photos.filter((_, i) => i !== index);
        return render(true);
      case 'addRecipeIngredient':
      case 'removeRecipeIngredient':
      case 'addRecipeStep':
      case 'removeRecipeStep':
        readRecipeDraft();
        if (action === 'addRecipeIngredient') draft.items.push(['', null, '', '其他']);
        if (action === 'removeRecipeIngredient') draft.items.splice(index, 1);
        if (action === 'addRecipeStep') draft.steps.push('');
        if (action === 'removeRecipeStep') draft.steps.splice(index, 1);
        render(true);
        if (action === 'addRecipeIngredient')
          $('#recipeIngredients [data-ingredient]:last-child input')?.focus();
        if (action === 'addRecipeStep')
          $('#recipeSteps .recipeStepEdit:last-child textarea')?.focus();
        return;
    }
  }
  if (page !== 'detail') return handleBeforeRecipePages(action, value);
  const r = get(id) || db.recipes[0];
  switch (action) {
    case 'recipeOptimize':
      return showRecipeOptimization(r);
    case 'recipeApplyOptimization':
      openRecipeEditor(r, [...r.steps, recipeNoSugarStep]);
      $('#recipeSteps .recipeStepEdit:last-child textarea')?.focus();
      return;
    case 'recipeCoverPhoto':
      openRecipeEditor(r);
      $('#recipePhotos').click();
      return;
    case 'recipeDetailIngredient':
    case 'recipeDetailStep':
      openRecipeEditor(r);
      return handle(action === 'recipeDetailIngredient' ? 'addRecipeIngredient' : 'addRecipeStep');
    case 'recipeDetailFolder':
      return sheet(
        '加入食谱夹',
        label(
          '食谱夹名称',
          input('detailRecipeFolder', '例如家常菜', r.cat === '未分类' ? '' : r.cat),
        ) + btn('保存', 'saveDetailRecipeFolder'),
      );
    case 'saveDetailRecipeFolder':
      if (
        updateRecipeDetails(r, {
          cat: $('#detailRecipeFolder').value.trim() || '未分类',
          saved: true,
        })
      )
        render(true);
      return;
    case 'recipeMore':
      return sheet(
        '食谱选项',
        btn(r.saved ? '从我的食谱移除' : '保存到我的食谱', 'recipeToggleSave', 'light'),
      );
    case 'recipeToggleSave':
      if (updateRecipeDetails(r, { saved: !r.saved })) render(true);
      return;
    case 'recipeCooked':
      if (updateRecipeDetails(r, { cooked: !r.cooked })) render(true);
      return;
    case 'recipeRating':
      if (updateRecipeDetails(r, { rating: r.rating === Number(value) ? 0 : Number(value) }))
        render(true);
      return;
    case 'recipePin':
      if (updateRecipeDetails(r, { pinned: !r.pinned, saved: true })) render(true);
      return;
    case 'recipeGroceries': {
      const before = db.manual;
      const additions = r.items.map(([name, quantity, unit]) => ({
        name,
        amount: quantity ? [quantity, unit].filter(Boolean).join(' ') : '待确认',
        done: false,
      }));
      db.manual = [
        ...before,
        ...additions.filter(
          (item) =>
            !before.some((x) => x.name === item.name && x.amount === item.amount && !x.done),
        ),
      ];
      if (!persist()) {
        db.manual = before;
        return toast('本地存储空间不足，无法保存购物清单');
      }
      shopMode = '本周';
      return toast('食材已加入购物清单');
    }
    case 'recipeShare': {
      const text = [
        r.name,
        ...(r.items.length ? ['', '食材', ...r.items.map(recipeIngredientText)] : []),
        ...(r.steps.length ? ['', '做法', ...r.steps.map((step, i) => i + 1 + '、' + step)] : []),
      ].join('\n');
      sheet(
        '分享食谱',
        label(
          '食谱文字',
          `<textarea id="recipeShareText" readonly rows="8">${E(text)}</textarea>`,
        ) + btn('复制文字', 'copyRecipeText'),
      );
      return;
    }
    case 'copyRecipeText': {
      const field = $('#recipeShareText');
      field.select();
      navigator.clipboard?.writeText(field.value).then(
        () => toast('已复制食谱'),
        () => toast('已选中文字，可以手动复制'),
      );
      if (!navigator.clipboard) toast('已选中文字，可以手动复制');
      return;
    }
  }
  return handleBeforeRecipePages(action, value);
};

document.addEventListener('input', (event) => {
  if (event.target.id === 'recipeName')
    $('[data-do="savedraft"]').disabled = !event.target.value.trim() || recipePhotoJob === draft;
  if (event.target.matches('[data-recipe-source], #recipeInfoNumber'))
    event.target.setCustomValidity('');
});
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'recipeInfoNumberForm') return;
  event.preventDefault();
  saveRecipeInfoNumber(event.target);
});
document.addEventListener('change', (event) => {
  if (event.target.id === 'recipePhotos') addRecipePhotos(event.target);
  if (event.target.id === 'recipeNote')
    updateRecipeDetails(get(id) || db.recipes[0], { cookNote: event.target.value.trim() });
});
