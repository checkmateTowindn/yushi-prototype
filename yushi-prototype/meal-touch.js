// 本机餐单互动。留言与喜欢随餐单移动，不写入食谱或采购数据。
function mealNoteStrip(k) {
  const p = db.plans[k];
  if (!p) return '';
  const last = p.mealNotes?.at(-1);
  const label = last ? dinerDisplayName(last.from) + ' · ' + (last.text || '图片') : '留言';
  return `<button type="button" data-do="mealNotes:${E(encodeURIComponent(k))}" class="touchStrip" aria-label="${E(splitKey(k)[1])}留言"><span>${E(label)}</span>${svg('next')}</button>`;
}
function mealExtras(k) {
  const p = db.plans[k];
  if (!p || (p.done && !p.mealSurprise && !p.mealRevealed)) return '';
  return `<button type="button" class="dtext touchGift" data-do="mealGift:${E(encodeURIComponent(k))}">${svg('mix')}${p.mealSurprise ? '惊喜待揭晓' : p.mealRevealed ? '惊喜已揭晓' : '给你个惊喜'}</button>`;
}
function mealSurpriseLabel(k) {
  return db.plans[k]?.mealSurprise ? '有一份惊喜，等开饭揭晓' : '';
}
function togetherMemories(name) {
  const buddy = db.members.find((m) => m.name === name);
  if (!buddyAccount(buddy)) return toast('请先绑定搭子');
  const shared = db.records.filter((r) => {
    const p = db.plans[r.planKey];
    return (
      p?.done === r.id &&
      !p.cancelled &&
      !p.mealSurprise &&
      r.people?.includes('我') &&
      r.people.includes(name) &&
      store12().shared[r.planKey]?.includes(name)
    );
  });
  sheet(
    '和' + dinerDisplayName(name) + '的回忆',
    shared.length
      ? `<p class="touchCount">一起吃了 ${shared.length} 顿饭</p>` +
          card(
            shared
              .map((r) =>
                row(db.plans[r.planKey].mealName || r.name, r.time, 'plan', 'rec:' + r.id),
              )
              .join(''),
          )
      : '<p class="vacant">还没有一起吃过的共享餐单</p>',
  );
}
function anniversaryStrip() {
  if (day !== dayOf() || db.hiddenAnniversary === localISO(day)) return '';
  const today = calendarDate(day);
  const record = db.records.find((r) => {
    const date = calendarDate(+splitKey(r.planKey)[0]);
    const p = db.plans[r.planKey];
    return (
      p?.done === r.id &&
      !p.cancelled &&
      !p.mealSurprise &&
      r.people?.includes('我') &&
      date.getFullYear() === today.getFullYear() - 1 &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  });
  if (!record) return '';
  const name = db.plans[record.planKey].mealName || record.name;
  return `<aside class="touchAnniversary"><div class="dline"><b>去年的今天</b><i></i>
    <button class="dtext" data-do="hideAnniversary" aria-label="关闭去年的今天">收起</button></div>
    <strong>${E(name)}</strong><div class="dline"><button class="dtext" data-do="rec:${E(record.id)}">看看那天</button>
    <button class="dtext" data-do="again:${E(record.id)}">再吃一次</button></div></aside>`;
}

function mealTouchFlow({ act, heart }) {
  function update(k, changes) {
    const old = db.plans[k];
    if (!old || old.cancelled) {
      toast('餐单已移除');
      return false;
    }
    db.plans[k] = { ...old, ...changes };
    if (persist()) return true;
    db.plans[k] = old;
    toast('本机空间不足，未保存');
    return false;
  }
  function stickers(p) {
    if (p.done) return ['辛苦啦', '好好吃', '给你留了一份'];
    if (p.cooking) return ['等我回来', '给我留一份', '开饭啦'];
    return ['今晚一起吃吗？', '今天我做饭', '给我留一份'];
  }
  function recipients(k) {
    return db.members.filter((m) => buddyAccount(m) && store12().shared[k]?.includes(m.name));
  }
  function audienceLabel(k) {
    const who = recipients(k).map((m) => dinerDisplayName(m.name));
    return who.length ? '和' + who.join('、') + '一起看' : '仅自己可见';
  }
  function messages(p, editable) {
    return (p.mealNotes || [])
      .map(
        (msg) =>
          `<div class="touchMessage"><div class="dline"><strong>${E(dinerDisplayName(msg.from))}</strong><small>${E(msg.time)}</small><i></i>
      ${editable && msg.from === '我' ? act('deleteMealNote:' + msg.id, '删除', 'dtext', '删除留言') : ''}</div>
      ${msg.text ? '<p>' + E(msg.text) + '</p>' : ''}
      ${msg.photo ? '<img src="' + E(msg.photo) + '" alt="留言照片">' : ''}</div>`,
      )
      .join('');
  }
  function showNotes(k) {
    const p = db.plans[k];
    if (!p) return;
    sheet(
      '留言',
      `<section class="touchNotes" data-key="${E(k)}">
      <small>${E(audienceLabel(k))}</small>
      <div class="touchThread">${messages(p, true)}</div>
      <div class="chips">${stickers(p)
        .map((s, i) => act('sendSticker:' + i, s))
        .join('')}</div>
      <div class="formDaily">
        <textarea id="touchText" maxlength="200" placeholder="说点什么…" aria-label="写留言"></textarea>
        <img class="snapshot" hidden alt="待发送照片">
        <div class="dline">${act('touchPhoto', icon8.photo + ' 照片', 'dtext')}${act('sendMealNote', '发送', 'solid')}</div>
        <input hidden type="file" accept="image/*" aria-label="选择留言照片">
      </div></section>`,
    );
    const box = $('.touchNotes');
    const thread = box.querySelector('.touchThread');
    thread.scrollTop = thread.scrollHeight;
    const photo = box.querySelector('input');
    const preview = box.querySelector('img.snapshot');
    const send = box.querySelector('[data-do=sendMealNote]');
    const choose = box.querySelector('[data-do=touchPhoto]');
    photo.onchange = async () => {
      const file = photo.files[0];
      if (!file) return;
      choose.disabled = send.disabled = true;
      try {
        preview.src = await readRecipePhoto(file);
        preview.hidden = false;
        choose.textContent = '移除照片';
      } catch {
        if (box.isConnected) toast('照片无法读取，请换一张');
      } finally {
        choose.disabled = send.disabled = false;
        photo.value = '';
      }
    };
  }
  function sendNote(sticker) {
    const box = $('.touchNotes');
    if (!box) return;
    const k = box.dataset.key;
    const p = db.plans[k];
    const text =
      sticker == null ? box.querySelector('textarea').value.trim() : stickers(p)[sticker];
    const photo =
      sticker == null ? box.querySelector('img.snapshot:not([hidden])')?.src : undefined;
    if (!text && !photo) return toast('写句话或选张照片吧');
    const msg = {
      id: next12(),
      from: '我',
      text,
      photo,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      audience: recipients(k).map((m) => m.accountId),
    };
    if (!update(k, { mealNotes: [...(p.mealNotes || []), msg] })) return;
    if (
      sticker != null &&
      (box.querySelector('textarea').value ||
        !box.querySelector('img.snapshot').hidden ||
        box.querySelector('[data-do=sendMealNote]').disabled)
    ) {
      refreshThread(box, k);
      return;
    }
    render(true);
    toast('已留言');
  }
  function refreshThread(box, k) {
    const thread = box.querySelector('.touchThread');
    thread.innerHTML = messages(db.plans[k], true);
    thread.scrollTop = thread.scrollHeight;
    const strip = document.getElementById('meal-card-' + k)?.querySelector('.touchStrip');
    if (strip) strip.outerHTML = mealNoteStrip(k);
    const diary = $('.diary .touchHistory');
    if (diary) diary.innerHTML = messages(db.plans[k], false);
  }
  function gift(k) {
    const p = db.plans[k];
    if (!p) return;
    const safePreview =
      mealSurpriseLabel(k) ||
      (p.mealRevealed
        ? [p.mealName, titleMeal(p)].filter(Boolean).join(' · ') || '开饭啦'
        : '有一份惊喜，等开饭揭晓');
    sheet(
      '搭子视角预览',
      `<div class="touchPreview"><small>${E(dateLabel12(k))}</small><strong>${E(safePreview)}</strong></div>
      <p class="quiet12">${E(audienceLabel(k))}${p.mealRevealed ? '' : ' · 请先核对忌口'}</p>` +
        (p.mealRevealed
          ? ''
          : btn(
              p.mealSurprise ? '开饭揭晓' : '给你个惊喜',
              'toggleMealGift:' + encodeURIComponent(k),
            )),
    );
  }
  function mountLikes(el, k) {
    const p = db.plans[k];
    if (!p) return;
    el.querySelectorAll('.expanded .mealDish16').forEach((dish, i) => {
      if (dish.parentElement.classList.contains('touchDish')) return;
      const name = dish.querySelector('strong')?.textContent || '这道菜';
      const value = i < p.ids.length ? 'recipe-' + p.ids[i] : 'dish-' + name;
      const liked = p.dishHearts?.includes(value);
      const wrap = document.createElement('div');
      wrap.className = 'touchDish';
      dish.replaceWith(wrap);
      wrap.append(dish);
      wrap.insertAdjacentHTML(
        'beforeend',
        act('dishHeart', heart, 'touchHeart', '喜欢' + name, !!liked),
      );
      const button = wrap.lastElementChild;
      button.onclick = (e) => {
        e.stopPropagation();
        const current = new Set(db.plans[k].dishHearts || []);
        if (current.has(value)) current.delete(value);
        else current.add(value);
        if (update(k, { dishHearts: [...current] }))
          button.setAttribute('aria-pressed', String(current.has(value)));
      };
    });
  }
  return {
    render() {
      if (page === 'plan')
        for (const el of view().querySelectorAll('.dmeal[id]')) mountLikes(el, el.id.slice(10));
      if (page !== 'record') return;
      const r = db.records.find((x) => x.id === recordId);
      const p = db.plans[r?.planKey];
      const old = $('.diary [data-do=commentMeal]');
      if (!old || p?.done !== recordId) return;
      old.dataset.do = 'mealNotes:' + encodeURIComponent(r.planKey);
      old
        .closest('.dline')
        .insertAdjacentHTML(
          'afterend',
          `<div class="touchHistory">${messages(p, false)}</div>` + mealExtras(r.planKey),
        );
    },
    actions: {
      buddyMoments(i) {
        togetherMemories(db.members[i]?.name);
      },
      hideAnniversary() {
        db.hiddenAnniversary = localISO(day);
        persist();
        render(true);
      },
      mealNotes(v) {
        showNotes(decodeURIComponent(v));
      },
      sendSticker: sendNote,
      sendMealNote() {
        sendNote();
      },
      touchPhoto() {
        const preview = $('.touchNotes img.snapshot');
        if (preview.hidden) return $('.touchNotes input').click();
        preview.hidden = true;
        preview.removeAttribute('src');
        $('.touchNotes [data-do=touchPhoto]').innerHTML = icon8.photo + ' 照片';
      },
      deleteMealNote(id) {
        const box = $('.touchNotes');
        const k = box.dataset.key;
        const notes = db.plans[k].mealNotes.filter((m) => m.id !== id || m.from !== '我');
        if (update(k, { mealNotes: notes })) refreshThread(box, k);
      },
      mealGift(v) {
        gift(decodeURIComponent(v));
      },
      toggleMealGift(v) {
        const k = decodeURIComponent(v);
        const p = db.plans[k];
        if (!p || p.mealRevealed || (p.done && !p.mealSurprise)) return;
        if (update(k, { mealSurprise: !p.mealSurprise, mealRevealed: !!p.mealSurprise })) {
          render(true);
          toast(p.mealSurprise ? '开饭啦，惊喜已揭晓' : '已藏好这顿饭');
        }
      },
    },
  };
}
