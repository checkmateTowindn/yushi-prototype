const id = location.hash.slice(1),
  body = document.querySelector('#body');
const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
async function api(op, extra = {}) {
  const res = await fetch('/preview-api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, id, ...extra }),
  });
  if (!res.ok) throw Error('邀请已失效');
  return res.json();
}
async function main() {
  try {
    const info = await api('read');
    document.querySelector('#heading').textContent = info.title;
    if (info.kind !== '菜单') {
      body.innerHTML = '<h2>' + esc(info.kind) + '</h2><p>' + esc(info.content) + '</p>';
      return;
    }
    const uid = crypto.randomUUID();
    body.innerHTML = `<form>${info.list.map((x, i) => `<label class="listrow"><input class="ck" type="checkbox" name="food" value="${i}">${esc(x.name)}</label>`).join('')}
<input name="wish" placeholder="写个愿望" maxlength="120"><input name="by" placeholder="怎么称呼你？" required maxlength="20"><input name="note" placeholder="留言" maxlength="120">
<div class="dline"><input name="date" type="date" value="${esc(info.date)}" required><select name="slot" aria-label="餐次">${info.slots.map((s) => '<option ' + (s === '晚餐' ? 'selected' : '') + '>' + esc(s) + '</option>').join('')}</select></div>
<label class="listrow"><input class="ck" name="later" type="checkbox">暂不定时间</label>
<button class="btn">我想吃这个</button><p role="status"></p></form>`;
    const form = body.querySelector('form');
    form.onsubmit = async (e) => {
      e.preventDefault();
      const data = new FormData(form),
        ids = data.getAll('food').map((i) => info.list[+i].id);
      const msg = form.querySelector('p');
      if (!ids.length && !data.get('wish').trim()) {
        msg.textContent = '先选菜或写下愿望';
        return;
      }
      form.querySelector('button').disabled = true;
      try {
        const { receipt } = await api('order', {
          order: {
            uid,
            by: data.get('by'),
            ids,
            note: data.get('note'),
            later: data.has('later'),
            wish: data.get('wish'),
            slot: data.get('slot'),
            day: (Date.parse(data.get('date')) - Date.UTC(2026, 11, 14)) / 86400000,
          },
        });
        body.innerHTML =
          '<div class="receipt"><small>点菜小票</small><h2>' +
          esc(
            [...ids.map((i) => info.list.find((x) => x.id === i).name), data.get('wish')]
              .filter(Boolean)
              .join('、'),
          ) +
          '</h2><p>已送达</p></div><button class="btn light">继续点菜</button>';
        body.querySelector('button').onclick = () => {
          clearInterval(check);
          main();
        };
        const check = setInterval(async () => {
          try {
            const r = await api('status', { receipt });
            body.querySelector('p').textContent = r.status;
            if (r.status.startsWith('已接单')) clearInterval(check);
          } catch {
            clearInterval(check);
            body.querySelector('p').textContent = '邀请已失效';
          }
        }, 1500);
      } catch {
        msg.textContent = '提交失败，请检查邀请是否有效';
        form.querySelector('button').disabled = false;
      }
    };
  } catch {
    body.textContent = '邀请已失效，请让对方重新分享';
  }
}
main();
