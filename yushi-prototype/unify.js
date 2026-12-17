// 旧版两个日历共用食谱和搭子，但各自拥有餐次键和关联数据。
// 保留上次打开的日历键；只给另一份日历中发生冲突的餐次重新编号。
function migrateHomes() {
  if (!db.spareHome && !Object.hasOwn(db, 'sharedHome') && !Object.hasOwn(db, 'house')) return true;

  const previous = db;
  try {
    const next = structuredClone(db);
    if (next.spareHome) mergeCalendars(next, next.spareHome);
    // 旧成员名单不能转成对合并后全部库存、待购或餐单的授权。
    if (next.house?.length) next.legacyHouse = next.house;
    for (const link of next.links || []) delete link.shared;
    for (const message of next.messages || [])
      if (message.action === 'spaces') message.action = 'go:prefs';
    delete next.house;
    delete next.sharedHome;
    delete next.spareHome;
    db = next;
    if (!persist()) {
      db = previous;
      return false;
    }
  } catch {
    db = previous;
    return false;
  }
  reloadSlots();
  return true;
}

function mergeCalendars(current, incoming) {
  const mediaTables = ['photos', 'rooms', 'shared', 'inviteCodes'];
  const meals = (home) => {
    const keys = new Set([
      ...Object.keys(home.plans || {}),
      ...Object.keys(home.permissions || {}),
      ...mediaTables.flatMap((table) => Object.keys(home.flow12?.[table] || {})),
      ...(home.records || []).map((record) => record.planKey),
      ...Object.values(home.flow12?.clips || {}).map((clip) => clip.mealKey),
      ...Object.keys(home.sharedBuy3 || {}).map((item) => item.split('|')[0]),
    ]);
    return [...keys].filter((k) => k && splitKey(k)[1]);
  };
  const occupied = new Set(meals(current));
  const toImport = meals(incoming);
  // 先预留另一份日历已有的「晚餐 · 2」，避免迁移晚餐时把它占掉。
  const reserved = new Set([...occupied, ...toImport]);
  const changes = new Map();
  for (const k of toImport) {
    if (!occupied.has(k)) continue;
    const base = k.replace(/ · \d+$/, '');
    let n = 2;
    while (reserved.has(base + ' · ' + n)) n++;
    const destination = base + ' · ' + n;
    reserved.add(destination);
    changes.set(k, destination);
  }
  const keyFor = (k) => changes.get(k) || k;
  function mergeMap(target, source, name, rename = keyFor) {
    if (!source[name]) return;
    const entries = Object.entries(source[name]).map(([k, value]) => [rename(k), value]);
    target[name] = { ...target[name], ...Object.fromEntries(entries) };
  }
  const ids = new Set(current.records.map((record) => record.id));
  for (const record of incoming.records || []) {
    const k = record.planKey;
    if (ids.has(record.id)) {
      const id = crypto.randomUUID();
      if (incoming.plans?.[k]?.done === record.id) incoming.plans[k].done = id;
      record.id = id;
    }
    ids.add(record.id);
    if (changes.has(k)) {
      record.planKey = keyFor(k);
      record.time = dateLabel12(record.planKey);
    }
  }
  const uids = new Set(
    Object.values(current.plans)
      .map((plan) => plan.uid)
      .filter(Boolean),
  );
  for (const plan of Object.values(incoming.plans || {})) {
    if (uids.has(plan.uid)) plan.uid = crypto.randomUUID();
    uids.add(plan.uid);
  }
  for (const name of ['plans', 'permissions', 'approvals', 'assignees'])
    mergeMap(current, incoming, name);
  mergeMap(current, incoming, 'sharedBuy3', (k) => k.replace(/^[^|]+/, keyFor));
  mergeMap(current, incoming, 'picked', (k) => {
    const fields = k.split('|');
    if (fields[1]) fields[1] = keyFor(fields[1]);
    return fields.join('|');
  });

  const offset = current.tickets?.length || 0;
  for (const ticket of incoming.tickets || []) if (ticket.k) ticket.k = keyFor(ticket.k);
  for (const message of incoming.messages || []) {
    if (!message.action) continue;
    message.action = message.action
      .replace(/^(ticket|locate):(\d+)$/, (_, name, index) => name + ':' + (+index + offset))
      .replace(/^roomOpen12:(.+)$/, (_, k) => 'roomOpen12:' + keyFor(k));
  }
  // 保留批次、采购分工、实际数量和小票下标；同名食材不合并数量。
  for (const name of ['pantry', 'manual', 'records', 'tickets', 'messages'])
    current[name] = [...(current[name] || []), ...(incoming[name] || [])];

  if (!incoming.flow12) return;
  const source = incoming.flow12;
  const target = (current.flow12 ??= { photos: {}, shared: {}, clips: {}, rooms: {} });
  for (const photo of Object.values(source.photos || {}).flat())
    if (photo.mealKey) photo.mealKey = keyFor(photo.mealKey);
  for (const [id, clip] of Object.entries(source.clips || {})) {
    if (clip.mealKey) clip.mealKey = keyFor(clip.mealKey);
    // 本机文件的 IndexedDB 键必须保留。只在重复的演示片段上重建标识。
    if (target.clips[id]) {
      if (clip.local && target.clips[id].local) throw new Error('本机视频文件标识冲突');
      const changed = clip.local ? target : source;
      const newId = crypto.randomUUID();
      changed.clips[newId] = { ...changed.clips[id], id: newId };
      delete changed.clips[id];
      for (const room of Object.values(changed.rooms || {})) {
        if (room.savedFilm === id) room.savedFilm = newId;
        if (room.filmIds) room.filmIds = room.filmIds.map((x) => (x === id ? newId : x));
        for (const link of room.links || []) if (link.id === id) link.id = newId;
        for (const scene of room.film || [])
          scene.ids = scene.ids.map((value) => (value === id ? newId : value));
      }
    }
  }
  for (const name of mediaTables) mergeMap(target, source, name);
  target.clips = { ...target.clips, ...source.clips };
}
