// 个人素材库只索引当前可见的原片和已保存成片，不复制文件或沿用另一餐的权限。
function libraryAssets() {
  const { photos, rooms, clips } = store12();
  const items = new Map();
  function collect(asset, k) {
    if (!asset) return;
    const linked = k && !db.plans[k]?.cancelled;
    if (!linked && asset.owner !== '我') return;
    if (!items.has(asset.id))
      items.set(asset.id, {
        asset,
        type: asset.film ? '成片' : asset.kind === 'photo' ? '照片' : '视频',
        meals: new Set(),
      });
    if (linked) items.get(asset.id).meals.add(k);
  }
  for (const k of Object.keys(photos)) for (const photo of photos12(k)) collect(photo, k);
  for (const [k, room] of Object.entries(rooms)) {
    for (const { id } of onRoomLinks12(room, k)) collect(videoFor12(id), k);
    for (const film of mealFilms12(k)) collect(film, k);
  }
  for (const c of Object.values(clips)) {
    if (c.owner !== '我' || items.has(c.id) || (c.film && tagged12(c.mealKey)?.surprise)) continue;
    collect(videoFor12(c.id), c.film ? c.mealKey : null);
  }
  return items;
}

function libraryCount() {
  const n = libraryAssets().size;
  return n ? '<span class="shelfCount13">' + n + ' 项</span>' : '';
}

function mediaDestinations(d) {
  const groups = new Map(slotList().map((s) => [s, [key(d, s)]]));
  const { photos, rooms } = store12();
  const keys = new Set([...Object.keys(db.plans), ...Object.keys(photos), ...Object.keys(rooms)]);
  for (const k of keys) {
    const [date, s] = splitKey(k);
    if (+date !== d || !s || groups.has(s)) continue;
    const base = s.replace(/ · \d+$/, '');
    if (!groups.has(base)) groups.set(base, []);
    groups.get(base).push(k);
  }
  return [...groups.values()].flat().filter((k) => !db.plans[k]?.cancelled);
}
function mediaAudience(asset, k) {
  const room = tagged12(k);
  const names = asset.kind === 'photo' ? store12().shared[k] : room?.members;
  if (!names?.length) return asset.film && room?.surprise ? '揭晓后可回看' : '仅自己可见';
  const hidden = db.plans[k]?.mealSurprise || (asset.kind === 'video' && room?.surprise);
  return (hidden ? '揭晓后，' : '') + names.map(dinerDisplayName).join('、') + '也能看见';
}

function mediaLibraryFlow({ act }) {
  const filters = ['全部', '照片', '视频', '成片', '未关联'];
  let filter = '全部',
    scrollTop = 0;
  const captureDay = (c) => dayOf(new Date(c.at || Date.now()));
  const shortDate = (d) => {
    const year = calendarDate(d).getFullYear();
    return (year === new Date().getFullYear() ? '' : year + '年') + dayText(d).replaceAll(' ', '');
  };
  const mealLabel = (k) => {
    const [d, s] = splitKey(k);
    return shortDate(+d) + ' · ' + s;
  };
  const find = (id) => page === 'library12' && libraryAssets().get(id);
  function thumbnail({ asset, type, meals }) {
    const own = asset.owner === '我';
    const src = E(source12(asset));
    const video = asset.kind === 'video';
    const image =
      video && !asset.sample
        ? `<video src="${src}#t=0.1" muted playsinline preload="metadata"></video>`
        : `<img loading="lazy" alt="" src="${video ? wok5 : src}">`;
    const text = asset.stepIndex != null ? '第 ' + (asset.stepIndex + 1) + ' 步' : type;
    const author = own ? '' : E(dinerDisplayName(asset.owner)) + ' · ';
    const links = [...meals]
      .map((k) =>
        act(
          'libraryMeal:' + k,
          `<span>${E(mealLabel(k))}</span>${svg('next')}`,
          'albumMeal',
          '打开' + mealLabel(k) + '资源库',
        ),
      )
      .join('');
    return `<article class="albumItem">
      ${act(
        'libraryPreview:' + asset.id,
        image +
          `<span class="albumType">${video ? '▶ ' : ''}${text}</span>` +
          `<span class="albumTime">${author}${time14(asset)}</span>`,
        'albumThumb',
        (video ? '播放' : '查看') +
          dinerDisplayName(asset.owner) +
          '的' +
          type +
          ' ' +
          time14(asset),
      )}
      <div class="albumLinks">${links || '<span>未关联</span>'}</div>
      ${own ? act('attachLibrary12:' + asset.id, svg('plus') + '添加到餐单', 'albumAdd') : ''}
    </article>`;
  }
  function draw() {
    const all = [...libraryAssets().values()].sort((a, b) => b.asset.at - a.asset.at);
    const groups = new Map();
    for (const item of all) {
      if (filter === '未关联' ? item.meals.size : filter !== '全部' && filter !== item.type)
        continue;
      const d = captureDay(item.asset);
      if (!groups.has(d)) groups.set(d, []);
      groups.get(d).push(item);
    }
    const tabs = filters.map((t) => act('libraryFilter:' + t, t, '', '', filter === t)).join('');
    const sections = [...groups]
      .map(
        ([d, entries]) =>
          `<section class="albumDay"><h2>${d === dayOf() ? '今天 · ' : ''}${shortDate(d)}
        <small>${entries.length} 项</small></h2>
        <div class="albumGrid">${entries.map(thumbnail).join('')}</div>
      </section>`,
      )
      .join('');
    const empty = !all.length
      ? '还没有素材'
      : filter === '未关联'
        ? '素材都已关联餐单'
        : '还没有' + filter;
    $('.top > :last-child').outerHTML = act('libraryCamera', '', 'albumCamera', '拍一下');
    view().innerHTML =
      `<nav class="albumFilters" aria-label="筛选素材">${tabs}</nav>` +
      (sections || `<div class="albumEmpty">${empty}</div>`);
    if (scrollTop) {
      view().scrollTop = scrollTop;
      scrollTop = 0;
    }
  }
  // 已关联但尚未揭晓的成片不会出现在可见餐次中，也不能重复添加。
  function attached(item, k) {
    const room = tagged12(k);
    return (
      item.meals.has(k) ||
      (item.asset.film &&
        (room?.savedFilm === item.asset.id || room?.filmIds?.includes(item.asset.id)))
    );
  }
  function picker(id, d) {
    const item = find(id);
    if (item?.asset.owner !== '我') return;
    const date = d ?? captureDay(item.asset);
    const choices = mediaDestinations(date)
      .map((k) => {
        const p = db.plans[k],
          s = splitKey(k)[1];
        const title = p?.mealName || (p && titleMeal(p)) || (p?.done ? '已完成' : '');
        const added = attached(item, k);
        return `<button class="albumChoice" data-do="librarySelect:${E(k)}" ${added ? 'disabled' : ''}>
        <b>${E(s)}</b><span>${E(title)}</span>${added ? '<em>已添加</em>' : svg('next')}
      </button>`;
      })
      .join('');
    sheet(
      '添加到餐单',
      `<div class="albumPicker" data-asset="${E(id)}">
      ${act('libraryShift:-1', svg('back'), 'dicon', '前一天')}
      <input aria-label="用餐日期" type="date" value="${localISO(date)}" required>
      ${act('libraryShift:1', svg('next'), 'dicon', '后一天')}
      ${act('libraryToday', '今天', 'dtext')}
    </div><div class="albumChoices">${choices || '<p>当天暂无可用餐次</p>'}</div>`,
    );
    $('.albumPicker input').onchange = (e) => {
      if (e.target.value) picker(id, dayOf(new Date(e.target.value + 'T12:00:00')));
    };
  }
  function choose(k) {
    const id = $('.albumPicker')?.dataset.asset;
    const item = find(id);
    if (item?.asset.owner !== '我' || attached(item, k) || db.plans[k]?.cancelled) return;
    const p = db.plans[k];
    const title = p?.mealName || (p && titleMeal(p));
    sheet(
      '添加到这餐？',
      `<div class="albumConfirm" data-asset="${E(id)}">
        <strong>${E(mealLabel(k))}</strong>
        ${title ? '<span>' + E(title) + '</span>' : ''}
        <small>${E(mediaAudience(item.asset, k))}</small>
      </div>` +
        btn('确认添加', 'libraryConfirm:' + E(k)) +
        btn('重新选择', 'libraryChange:' + E(k), 'light'),
    );
  }
  function add(k) {
    const id = $('.albumConfirm')?.dataset.asset;
    const item = find(id);
    if (item?.asset.owner !== '我' || db.plans[k]?.cancelled) return;
    if (attached(item, k)) return toast('这餐已经有这份素材了');
    const { asset } = item;
    const flow = store12();
    const oldPhotos = flow.photos[k],
      oldRoom = flow.rooms[k];
    if (asset.kind === 'photo') {
      flow.photos[k] = [...(oldPhotos || []), asset];
    } else {
      const room = newRoom12(k);
      if (asset.film) flow.rooms[k] = { ...room, filmIds: [...(room.filmIds || []), id] };
      else flow.rooms[k] = { ...room, links: [...room.links, { id, included: true }] };
    }
    if (!persist()) {
      if (oldPhotos) flow.photos[k] = oldPhotos;
      else delete flow.photos[k];
      if (oldRoom) flow.rooms[k] = oldRoom;
      else delete flow.rooms[k];
      return toast('存储空间不足，还没有添加');
    }
    render(true);
    toast('已添加到' + mealLabel(k));
  }
  return {
    render() {
      if (page === 'profile') {
        filter = '全部';
        scrollTop = 0;
      }
      if (page === 'library12') draw();
    },
    actions: {
      libraryCamera() {
        filter = '全部';
        handle('v3Global');
      },
      libraryFilter(value) {
        filter = value;
        draw();
        view().scrollTop = 0;
        $('.albumFilters [aria-pressed=true]').focus({ preventScroll: true });
      },
      libraryPreview(id) {
        const item = find(id);
        if (item) previewAsset12(item.asset);
      },
      libraryMeal(k) {
        scrollTop = view().scrollTop;
        handle('mealLibrary', k);
      },
      attachLibrary12: picker,
      libraryShift(direction) {
        const el = $('.albumPicker');
        const date = el.querySelector('input').value;
        if (date) picker(el.dataset.asset, dayOf(new Date(date + 'T12:00:00')) + Number(direction));
      },
      libraryToday() {
        picker($('.albumPicker').dataset.asset, dayOf());
      },
      librarySelect: choose,
      libraryChange(k) {
        picker($('.albumConfirm').dataset.asset, +splitKey(k)[0]);
      },
      libraryConfirm: add,
    },
  };
}
