function cookingFlow({ act, line, field, options, times, baseHandle, heart, currentPick }) {
  let ticker,
    month = '',
    person = '',
    pendingPhoto = null;
  const meals = ['在家做', '在外吃', '外卖'];
  const find = (i) => db.records.find((r) => r.id === i);
  const people = (names, cls) =>
    db.members
      .map(
        (m, i) =>
          `<label class="pill"><input class="${cls}" type="checkbox" value="${i}" ${names.includes(m.name) ? 'checked' : ''}>${E(dinerDisplayName(m.name))}</label>`,
      )
      .join('');
  const selected = (cls) =>
    [...document.querySelectorAll('.' + cls + ':checked')].map((x) => db.members[+x.value].name);
  const monthOf = (r) => {
    const d = calendarDate(+splitKey(r.planKey)[0]);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  };
  function recall() {
    let list = db.records.filter(
      (r) =>
        (!month || monthOf(r) === month) &&
        (!person || (r.people?.includes(person) && r.people.includes('我'))),
    );
    sheet(
      '饮食回忆',
      line(
        `<input type="month" aria-label="月份" id="monthFilter" value="${month}">`,
        `<select id="personFilter" aria-label="一起吃饭的人"><option value="">全部</option>${db.members.map((m, i) => (m.name === '我' ? '' : `<option value="${i}" ${person === m.name ? 'selected' : ''}>${E(dinerDisplayName(m.name))}</option>`)).join('')}</select>`,
      ) +
        line(
          '<b>' + (person ? '一起吃了 ' : '共 ') + list.length + ' 餐</b>',
          '<i></i>',
          act('allMemory', '全部日期', 'dtext'),
        ) +
        card(
          list
            .map((r) => row(db.plans[r.planKey]?.mealName || r.name, r.time, 'plan', 'rec:' + r.id))
            .join('') || '<p class="vacant">还没有记录</p>',
        ),
    );
    $('#monthFilter').onchange = (e) => {
      month = e.target.value;
      recall();
    };
    $('#personFilter').onchange = (e) => {
      person = db.members[e.target.value]?.name || '';
      recall();
    };
  }
  function recordPage() {
    const r = find(recordId);
    if (!r) return;
    const k = r.planKey;
    view().innerHTML = `<section class="diary"><small>${E(r.time)} · ${E(r.kind || '在家做')}</small><h1>${E(db.plans[k]?.mealName || r.name)}</h1>${db.plans[k]?.mealName ? '<p>' + E(r.name) + '</p>' : ''}<p>${E((r.people || ['我']).map(dinerDisplayName).join('、'))} · ${r.serves} 人份</p>${r.note ? '<p>' + E(r.note) + '</p>' : ''}${r.planned && r.planned !== r.name ? '<small>原计划 · ' + E(r.planned) + '</small>' : ''}
 <div class="foodPhotos12">${photos12(k)
   .map((x) =>
     act('reviewPhoto16:' + x.id, `<img src="${E(source12(x))}" alt="餐照">`, 'foodPhoto12'),
   )
   .join('')}</div>
 ${card(row('餐单资源库', reviewFacts16(k), 'movie', 'mealLibrary:' + k) + row('再吃一次', '', 'plan', 'again:' + r.id))}
 ${line(act('likeMeal', heart + (r.liked ? '喜欢了' : '喜欢'), 'dtext'), act('commentMeal', '留言', 'dtext'), '<i></i>', act('memories', '饮食回忆', 'dtext'))}
 ${(r.comments || [r.comment])
   .filter(Boolean)
   .map((c) => '<p>' + E(c) + '</p>')
   .join('')}</section>`;
    $('.bar')?.remove();
  }
  function actual(p, quick = false) {
    const names = [...p.ids.map((i) => get(i)?.name), ...p.extra].filter(Boolean);
    return (
      (quick ? line(times()) : '') +
      `<div class="formDaily"><select id="mealType" aria-label="用餐方式">${options(meals, quick ? '在外吃' : '在家做')}</select>
 ${names.map((x, i) => `<label class="listrow"><input type="checkbox" class="ck actualDish" value="${i}" checked>${E(x)}</label>`).join('')}
 ${field('additional', names.length ? '再加道菜' : '吃了什么？')}${field('actualNote', '地点或备注', p.note)}
 <h3>一起吃饭</h3>${people(p.people, 'mealPeople')}
 ${!quick && db.pantry.length ? '<details id="finishStock"><summary>用完的食材</summary>' + db.pantry.map(([n, q, u], i) => `<label class="listrow"><input class="ck usedUp" type="checkbox" value="${i}">${E(n)} ${q || ''} ${E(u)}</label>`).join('') + '</details>' : ''}</div>`
    );
  }
  function log(photo) {
    pendingPhoto = photo || null;
    sheet(
      '记录一餐',
      (photo ? `<img class="snapshot" src="${E(source12(photo))}" alt="餐照">` : '') +
        actual(p0(), true) +
        btn('记下这一餐', 'confirmLog'),
    );
  }
  function finish(quick) {
    const before = structuredClone(db),
      oldDay = day,
      oldSlot = slot;
    const p = quick ? p0() : meal();
    if (p.done) return;
    const marks = Array.from(document.querySelectorAll('.actualDish:checked'), (x) => +x.value);
    const ids = p.ids.filter((_, i) => marks.includes(i)),
      extra = [
        ...p.extra.filter((_, i) => marks.includes(p.ids.length + i)),
        ...splitMealNames($('#additional').value),
      ];
    const name =
      titleMeal({ ids, extra }) || ((quick ? pendingPhoto : photos12(key()).length) ? '餐照' : '');
    if (!name) return toast('请选择或填写一道菜');
    if (quick) {
      const { d, s } = currentPick();
      day = d;
      slot = freeSlot(d, s);
      db.plans[key()] = p;
    }
    const k = key(),
      who = selected('mealPeople'),
      kind = $('#mealType').value;
    const rec = {
      id: next12(),
      planKey: k,
      people: who.length ? who : ['我'],
      serves: Math.max(p.serves, who.length),
      time: dateLabel12(k),
      name,
      kind,
      ids,
      extra,
      planned: titleMeal(p),
      note: $('#actualNote').value.trim(),
      comments: [],
    };
    if (!quick && kind === meals[0]) {
      const used = new Set(
        Array.from(document.querySelectorAll('.usedUp:checked'), (x) => +x.value),
      );
      db.pantry = db.pantry.filter((_, i) => !used.has(i));
    }
    if (quick && pendingPhoto) (store12().photos[k] ??= []).push(pendingPhoto);
    db.records.unshift(rec);
    Object.assign(p, {
      planned: { ids: p.ids, extra: p.extra },
      done: rec.id,
      ids,
      extra,
      people: rec.people,
      serves: rec.serves,
      cooking: false,
      until: 0,
      note: rec.note,
    });
    if (!persist()) {
      db = before;
      day = oldDay;
      slot = oldSlot;
      return toast('存储空间不足');
    }
    pendingPhoto = null;
    expandedMealKey = '';
    root('plan');
    recordId = rec.id;
    set('record');
  }
  function updateClock() {
    const until = meal().until || 0;
    seconds = Math.max(0, Math.ceil((until - Date.now()) / 1000));
    const el = $('[data-do="clock"] strong');
    if (!el) return;
    el.textContent = seconds
      ? '剩余 ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
      : until
        ? '计时结束'
        : '开始计时';
    const hint = $('[data-do="clock"] small');
    if (hint) hint.textContent = seconds ? '点击停止' : '点击开始 2 分钟';
    if (until && !seconds) {
      clearInterval(ticker);
      edit().until = 0;
      persist();
      toast('计时结束');
    }
  }
  function move(k, to) {
    const p = db.plans[k];
    if (!p || p.done) return;
    const s = freeSlot(to, splitKey(k)[1]),
      dest = key(to, s);
    db.plans[dest] = p;
    delete db.plans[k];
    const flow = store12();
    for (const obj of [flow.photos, flow.rooms, flow.shared, flow.inviteCodes, db.permissions]) {
      if (obj?.[k]) {
        obj[dest] = obj[k];
        delete obj[k];
      }
    }
    for (const t of db.tickets || []) if (t.k === k) t.k = dest;
    for (const b of Object.keys(bought()))
      if (b.startsWith(k + '|')) {
        bought()[dest + b.slice(k.length)] = bought()[b];
        delete bought()[b];
      }
    for (const x of Object.values(store12().clips)) if (x.mealKey === k) x.mealKey = dest;
    day = to;
    slot = s;
    persist();
    root('plan');
  }
  function renderCooking() {
    clearInterval(ticker);
    if (page === 'cook') {
      updateClock();
      if (seconds) ticker = setInterval(updateClock, 500);
      const shot = $('[data-do=stepVideo]');
      if (shot) {
        shot.className = 'btn light shootStep';
        const clips = Object.values(store12().clips).filter(
          (x) => x.mealKey === key() && x.stepIndex === step,
        );
        if (clips.length) shot.insertAdjacentHTML('beforeend', ' · ' + clips.length + ' 段');
      }
      const current = meal().ids.flatMap((i) =>
        (get(i)?.steps || []).map((t) => ({ t, r: get(i) })),
      );
      const now = current[step];
      if (now) {
        const photo = recipePhoto5(now.r.exampleBase || now.r.id);
        const clock = view().querySelector('[data-do=clock]')?.closest('.card');
        const clips = Object.values(store12().clips).filter(
          (x) => x.mealKey === key() && x.stepIndex === step,
        );
        view().innerHTML = `<article class="cookPage">
          ${line('<h1>' + E(now.r.name) + '</h1>', '<i></i>', '<b>' + (step + 1) + ' / ' + current.length + '</b>')}
          <div class="progress"><i style="width:${(100 * (step + 1)) / current.length}%"></i></div>
          ${photo ? `<img class="cookDish" alt="${E(now.r.name)}" src="${E(photo)}">` : ''}
          <div class="stepBody"><b>第 ${step + 1} 步</b><p>${E(now.t)}</p></div>
          ${clips.length ? line(...clips.map((x, i) => act('watch:' + x.id, vid5 + ' 片段 ' + (i + 1), 'dtext'))) : ''}
        </article>`;
        if (clock) view().append(clock);
      }
    }
    if (page === 'finish') {
      view().querySelector('article')?.insertAdjacentHTML('beforeend', actual(meal()));
      $('#mealType').onchange = () => {
        if ($('#finishStock')) $('#finishStock').hidden = $('#mealType').value !== meals[0];
      };
    }
    if (page === 'record') recordPage();
  }
  let stream, recorder, endCapture;
  function stopCamera() {
    clearTimeout(endCapture);
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  window.addEventListener('pagehide', stopCamera);
  async function recordLive() {
    const c = capture5;
    if (!c || c.requesting) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
      return toast('请使用相册选择视频');
    c.requesting = true;
    try {
      const live = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: true,
      });
      if (capture5 !== c || c.view !== 'finder') {
        live.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = live;
      const modal = $('.capModal5');
      modal.innerHTML = `<video muted playsinline autoplay class="liveFeed"></video><div class="liveButtons">${btn('开始录制', 'realStart')}${btn('取消', 'capClose', 'light')}</div>`;
      $('.liveFeed').srcObject = live;
    } catch {
      toast('相机未开启，可从相册选择');
    } finally {
      c.requesting = false;
    }
  }
  function startRecording() {
    if (!stream) return;
    const c = capture5,
      parts = [];
    let rec;
    try {
      rec = new MediaRecorder(stream);
      recorder = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      rec.onstop = () => {
        if (c !== capture5) return;
        if (!parts.length) {
          paintCap5();
          return toast('没有录到画面');
        }
        c.media = {
          kind: 'video',
          url: URL.createObjectURL(new Blob(parts, { type: rec.mimeType })),
          sample: false,
        };
        c.view = 'review';
        paintCap5();
      };
      rec.start();
      const max = parseInt(db.clipLength || '3', 10) || 15;
      $('.liveButtons').innerHTML = btn('结束录制 · ' + max + ' 秒内', 'realStop');
      endCapture = setTimeout(stopCamera, max * 1000);
    } catch {
      stopCamera();
      paintCap5();
      toast('录制失败，请使用相册');
    }
  }
  function camera(c) {
    if (!c) return;
    if (c.view === 'review' && c.media?.kind === 'video' && c.media.url) {
      const preview = $('.capMedia5');
      if (preview)
        preview.onloadedmetadata = () => {
          if (preview.duration > 15.25 && Number.isFinite(preview.duration)) {
            const save = $('[data-do=capSave]');
            if (save) {
              save.disabled = true;
              save.textContent = '请选择 15 秒以内的片段';
            }
          }
        };
    }
    const video = c.scope12 === 'room' || c.videoMode;
    if (c.view === 'finder' && c.autoTarget)
      $('.captureControls5')?.insertAdjacentHTML(
        'afterbegin',
        line('<b>' + E(dateLabel12(c.k)) + '</b>', '<i></i>', act('detach', '稍后关联', 'dtext')),
      );
    if (c.view === 'finder' && video && $('.captureControls5')) {
      $('.captureControls5>div')?.insertAdjacentHTML(
        'beforeend',
        act('liveCam', '实拍', 'capAux5'),
      );
    }
    if (c.view === 'review' && c.media.kind === 'photo' && (!c.scope12 || c.autoTarget)) {
      $('.capActions5')?.insertAdjacentHTML('afterbegin', btn('记录一餐', 'photoLog'));
      const save = $('[data-do=capSave]');
      if (save) {
        save.textContent = '添加到餐单';
        if (!c.scope12 && !c.stockOnly) {
          const actions = document.createElement('div');
          actions.className = 'librarySaveOptions';
          save.replaceWith(actions);
          actions.append(save);
          actions.insertAdjacentHTML('beforeend', act('keepPhoto', '仅存素材库'));
        }
      }
    }
    if (c.view === 'review' && c.scope12 === 'step' && c.media?.kind === 'video') {
      const save = $('[data-do=capSave]');
      if (save) save.textContent = '保存并继续做饭';
      const input = $('#capNote14');
      if (input && c.stepIndex != null && !input.value)
        input.value = '第 ' + (c.stepIndex + 1) + ' 步';
    }
  }
  return {
    render: renderCooking,
    camera,
    actions: {
      shift(v) {
        day += Number(v);
        expandedMealKey = '';
        render();
      },
      today() {
        day = dayOf();
        expandedMealKey = '';
        render();
      },
      another(v) {
        openMealCreation(key(day, freeSlot(day, v)));
      },
      custom() {
        sheet('自定义餐次', field('customSlot', '例如 夜宵') + btn('创建', 'saveCustom'));
      },
      saveCustom() {
        const s = $('#customSlot').value.trim();
        if (!/^[\u3400-\u9fffA-Za-z0-9]{1,10}$/.test(s))
          return toast('请输入 1–10 个汉字、字母或数字');
        if (!slotList().includes(s)) (db.customSlots ??= []).push(s);
        reloadSlots();
        persist();
        openMealCreation(key(day, freeSlot(day, s)));
      },
      doneNow(s) {
        slot = s;
        set('finish');
      },
      moveNow(s) {
        move(key(day, s), dayOf());
      },
      cancelPlan(s) {
        sheet('取消这餐？', btn('确认取消', 'cancelYes:' + s));
      },
      cancelYes(s) {
        const k = key(day, s);
        db.plans[k].cancelled = true;
        db.plans[k].cooking = false;
        persist();
        render();
      },
      watch(v) {
        const x = videoFor12(v);
        if (x) previewAsset12(x);
      },
      stepVideo() {
        openRoomCapture12('step', key(), step ? 1 : 0);
        capture5.stepIndex = step;
        capture5.videoMode = true;
        paintCap5();
      },
      detach() {
        capture5.autoTarget = false;
        capture5.scope12 = undefined;
        capture5.k = null;
        paintCap5();
      },
      liveCam: recordLive,
      realStart: startRecording,
      realStop: stopCamera,
      capClose() {
        stopCamera();
        baseHandle('capClose');
      },
      quickLog() {
        log();
      },
      keepPhoto() {
        if (capture5?.view === 'review' && !capture5.scope12 && !capture5.stockOnly)
          return saveCapture5('');
      },
      async photoLog() {
        const c = capture5;
        if (!c || c.storing) return;
        c.storing = true;
        try {
          const photo = await prepareLocalAsset12('photo', c.media);
          if (c !== capture5) return releaseLocalAsset12(photo);
          dismiss5(false);
          log(photo);
        } catch {
          toast('照片保存失败');
        } finally {
          c.storing = false;
        }
      },
      confirmLog() {
        finish(true);
      },
      finish16() {
        finish(false);
      },
      rec(v) {
        const r = find(v);
        if (!r) return toast('记录已移除');
        recordId = v;
        set('record');
      },
      memories() {
        person = '';
        month = '';
        recall();
      },
      allMemory() {
        month = '';
        recall();
      },
      together(v) {
        person = db.members[+v].name;
        month = '';
        recall();
      },
      again(v) {
        sheet('再吃一次', line(times()) + btn('创建餐单', 'repeatMeal:' + v));
      },
      repeatMeal(v) {
        const r = find(v),
          { d, s } = currentPick();
        day = d;
        slot = freeSlot(d, s);
        db.plans[key()] = {
          ...p0(),
          ids: [...r.ids],
          extra: r.extra.length ? [...r.extra] : r.ids.length ? [] : [r.name],
          people: r.people || ['我'],
          serves: r.serves,
        };
        persist();
        root('plan');
      },
      postMeal() {
        const r = find(recordId),
          text = $('#comment').value.trim();
        if (!text) return toast('写点什么吧');
        (r.comments ??= [r.comment].filter(Boolean)).push(text);
        persist();
        render(true);
      },
    },
  };
}
