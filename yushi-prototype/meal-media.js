// 餐卡、素材库与视频房间
const beforeRender12 = render,
  beforeHandle12 = handle,
  beforePaint12 = paintCap5,
  beforeCapture12 = captureSample5,
  beforeFinish12 = finishRecord;
const phase12 = ['备菜', '下锅', '上桌'];
const clipSrc12 = new Map();
let rk12 = '',
  filmTimer12 = null,
  filmRun12 = null,
  exporting12 = false,
  seq12 = 0;
const next12 = () => Date.now().toString(36) + '-' + (++seq12).toString(36);
names.room12 = '一起拍';
names.film12 = '做饭片';
names.library12 = '素材库';
function store12() {
  return db.flow12 || (db.flow12 = { photos: {}, shared: {}, clips: {}, rooms: {} });
}
const dateLabel12 = (k) => {
  const [d, s] = splitKey(String(k));
  return dayText(+d) + ' · ' + s;
};
function dest12() {
  return page === 'record' ? db.records.find((x) => x.id === recordId)?.planKey || key() : key();
}
function tagged12(k) {
  return store12().rooms[k];
}
function photos12(k) {
  return (store12().photos[k] || []).filter((x) => x.sample || clipSrc12.has(x.id));
}
function newRoom12(k) {
  return (
    store12().rooms[k] ||
    (store12().rooms[k] = {
      phase: 0,
      stepMoments: ['', '', ''],
      links: [],
      members: [],
      film: null,
    })
  );
}
function activeMom12(r) {
  return r.stepMoments[r.phase] || (r.stepMoments[r.phase] = next12());
}
function videoFor12(id) {
  const c = store12().clips[id];
  return c && (c.sample || clipSrc12.get(id)) ? c : null;
}
function source12(c) {
  return clipSrc12.get(c.id) || (c.kind === 'video' ? video5 : plate5);
}
function onRoomLinks12(r) {
  return r.links.filter(
    (x) =>
      videoFor12(x.id) &&
      (videoFor12(x.id).owner === '我' ||
        (!r.surprise && r.members.includes(videoFor12(x.id).owner))),
  );
}
function addLink12(r, id, paired = false) {
  if (r.links.some((x) => x.id === id)) return false;
  r.links.push({ id, phase: r.phase, moment: paired ? activeMom12(r) : next12(), included: true });
  return true;
}
function storeAsset12(kind, m, owner = '我') {
  if (m?.storedAsset?.kind === kind) return m.storedAsset;
  const c = { id: next12(), kind, owner, sample: !m?.url, at: Date.now() };
  if (m?.url) clipSrc12.set(c.id, m.url);
  return c;
}
let mealMediaDatabase;
function openMealMediaDatabase() {
  if (!mealMediaDatabase) {
    mealMediaDatabase = new Promise((resolve, reject) => {
      const request = indexedDB.open('yushiDailyMedia', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    mealMediaDatabase.catch(() => {
      mealMediaDatabase = null;
    });
  }
  return mealMediaDatabase;
}
async function mealMediaRequest(mode, operation) {
  const storage = await openMealMediaDatabase();
  return new Promise((resolve, reject) => {
    const transaction = storage.transaction('files', mode);
    const request = operation(transaction.objectStore('files'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}
async function prepareLocalAsset12(kind, media) {
  if (!media?.url) return storeAsset12(kind, media);
  const blob = await (await fetch(media.url)).blob();
  const asset = { id: next12(), kind, owner: '我', sample: false, local: true, at: Date.now() };
  await mealMediaRequest('readwrite', (files) => files.put(blob, asset.id));
  clipSrc12.set(asset.id, URL.createObjectURL(blob));
  return asset;
}
async function releaseLocalAsset12(asset) {
  if (!asset.local) return;
  URL.revokeObjectURL(clipSrc12.get(asset.id));
  clipSrc12.delete(asset.id);
  await mealMediaRequest('readwrite', (files) => files.delete(asset.id)).catch(() => {});
}
async function hydrateSpace(resources = db.flow12) {
  if (!resources) return;
  const assets = [...Object.values(resources.clips), ...Object.values(resources.photos).flat()];
  await Promise.all(
    assets
      .filter((asset) => asset.local && !clipSrc12.has(asset.id))
      .map(async (asset) => {
        const blob = await mealMediaRequest('readonly', (files) => files.get(asset.id)).catch(
          () => null,
        );
        if (blob && db.flow12 === resources) clipSrc12.set(asset.id, URL.createObjectURL(blob));
      }),
  );
  if (
    ['plan', 'meal', 'mealReview16', 'room12', 'library12', 'record'].includes(page) &&
    !$('.overlay') &&
    !capture5
  )
    render(true);
}
document.addEventListener('DOMContentLoaded', () => hydrateSpace());
async function saveUploadedCapture12(capture, save) {
  if (capture.storing) return;
  capture.storing = true;
  const button = $('.capActions5 [data-do="capSave"], #capDateForm button[type="submit"]');
  if (button) button.disabled = true;
  try {
    const asset = await prepareLocalAsset12(capture.media.kind, capture.media);
    if (capture5 !== capture) return releaseLocalAsset12(asset);
    capture.media.storedAsset = asset;
    const saved = save();
    if (saved === false) {
      delete capture.media.storedAsset;
      await releaseLocalAsset12(asset);
    }
  } catch {
    const actions = $('.capActions5, #capDateForm');
    if (capture5 === capture && actions) {
      actions.querySelector('.captureSaveError')?.remove();
      actions.insertAdjacentHTML(
        'beforeend',
        '<p class="localCap5 captureSaveError" role="status">素材还没有保存，请再试一次。</p>',
      );
    }
  } finally {
    capture.storing = false;
    if (button) button.disabled = false;
  }
}
function describeKey12(k) {
  const p = db.plans[k] || p0();
  return titleMeal(p) || dateLabel12(k);
}
function setRoom12(k, stage = null) {
  rk12 = k;
  const r = newRoom12(k);
  if (stage != null) r.phase = stage;
  persist();
  set('room12');
}
function cutScenes12(links, asset, onlyPicked = true) {
  const board = [],
    groups = new Map();
  for (const link of links) {
    const clip = asset(link.id);
    if (!clip || clip.kind !== 'video' || (onlyPicked && !link.included)) continue;
    const groupKey = link.phase + '|' + link.moment;
    let group = groups.get(groupKey);
    if (!group) {
      group = [];
      groups.set(groupKey, group);
      board.push({ phase: link.phase, ids: group });
    }
    if (group.length < 2 && !group.some((x) => asset(x).owner === clip.owner)) group.push(clip.id);
    else board.push({ phase: link.phase, ids: [clip.id] });
  }
  return board.sort((a, b) => a.phase - b.phase);
}
function drawPanel12(k, showRoom = true) {
  const v = $('.view');
  if (!v) return;
  const count = photos12(k).length,
    members = store12().shared[k] || [],
    r = tagged12(k);
  const sectionName = page === 'record' ? '这顿的照片' : '拍照记录';
  const pics = photos12(k)
    .map(
      (p) =>
        '<button class="foodPhoto12" data-do="photoPlay12:' +
        p.id +
        '" aria-label="查看餐卡照片"><img src="' +
        E(source12(p)) +
        '" alt="这顿饭的照片"></button>',
    )
    .join('');
  v.insertAdjacentHTML(
    'beforeend',
    '<section class="cardMedia12"><div class="section"><h2>' +
      sectionName +
      '</h2><button data-do="mealPhoto12:' +
      k +
      '">' +
      (count ? '再拍一张' : '拍一张') +
      '</button></div>' +
      (pics
        ? '<div class="foodPhotos12">' + pics + '</div>'
        : '<p class="quiet12">可以拍成品或餐桌，照片只留在餐卡。</p>') +
      (members.length
        ? '<button class="samplePhoto12" data-do="simulatePhoto12:' +
          k +
          '">模拟 ' +
          E(dinerDisplayName(members[0])) +
          ' 补一张照片</button>'
        : '') +
      (showRoom
        ? '<button class="roomLink12" data-do="roomOpen12:' +
          k +
          '"><span class="square">' +
          svg('movie') +
          '</span><span class="grow"><strong>' +
          (r ? '视频房间' : '一起拍') +
          '</strong><small>' +
          (r
            ? r.film
              ? '做饭片可回看'
              : onRoomLinks12(r).length + ' 段视频'
            : '单独收集视频片段，不混入照片') +
          '</small></span>' +
          svg('next') +
          '</button>'
        : '') +
      '<button class="shareLine12" data-do="cardShare12:' +
      k +
      '">共享餐卡 <span>' +
      (members.length ? '已共享给 ' + E(members.map(dinerDisplayName).join('、')) : '仅自己') +
      svg('next') +
      '</span></button></section>',
  );
}
function showRoom12() {
  const r = tagged12(rk12);
  if (!r) return;
  const live = onRoomLinks12(r),
    groups = phase12.map((s, i) => [s, live.filter((x) => x.phase === i)]);
  const caption = r.members.length ? '我、' + r.members.map(dinerDisplayName).join('、') : '仅自己';
  $('.view').innerHTML =
    '<div class="roomIntro12"><span>' +
    E(dateLabel12(rk12)) +
    '</span><h1 class="title">' +
    E(describeKey12(rk12)) +
    '</h1><p>各拍几秒，拼成这顿的做饭片。</p></div>' +
    '<div class="roomPeople12"><div><strong>房间成员</strong><small>' +
    E(caption) +
    '</small></div><button data-do="roomMembers12">' +
    (r.members.length ? '管理成员' : '邀请一起拍') +
    '</button></div>' +
    '<div class="roomTabs12" aria-label="当前拍摄阶段">' +
    phase12
      .map(
        (n, i) =>
          '<button data-do="roomPhase12:' +
          i +
          '" aria-pressed="' +
          (r.phase === i) +
          '">' +
          n +
          '</button>',
      )
      .join('') +
    '</div>' +
    '<div class="roomShot12"><span><strong>当前拍 ' +
    phase12[r.phase] +
    '</strong><small>不必每段都选阶段</small></span><button data-do="roomMoment12">另起一幕</button></div>' +
    (r.film?.some((x) => x.ids.every((id) => live.some((y) => y.id === id)))
      ? '<button class="roomLink12" data-do="lastFilm12"><span class="square">' +
        svg('movie') +
        '</span><span class="grow"><strong>回看上次做饭片</strong><small>补拍不会自动替换之前的成片</small></span>' +
        svg('next') +
        '</button>'
      : '') +
    (live.length
      ? groups
          .filter(([, xs]) => xs.length)
          .map(
            ([phase, xs]) =>
              section(phase) +
              card(
                xs
                  .map((x) => {
                    const c = videoFor12(x.id);
                    return (
                      '<div class="roomClip12"><button class="clipPlay12" data-do="clipPlay12:' +
                      c.id +
                      '"><img src="' +
                      wok5 +
                      '" alt=""><span><strong>' +
                      E(dinerDisplayName(c.owner)) +
                      '</strong><small>' +
                      (c.sample ? '示例视频' : '本次相册视频') +
                      '</small></span></button><label><input type="checkbox" data-room-select12="' +
                      c.id +
                      '" ' +
                      (x.included ? 'checked' : '') +
                      '>入片</label></div>'
                    );
                  })
                  .join(''),
              ),
          )
          .join('')
      : '<div class="roomEmpty12">' +
        svg('movie') +
        '<strong>第一段，随手拍</strong><small>一个人也能出片，不用等别人。</small></div>') +
    (r.members.length
      ? '<div class="demoLine12"><button data-do="simulate12">模拟 ' +
        E(dinerDisplayName(r.members[0])) +
        ' 拍同一幕</button><small>原型模拟，不发送邀请</small></div>'
      : '');
  $('.view').insertAdjacentHTML(
    'afterend',
    '<footer class="bar roomBar12">' +
      btn('录一小段', 'roomCam12') +
      btn('生成做饭片', 'makeFilm12', 'light').replace(
        'data-do=',
        (live.some((x) => x.included) ? '' : 'disabled ') + 'data-do=',
      ) +
      '</footer>',
  );
}
function showLibrary12() {
  const own = Object.values(store12().clips)
    .filter((c) => c.owner === '我' && videoFor12(c.id))
    .sort((a, b) => b.at - a.at);
  $('.view').innerHTML = own.length
    ? card(
        own
          .map(
            (x) =>
              '<div class="roomClip12"><button class="clipPlay12" data-do="clipPlay12:' +
              x.id +
              '"><img src="' +
              wok5 +
              '" alt=""><span><strong>做饭片段</strong><small>' +
              E(x.sample ? '示例原片' : '本次相册视频') +
              '</small></span></button><button class="link12" data-do="attachLibrary12:' +
              x.id +
              '">加到房间</button></div>',
          )
          .join(''),
      )
    : '<div class="roomEmpty12">' + svg('movie') + '<strong>还没有做饭片段</strong></div>';
}
function openRoomCapture12(kind, k, phase = 0) {
  openCam5(k, phase);
  capture5.scope12 = kind;
  if (kind === 'room' || kind === 'step') capture5.moment12 = next12();
  paintCap5();
}
paintCap5 = function () {
  beforePaint12();
  const c = capture5;
  if (!c) return;
  const input = $('#capFiles5');
  if (input)
    input.accept =
      c.scope12 === 'photo' ? 'image/*' : c.scope12 === 'room' ? 'video/*' : 'image/*,video/*';
  if (c.view === 'finder' && c.scope12 === 'photo') {
    const msg = $('.captureControls5 p');
    if (msg) msg.textContent = '给这顿饭拍张照片';
    $('.captureControls5 [data-do="capQuick"]')?.remove();
    $('.capShutter5')?.setAttribute('aria-label', '拍照');
  }
  if (c.view === 'finder' && c.scope12 === 'step' && c.videoMode) input.accept = 'video/*';
  if (c.view === 'finder' && c.scope12 === 'room') {
    const msg = $('.captureControls5 p');
    if (msg) msg.textContent = '轻点录一小段，或按住录像';
    $('.capShutter5')?.setAttribute('aria-label', '录视频');
    $('.captureControls5 [data-do="capQuick"]')?.remove();
  }
  if (c.view === 'review') {
    const save = $('.capActions5 [data-do="capSave"]');
    if (!save) return;
    if (c.scope12 || c.media.kind === 'video') {
      $('.capPair5')?.remove();
      save.textContent =
        c.media.kind === 'photo'
          ? '添加照片'
          : c.scope12 === 'room' || c.scope12 === 'step'
            ? '加到视频房间'
            : '保存片段';
    }
  }
};
captureSample5 = function (kind) {
  if (capture5?.scope12 === 'room') kind = 'video';
  if (capture5?.scope12 === 'photo') kind = 'photo';
  return beforeCapture12(kind);
};
function returnSaved12(c, msg) {
  dismiss5(false);
  render(true);
  if (c.lastFocus?.isConnected) c.lastFocus.focus({ preventScroll: true });
  else $('.bar button, .top button')?.focus({ preventScroll: true });
  if (msg !== '已私密保存到素材库') toast(msg);
}
saveCapture5 = function (k) {
  const c = capture5;
  if (!c?.media || c.media.kind !== 'photo' || !k) return;
  if (c.media.url && !c.media.storedAsset) return saveUploadedCapture12(c, () => saveCapture5(k));
  const p = storeAsset12('photo', c.media);
  const photos = store12().photos[k] || (store12().photos[k] = []);
  photos.push(p);
  if (!persist()) {
    photos.pop();
    toast('本地存储空间不足');
    return false;
  }
  returnSaved12(c, '照片已留在 ' + dateLabel12(k));
};
function saveVideo12(c) {
  const x = storeAsset12('video', c.media);
  store12().clips[x.id] = x;
  const bound = c.scope12 === 'room' || c.scope12 === 'step';
  if (bound) {
    const r = newRoom12(c.k);
    const phase = c.scope12 === 'step' ? c.phase : r.phase,
      moment = c.moment12 || next12();
    r.phase = phase;
    r.stepMoments[phase] = moment;
    r.links.push({ id: x.id, phase, moment, included: true });
  }
  persist();
  returnSaved12(c, bound ? '已加入视频房间，原片也在素材库' : '已私密保存到素材库');
}
function previewAsset12(x) {
  const focus = document.activeElement;
  capture5 = {
    view: 'play',
    media: { kind: x.kind, url: x.sample ? '' : source12(x) },
    lastFocus: focus,
  };
  paintCap5();
}
function restrict12(e) {
  const f = e.target.files?.[0],
    c = capture5;
  if (e.target.id !== 'capFiles5' || !c?.scope12 || !f) return;
  if (
    (c.scope12 === 'photo' && !f.type.startsWith('image/')) ||
    ((c.scope12 === 'room' || c.videoMode) && !f.type.startsWith('video/'))
  ) {
    e.stopImmediatePropagation();
    e.target.value = '';
    c.error = c.scope12 === 'photo' ? '请选择图片' : '视频房间只收视频';
    paintCap5();
  }
}
document.addEventListener('change', restrict12, true);
let filmIndex12 = 0;
function safeFilm12(r) {
  const allowed = new Set(onRoomLinks12(r).map((x) => x.id));
  return (r.film || [])
    .map((s) => ({ ...s, ids: s.ids.filter((id) => allowed.has(id)) }))
    .filter((s) => s.ids.length);
}
function previewMarkup12(scene) {
  return (
    '<div class="filmTiles12 ' +
    (scene.ids.length === 2 ? 'pair12' + (scene.layout === 2 ? ' sidePair' : '') : '') +
    '">' +
    scene.ids
      .map((id) => {
        const c = videoFor12(id);
        return (
          '<div><video src="' +
          E(source12(c)) +
          '" poster="' +
          wok5 +
          '" playsinline muted preload="auto"></video><span>' +
          E(dinerDisplayName(c.owner)) +
          '</span></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
function showFilm12() {
  const r = tagged12(rk12),
    scenes = r ? safeFilm12(r) : [];
  const v = $('.view');
  if (!scenes.length) {
    v.innerHTML = '<p class="empty">没有可播放的入片素材。返回房间重新选择。</p>';
    return;
  }
  filmIndex12 = Math.min(filmIndex12, scenes.length - 1);
  v.innerHTML =
    '<div class="filmHead12"><strong>' +
    E(dateLabel12(rk12)) +
    '</strong><span>' +
    scenes.length +
    ' 段 · 仅房间成员</span></div><div id="filmStage12"></div>' +
    '<div class="filmTransport12"><button data-do="filmPrev12">上一段</button><button data-do="filmPlay12">播放全片</button><button data-do="filmNext12">下一段</button></div>' +
    '<div id="filmExport12" class="quiet12" role="status"><label><input id="originalSound" type="checkbox" checked> 保留原声</label></div>';
  v.insertAdjacentHTML(
    'afterend',
    '<footer class="bar">' + btn('导出视频', 'filmExport12', 'light') + '</footer>',
  );
  drawScene12(false);
}
function drawScene12(andPlay) {
  const r = tagged12(rk12);
  if (!r || page !== 'film12') return;
  const scenes = safeFilm12(r),
    s = scenes[filmIndex12],
    stage = $('#filmStage12');
  if (!s || !stage) return;
  stage.innerHTML =
    previewMarkup12(s) +
    '<div class="filmStep12">' +
    phase12[s.phase] +
    ' · ' +
    (filmIndex12 + 1) +
    ' / ' +
    scenes.length +
    ' 幕' +
    (s.ids.length === 2 ? ' · 双视角' : '') +
    '</div>';
  if (andPlay) [...stage.querySelectorAll('video')].forEach((v) => v.play().catch(() => {}));
}
function stopFilm12() {
  clearTimeout(filmTimer12);
  filmTimer12 = null;
  filmRun12 = null;
  document.querySelectorAll('#filmStage12 video').forEach((v) => v.pause());
}
function sceneLength12(videos) {
  const durations = videos
    .map((video) => video.duration)
    .filter((time) => Number.isFinite(time) && time > 0);
  return durations.length ? Math.max(...durations) * 1000 : 2100;
}
function playFilm12() {
  stopFilm12();
  filmIndex12 = 0;
  const run = Symbol();
  filmRun12 = run;
  const tick = async () => {
    if (page !== 'film12' || filmRun12 !== run) return;
    drawScene12(false);
    const videos = [...document.querySelectorAll('#filmStage12 video')];
    await Promise.allSettled(videos.map((video) => video.play()));
    if (page !== 'film12' || filmRun12 !== run) return;
    filmTimer12 = setTimeout(() => {
      if (filmIndex12 + 1 >= safeFilm12(tagged12(rk12)).length) {
        stopFilm12();
        return;
      }
      filmIndex12++;
      tick();
    }, sceneLength12(videos));
  };
  tick();
}
function rectVideo12(ctx, v, x, y, w, h) {
  const vw = v.videoWidth,
    vh = v.videoHeight;
  if (!vw || !vh || v.readyState < 2) return;
  const ratio = Math.max(w / vw, h / vh),
    cw = w / ratio,
    ch = h / ratio;
  ctx.drawImage(v, (vw - cw) / 2, (vh - ch) / 2, cw, ch, x, y, w, h);
}
async function export12() {
  const node = $('#filmExport12');
  if (exporting12 || !node) return;
  const r = tagged12(rk12),
    keySnap = rk12,
    scenes = safeFilm12(r),
    canvas = document.createElement('canvas');
  if (
    !scenes.length ||
    typeof MediaRecorder === 'undefined' ||
    typeof canvas.captureStream !== 'function'
  ) {
    node.textContent = '这个浏览器不支持本地导出。仍可在房间里回看。';
    return;
  }
  stopFilm12();
  exporting12 = true;
  const audio = $('#originalSound')?.checked;
  node.textContent = '正在合成…';
  let ctx,
    mix,
    total = 0;
  let stream, recorder;
  const videos = [];
  try {
    const scale = navigator.hardwareConcurrency >= 6 ? 3 : 2;
    canvas.width = 360 * scale;
    canvas.height = 640 * scale;
    const g = canvas.getContext('2d');
    g.scale(scale, scale);
    stream = canvas.captureStream(30);
    if (audio && window.AudioContext) {
      ctx = new AudioContext();
      await ctx.resume();
      mix = ctx.createMediaStreamDestination();
      stream.addTrack(mix.stream.getAudioTracks()[0]);
    }
    const mime = ['video/mp4', 'video/webm;codecs=vp8', 'video/webm'].find((x) =>
      MediaRecorder.isTypeSupported(x),
    );
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : {});
    const chunks = [];
    const result = new Promise((resolve, reject) => {
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onstop = () =>
        resolve(new Blob(chunks, { type: recorder.mimeType || 'video/webm' }));
      recorder.onerror = () => reject(Error('导出失败'));
    });
    result.catch(() => {});
    recorder.start();
    for (const s of scenes) {
      if (page !== 'film12' || rk12 !== keySnap) throw Error('已离开预览，导出取消');
      const vs = await Promise.all(
        s.ids.map(
          (id) =>
            new Promise((resolve, reject) => {
              const v = document.createElement('video');
              videos.push(v);
              v.muted = true;
              v.playsInline = true;
              v.preload = 'auto';
              const t = setTimeout(() => reject(Error('有片段无法读取')), 4500);
              v.onloadeddata = () => {
                clearTimeout(t);
                resolve(v);
              };
              v.onerror = () => {
                clearTimeout(t);
                reject(Error('有片段无法读取'));
              };
              v.src = source12(videoFor12(id));
            }),
        ),
      );
      if (ctx) {
        vs[0].muted = false;
        ctx.createMediaElementSource(vs[0]).connect(mix);
      }
      total += sceneLength12(vs);
      if (total > 180000) throw Error('超过 3 分钟，请减少片段');
      await Promise.all(vs.map((v) => v.play()));
      const duration = sceneLength12(vs);
      const panelH = vs.length === 2 ? 283 : 566;
      await new Promise((resolve, reject) => {
        const begin = performance.now();
        const step = (now) => {
          if (page !== 'film12' || rk12 !== keySnap) {
            reject(Error('已离开预览，导出取消'));
            return;
          }
          g.fillStyle = '#17251d';
          g.fillRect(0, 0, 360, 640);
          const remaining = vs.filter((v) => !v.ended);
          if (s.layout === 0 && remaining.length === 1)
            rectVideo12(g, remaining[0], 0, 0, 360, 566);
          else if (vs.length === 2 && s.layout === 2)
            vs.forEach((v, j) => rectVideo12(g, v, j * 180, 0, 180, 566));
          else vs.forEach((v, j) => rectVideo12(g, v, 0, j * panelH, 360, panelH));
          g.font = '600 18px sans-serif';
          g.fillStyle = '#fff9e9';
          g.fillText(
            s.ids.map((id) => dinerDisplayName(videoFor12(id)?.owner || '')).join('、') +
              ' · ' +
              dateLabel12(keySnap),
            18,
            594,
            324,
          );
          if (s.caption) g.fillText(s.caption, 18, 619, 324);
          if (now - begin >= duration) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      vs.forEach((v) => v.pause());
    }
    recorder.stop();
    const data = await result;
    if (!data.size) throw Error('没有生成可用视频');
    const a = document.createElement('a'),
      url = URL.createObjectURL(data);
    a.href = url;
    a.download = '玉食-这顿做饭片.' + (data.type.includes('mp4') ? 'mp4' : 'webm');
    const stored = await prepareLocalAsset12('video', { url });
    stored.film = true;
    stored.mealKey = keySnap;
    store12().clips[stored.id] = stored;
    r.savedFilm = stored.id;
    a.click();
    db.exported = true;
    persist();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    node.textContent = '已生成短片';
  } catch (e) {
    if (recorder?.state === 'recording') recorder.stop();
    if (node.isConnected) node.textContent = e.message || '合成失败，仍可回看房间片段。';
  } finally {
    videos.forEach((v) => v.pause());
    stream?.getTracks().forEach((t) => t.stop());
    if (ctx) ctx.close();
    exporting12 = false;
  }
}
function editMembers12(k, kind) {
  const card = kind === 'card',
    r = card ? null : tagged12(k);
  const active = card ? store12().shared[k] || [] : r?.members || [];
  const list = sharingFriendNames(active);
  sheet(
    card ? '共享这张餐卡' : '邀请进入视频房间',
    note(
      card
        ? '只共享这餐的记录和照片，不改变用餐人数，也不会给对方开通房间权限。'
        : '只开放这个视频房间，不会邀请对方看餐卡，也不把对方计入餐食份数。',
    ) +
      cardHTML12(
        list
          .map(
            (name) =>
              '<label class="listrow"><input class="ck access12" type="checkbox" value="' +
              E(name) +
              '" ' +
              (active.includes(name) ? 'checked' : '') +
              '>' +
              dinerLabel(name) +
              '</label>',
          )
          .join(''),
      ) +
      '<p class="quiet12">原型仅模拟权限，不发送真实邀请。</p>' +
      btn('保存选择', card ? 'setCardShare12:' + k : 'setRoomMembers12'),
  );
}
function cardHTML12(x) {
  return card(x);
}
render = function (keep = false) {
  beforeRender12(keep);
  if (page === 'profile') renderProfileShelf();
  if (page === 'library12') showLibrary12();
  if (page === 'room12') showRoom12();
  if (page === 'film12') showFilm12();
  if (page === 'meal' || page === 'record') {
    const v = $('.view');
    v?.querySelector('.media5')?.remove();
    if (page === 'record') {
      const badge = v.querySelector('.cover > .pill');
      if (badge)
        badge.textContent = (store12().shared[dest12()] || []).length
          ? '已完成 · 已共享'
          : '已完成 · 仅自己';
      const old = [...v.querySelectorAll('.section')].find((x) =>
        x.textContent.includes('今晚做饭片'),
      );
      if (old) {
        const next = old.nextElementSibling;
        if (next?.classList.contains('card')) next.remove();
        old.remove();
      }
    }
    const k = dest12(),
      bar = $('.bar'),
      old = $('.bar [data-do="v3FromMeal"]');
    let roomInBar = false;
    if (page === 'meal' && bar) {
      const label = tagged12(k) ? '视频房间' : '一起拍';
      if (old) {
        old.dataset.do = 'roomOpen12:' + k;
        old.textContent = label;
      } else bar.insertAdjacentHTML('beforeend', btn(label, 'roomOpen12:' + k, 'light'));
      roomInBar = true;
    }
    drawPanel12(k, !roomInBar);
  }
  if (page === 'cook') {
    const c = $('.bar [data-do="v3FromMeal"]');
    if (c) c.textContent = '拍下这一步';
  }
  if (page === 'finish') {
    const b = $('.bar [data-do="finishmovie"]');
    if (b) b.textContent = '完成并打开视频房间';
  }
  if (page === 'plan') {
    $('.planFrame')
      ?.querySelectorAll('.slot4')
      .forEach((b, i) => {
        const k = key(day, slots[i]),
          p = db.plans[k] || p0();
        if (!titleMeal(p) && !p.done && (photos12(k).length || tagged12(k))) {
          const sub = b.querySelector('.slotSub');
          if (sub)
            sub.textContent = photos12(k).length ? '未排菜 · 有餐卡照片' : '未排菜 · 有视频房间';
        }
      });
  }
  if (page === 'shop') {
    const p = $('.view [data-do="go:pantry"]');
    if (p) p.textContent = '家里已有';
  }
  if (page === 'pantry') {
    const t = $('.view .title');
    if (t) t.textContent = '家里已有';
  }
};
handle = function (a, v) {
  if (page === 'film12' && ['back', 'tab', 'jump', 'go'].includes(a)) stopFilm12();
  switch (a) {
    case 'mealPhoto12':
      return openRoomCapture12('photo', v, 2);
    case 'v3Record':
      return openRoomCapture12('photo', v, 2);
    case 'v3FromMeal':
      return page === 'cook'
        ? openRoomCapture12('step', key(), step === 0 ? 0 : 1)
        : openRoomCapture12('photo', key(), 2);
    case 'roomOpen12':
      return setRoom12(v);
    case 'roomCam12': {
      const r = tagged12(rk12);
      if (r) return openRoomCapture12('room', rk12, r.phase);
      return;
    }
    case 'capSave': {
      const c = capture5;
      if (!c?.media) return;
      if (c.media.kind === 'video') {
        if (c.media.url && !c.media.storedAsset)
          return saveUploadedCapture12(c, () => saveVideo12(c));
        return saveVideo12(c);
      }
      if (c.k) return saveCapture5(c.k);
      return beforeHandle12(a, v);
    }
    case 'capHow':
      if (capture5?.scope12) return;
      return beforeHandle12(a, v);
    case 'simulatePhoto12': {
      const person = (store12().shared[v] || [])[0];
      if (!person) return;
      (store12().photos[v] || (store12().photos[v] = [])).push(storeAsset12('photo', null, person));
      persist();
      return render(true);
    }
    case 'photoPlay12': {
      const k = dest12(),
        x = photos12(k).find((y) => y.id === v);
      if (x) return previewAsset12(x);
      return;
    }
    case 'clipPlay12': {
      const x = videoFor12(v);
      if (!x) return;
      if (
        (page === 'library12' && x.owner === '我') ||
        (page === 'room12' && onRoomLinks12(tagged12(rk12)).some((y) => y.id === v))
      )
        return previewAsset12(x);
      return;
    }
    case 'attachLibrary12': {
      const x = videoFor12(v);
      if (!x || x.owner !== '我' || page !== 'library12') return;
      const rooms = Object.keys(store12().rooms);
      return sheet(
        '加到哪个视频房间？',
        rooms.length
          ? card(
              rooms
                .map((k, i) =>
                  row(dateLabel12(k), describeKey12(k), 'movie', 'chooseLibRoom12:' + i + '|' + v),
                )
                .join(''),
            )
          : note('还没有视频房间。先到某顿饭的「照片与视频」补一段视频，再把素材加进去。'),
      );
    }
    case 'chooseLibRoom12': {
      const [i, id] = v.split('|'),
        k = Object.keys(store12().rooms)[+i],
        x = videoFor12(id),
        r = tagged12(k);
      if (!r || x?.owner !== '我') return;
      return sheet(
        '加到视频房间？',
        note(
          dateLabel12(k) +
            ' · ' +
            E(describeKey12(k)) +
            (r.members.length ? '。加进去后房间成员可以看。' : '。这个房间目前只有你。'),
        ) + btn('确认加入', 'confirmLibRoom12:' + v),
      );
    }
    case 'confirmLibRoom12': {
      const [i, id] = v.split('|'),
        k = Object.keys(store12().rooms)[+i],
        x = videoFor12(id),
        r = tagged12(k);
      if (!r || x?.owner !== '我') return;
      const ok = addLink12(r, id);
      persist();
      render(true);
      return toast(ok ? '已加入视频房间，原片仍在素材库' : '这段已经在房间里');
    }
    case 'cardShare12':
      return editMembers12(v, 'card');
    case 'roomMembers12':
      return editMembers12(rk12, 'room');
    case 'setCardShare12':
    case 'setRoomMembers12': {
      const active = a === 'setCardShare12' ? store12().shared[v] : tagged12(rk12)?.members;
      const allowed = new Set(sharingFriendNames(active));
      const list = [...document.querySelectorAll('.access12:checked')]
        .map((x) => x.value)
        .filter((x) => allowed.has(x));
      if (a === 'setCardShare12') store12().shared[v] = list;
      else {
        const r = tagged12(rk12);
        if (!r) return;
        r.members = list;
      }
      persist();
      render(true);
      return toast(a === 'setCardShare12' ? '餐卡共享已更新' : '房间成员已更新');
    }
    case 'roomPhase12': {
      const r = tagged12(rk12);
      if (!r || !phase12[+v]) return;
      r.phase = +v;
      persist();
      return render(true);
    }
    case 'roomMoment12': {
      const r = tagged12(rk12);
      if (!r) return;
      r.stepMoments[r.phase] = next12();
      persist();
      return toast('已准备下一幕');
    }
    case 'simulate12': {
      const r = tagged12(rk12);
      if (!r?.members.length) return;
      const x = storeAsset12('video', null, r.members[0]);
      store12().clips[x.id] = x;
      const last = [...r.links]
        .reverse()
        .find(
          (l) =>
            l.phase === r.phase &&
            l.moment === r.stepMoments[r.phase] &&
            videoFor12(l.id)?.owner === '我',
        );
      r.links.push({
        id: x.id,
        phase: r.phase,
        moment: last?.moment || activeMom12(r),
        included: true,
      });
      persist();
      return render(true);
    }
    case 'makeFilm12': {
      const r = tagged12(rk12);
      if (!r) return;
      const scenes = cutScenes12(onRoomLinks12(r), videoFor12);
      if (!scenes.length) return toast('至少选一段视频');
      r.film = scenes;
      filmIndex12 = 0;
      persist();
      return set('film12');
    }
    case 'lastFilm12':
      filmIndex12 = 0;
      return set('film12');
    case 'filmPrev12':
    case 'filmNext12': {
      const r = tagged12(rk12);
      if (!r) return;
      const n = safeFilm12(r).length;
      stopFilm12();
      filmIndex12 = Math.max(0, Math.min(n - 1, filmIndex12 + (a === 'filmPrev12' ? -1 : 1)));
      return drawScene12(true);
    }
    case 'filmPlay12':
      return playFilm12();
    case 'filmExport12':
      return export12();
    case 'finishmovie': {
      const k = key();
      if (!titleMeal(meal())) return;
      beforeFinish12(false);
      return setRoom12(k, 2);
    }
    case 'resetok':
      clipSrc12.forEach((url) => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
      clipSrc12.clear();
      if (
        mealMediaDatabase ||
        Object.values(db.flow12?.clips || {}).some((asset) => asset.local) ||
        Object.values(db.flow12?.photos || {})
          .flat()
          .some((asset) => asset.local)
      )
        mealMediaRequest('readwrite', (files) => files.clear()).catch(() => {});
      stopFilm12();
      rk12 = '';
      return beforeHandle12(a, v);
    default:
      return beforeHandle12(a, v);
  }
};
document.addEventListener('change', (e) => {
  if (!e.target.dataset.roomSelect12 || page !== 'room12') return;
  const r = tagged12(rk12),
    l = r?.links.find((l) => l.id === e.target.dataset.roomSelect12);
  if (!l) return;
  l.included = e.target.checked;
  persist();
  const b = $('.bar [data-do="makeFilm12"]');
  if (b) b.disabled = !onRoomLinks12(r).some((x) => x.included);
});
render();

// 周餐单与素材入口
const previousRender13 = render,
  previousHandle13 = handle,
  previousVideo13 = saveVideo12;
function mealSummary13(d, s) {
  const k = key(d, s),
    p = db.plans[k] || p0(),
    r = tagged12(k),
    photos = photos12(k),
    title = titleMeal(p);
  const photosCount = photos.length,
    clipCount = r ? onRoomLinks12(r).length : 0,
    filmCount = r ? safeFilm12(r).length : 0;
  const extras = [
    title || p.done ? p.serves + ' 人份' : '',
    photosCount ? photosCount + ' 张照片' : '',
    filmCount ? '做饭片' : clipCount ? clipCount + ' 段视频' : r ? '有视频房间' : '',
  ].filter(Boolean);
  const pick = p.ids.map((id) => get(id)).find((x) => x && recipePhoto5(x.exampleBase || x.id));
  const img = photos[0]
    ? source12(photos[0])
    : !p.done && pick
      ? recipePhoto5(pick.exampleBase || pick.id)
      : null;
  return { p, title, extras, img, content: !!(title || p.done || photosCount || r) };
}
function renderMeals13() {
  const v = $('.view'),
    t = $('.top strong');
  if (t) t.textContent = '餐单';
  if (!v) return;
  const showSnack = !!db.plans[key(day, '加餐')] || mealSummary13(day, '加餐').content;
  const names = showSnack ? slots : slots.filter((s) => s !== '加餐');
  v.innerHTML =
    '<div class="weekRange13"><h1>12 月 7–13 日</h1></div><div class="week week13" aria-label="选择日期">' +
    weekMap(
      (n, i) =>
        '<button type="button" data-do="day:' +
        i +
        '" aria-pressed="' +
        (i === day) +
        '" class="' +
        (i === day ? 'sel' : '') +
        '"><span>周' +
        dows[((i % 7) + 7) % 7] +
        '</span><b>' +
        n +
        '</b></button>',
    ).join('') +
    '</div>' +
    '<div class="mealList13" aria-label="当天餐单">' +
    names
      .map((s, i) => {
        const { p, title, extras, img, content } = mealSummary13(day, s);
        return (
          '<button class="mealRow13 ' +
          (content ? 'hasMeal13' : '') +
          '" data-do="slot:' +
          s +
          '" aria-label="' +
          E(s + (title ? '，' + title : '') + (p.done ? '，已做' : '')) +
          '">' +
          '<span class="mealLead13">' +
          (img
            ? '<img alt="" src="' + E(img) + '">'
            : '<span aria-hidden="true">' + s[0] + '</span>') +
          '</span><span class="mealCopy13"><span class="mealName13">' +
          s +
          '</span>' +
          '<span class="mealTitle13">' +
          E(title || (extras.length ? '还没排菜' : '安排这一餐')) +
          '</span>' +
          (extras.length ? '<span class="mealFacts13">' + E(extras.join(' · ')) + '</span>' : '') +
          '</span>' +
          '<span class="mealRight13">' +
          (p.done ? pill('已做') : title ? pill('已安排') : '') +
          svg(content ? 'next' : 'plus') +
          '</span></button>'
        );
      })
      .join('') +
    '</div>';
  $('.bar')?.remove();
  $('#phone').insertAdjacentHTML(
    'beforeend',
    '<button class="addSnack13" data-do="addSnack13" aria-label="给所选日期添加加餐">' +
      svg('plus') +
      '<span>加餐</span></button>',
  );
}
function openShelf13() {
  root('profile');
  set('library12');
}
function renderProfileShelf() {
  const own = Object.values(store12().clips).filter(
    (c) => c.owner === '我' && videoFor12(c.id),
  ).length;
  $('.view [data-do="go:prefs"]')?.insertAdjacentHTML(
    'beforebegin',
    row('素材库', '', 'movie', 'go:library12', '<span class="shelfCount13">' + own + ' 段</span>'),
  );
}
saveVideo12 = function (c) {
  const viaRoom = c.scope12 === 'room' || c.scope12 === 'step';
  previousVideo13(c);
  if (viaRoom) return;
  const t = $('#toast');
  if (!t) return;
  t.innerHTML = '<span>已保存到素材库</span><button data-do="openShelf13">查看</button>';
  t.classList.add('on');
  setTimeout(() => {
    if (t.isConnected && t.querySelector('[data-do="openShelf13"]')) t.classList.remove('on');
  }, 5500);
};
render = function (keep = false) {
  previousRender13(keep);
  if (page === 'plan') renderMeals13();
};
handle = function (a, v) {
  if (a === 'addSnack13') return showSlot4('加餐', day);
  if (a === 'openShelf13') return openShelf13();
  return previousHandle13(a, v);
};
render();

// 视频房间动态
let who14 = '',
  choose14 = false;
const oldRoom14 = setRoom12,
  oldPaint14 = paintCap5,
  oldSave14 = saveVideo12,
  oldHandle14 = handle;
const time14 = (c) =>
  new Date(c.at || Date.now()).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
const caption14 = (s) =>
  String(s ?? '')
    .trim()
    .slice(0, 80);
const order14 = (ls, asset) =>
  ls
    .map((link, i) => ({ link, i, c: asset(link.id) }))
    .filter((x) => x.c?.kind === 'video')
    .sort((a, b) => (a.c.at || 0) - (b.c.at || 0) || a.i - b.i);
setRoom12 = function (k) {
  if (rk12 !== k) {
    who14 = '';
    choose14 = false;
  }
  return oldRoom14(k);
};
cutScenes12 = function (ls, asset, onlyPicked = true) {
  const layout = tagged12(rk12)?.layout ?? 0;
  const queue = order14(ls, asset).filter((x) => !onlyPicked || x.link.included !== false);
  const scenes = [];
  while (queue.length) {
    const first = queue.shift();
    const i = queue.findIndex(
      (x) => x.c.owner !== first.c.owner && (layout !== 0 || x.c.at - first.c.at <= 300000),
    );
    const group = [first];
    if (layout !== 3 && i >= 0) group.push(queue.splice(i, 1)[0]);
    scenes.push({
      layout,
      ids: group.map((x) => x.c.id),
      caption: group
        .map((x) => caption14(x.link.caption))
        .filter(Boolean)
        .join(' · '),
    });
  }
  return scenes;
};
safeFilm12 = function (r) {
  const allowed = new Set(onRoomLinks12(r).map((x) => x.id));
  return (r.film || [])
    .map((s) => ({ ...s, ids: s.ids.filter((id) => allowed.has(id)).slice(0, 2) }))
    .filter((s) => s.ids.length);
};
showRoom12 = function () {
  const r = tagged12(rk12);
  if (!r) return;
  const feed = order14(onRoomLinks12(r), videoFor12),
    authors = ['我', ...r.members];
  if (who14 && !authors.includes(who14)) who14 = '';
  const filtered = who14 ? feed.filter((x) => x.c.owner === who14) : feed;
  const filter =
    authors.length > 1
      ? '<div class="people14" aria-label="按拍摄者筛选">' +
        [['', '全部'], ...authors.map((n) => [n, dinerDisplayName(n)])]
          .map(
            ([k, n]) =>
              '<button data-do="roomFilter14:' +
              E(encodeURIComponent(k)) +
              '" aria-pressed="' +
              (who14 === k) +
              '">' +
              E(n) +
              '</button>',
          )
          .join('') +
        '</div>'
      : '';
  const top =
    '<div class="head14"><div><span>' +
    E(dateLabel12(rk12)) +
    '</span><h1 class="title">' +
    E(describeKey12(rk12)) +
    '</h1></div><button data-do="roomMembers12">' +
    (r.members.length ? '成员 ' + authors.length : '邀请一起拍') +
    '</button></div>';
  const header =
    '<div class="strip14"><span>' +
    filtered.length +
    ' 段</span><div>' +
    (safeFilm12(r).length ? '<button data-do="lastFilm12">上次短片</button>' : '') +
    (feed.length
      ? '<button data-do="chooseMode14">' + (choose14 ? '完成选择' : '选择入片') + '</button>'
      : '') +
    '</div></div>';
  const posts = filtered.length
    ? '<div class="feed14">' +
      filtered
        .map(({ link, c }) => {
          const owner = dinerDisplayName(c.owner);
          return (
            '<article class="post14"><header><span class="avatar14">' +
            E(Array.from(owner)[0]) +
            '</span><strong>' +
            E(owner) +
            '</strong><time datetime="' +
            new Date(c.at || Date.now()).toISOString() +
            '">' +
            time14(c) +
            '</time></header>' +
            '<button class="cover14" data-do="clipPlay12:' +
            c.id +
            '" aria-label="' +
            E('播放' + owner + '拍的片段') +
            '"><video src="' +
            E(source12(c)) +
            '"' +
            (c.sample ? ' poster="' + wok5 + '"' : '') +
            ' muted playsinline preload="metadata"></video><span class="play14" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l10 6-10 6z" fill="currentColor"/></svg></span></button>' +
            (link.caption ? '<p class="caption14">' + E(link.caption) + '</p>' : '') +
            (choose14 || c.owner === '我'
              ? '<div class="act14">' +
                (c.owner === '我'
                  ? '<button data-do="editCaption14:' +
                    c.id +
                    '">' +
                    (link.caption ? '编辑备注' : '加备注') +
                    '</button>'
                  : '') +
                (choose14
                  ? '<label><input type="checkbox" data-room-select12="' +
                    c.id +
                    '" ' +
                    (link.included !== false ? 'checked' : '') +
                    '>入片</label>'
                  : '') +
                '</div>'
              : '') +
            '</article>'
          );
        })
        .join('') +
      '</div>'
    : '<div class="roomEmpty12">' +
      svg('movie') +
      '<strong>' +
      (who14 ? E(dinerDisplayName(who14)) + '还没拍片段' : '还没有片段') +
      '</strong><small>' +
      (who14 ? '切回「全部」可以看其他片段。' : '看到想留的就拍一段。') +
      '</small></div>';
  const demo = r.members.length
    ? '<div class="demoLine12"><button data-do="simulate12">模拟 ' +
      E(dinerDisplayName(r.members[0])) +
      ' 补拍</button><small>原型演示</small></div>'
    : '';
  $('.view').innerHTML =
    top +
    filter +
    header +
    posts +
    (who14 ? '<p class="quiet12">筛选只影响回看，短片仍使用房间里选中的片段。</p>' : '') +
    demo;
  $('.view').insertAdjacentHTML(
    'afterend',
    '<footer class="bar roomBar12">' +
      btn('拍一段', 'roomCam12') +
      btn('生成竖屏短片', 'makeFilm12', 'light').replace(
        'data-do=',
        (feed.some((x) => x.link.included !== false) ? '' : 'disabled ') + 'data-do=',
      ) +
      '</footer>',
  );
};
paintCap5 = function () {
  oldPaint14();
  const c = capture5;
  if (c?.view !== 'review' || c.media?.kind !== 'video' || !['room', 'step'].includes(c.scope12))
    return;
  $('.capActions5')?.insertAdjacentHTML(
    'afterbegin',
    '<label class="input14"><span class="sr14">备注，可不填</span><input id="capNote14" type="text" maxlength="80" placeholder="写句备注（选填）"></label>',
  );
};
saveVideo12 = function (c) {
  if (!['room', 'step'].includes(c.scope12) || !c.k) return oldSave14(c);
  const r = newRoom12(c.k),
    x = storeAsset12('video', c.media);
  x.mealKey = c.k;
  x.stepIndex = c.stepIndex;
  store12().clips[x.id] = x;
  r.links.push({ id: x.id, included: true, caption: caption14($('#capNote14')?.value) });
  if (!persist()) {
    r.links.pop();
    delete store12().clips[x.id];
    toast('本地存储空间不足');
    return false;
  }
  returnSaved12(c, c.scope12 === 'step' ? '已保存到本餐' : '已加入视频房间');
};
drawScene12 = function (andPlay) {
  const r = tagged12(rk12);
  if (!r || page !== 'film12') return;
  const scenes = safeFilm12(r),
    s = scenes[filmIndex12],
    stage = $('#filmStage12');
  if (!s || !stage) return;
  const c = videoFor12(s.ids[0]);
  stage.innerHTML =
    previewMarkup12(s) +
    '<div class="filmStep12">' +
    E(s.ids.map((id) => dinerDisplayName(videoFor12(id).owner)).join('、')) +
    ' · ' +
    (filmIndex12 + 1) +
    ' / ' +
    scenes.length +
    ' 段</div>' +
    (s.caption ? '<p class="caption14">' + E(s.caption) + '</p>' : '');
  const tiles = stage.querySelector('.filmTiles12');
  if (s.layout === 0 && s.ids.length === 2) {
    tiles.querySelectorAll('video').forEach(
      (v) =>
        (v.onended = () => {
          if ([...tiles.querySelectorAll('video')].some((x) => !x.ended)) {
            v.parentElement.hidden = true;
            tiles.classList.remove('pair12');
          }
        }),
    );
  }
  if (andPlay) [...stage.querySelectorAll('video')].forEach((v) => v.play().catch(() => {}));
};
handle = function (a, v) {
  const r = tagged12(rk12);
  switch (a) {
    case 'roomFilter14': {
      const name = decodeURIComponent(v || '');
      if (page === 'room12' && r && (!name || name === '我' || r.members.includes(name))) {
        who14 = name;
        render(true);
        $('.people14 [aria-pressed=true]')?.focus({ preventScroll: true });
      }
      return;
    }
    case 'chooseMode14':
      if (page === 'room12') {
        choose14 = !choose14;
        render(true);
      }
      return;
    case 'editCaption14': {
      if (page !== 'room12' || videoFor12(v)?.owner !== '我') return;
      const l = onRoomLinks12(r).find((x) => x.id === v);
      if (l)
        sheet(
          '片段备注',
          label(
            '可以留空',
            '<input id="postNote14" maxlength="80" value="' +
              E(l.caption || '') +
              '" placeholder="比如：锅太热了">',
          ) + btn('保存备注', 'saveCaption14:' + v),
        );
      return;
    }
    case 'saveCaption14': {
      if (page !== 'room12' || videoFor12(v)?.owner !== '我') return;
      const l = onRoomLinks12(r).find((x) => x.id === v);
      if (l) {
        l.caption = caption14($('#postNote14')?.value);
        persist();
        render(true);
      }
      return;
    }
    case 'simulate12': {
      if (page !== 'room12' || !r?.members.length) return;
      const c = storeAsset12('video', null, r.members[0]);
      store12().clips[c.id] = c;
      const count = onRoomLinks12(r).filter((x) => videoFor12(x.id)?.owner === c.owner).length;
      r.links.push({ id: c.id, included: true, caption: count % 2 ? '' : '锅太热了！' });
      persist();
      return render(true);
    }
    case 'roomPhase12':
    case 'roomMoment12':
      return;
    case 'makeFilm12':
      choose14 = false;
      break;
    case 'resetok':
      who14 = '';
      choose14 = false;
      break;
  }
  return oldHandle14(a, v);
};
render();
