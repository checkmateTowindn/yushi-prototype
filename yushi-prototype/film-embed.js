// 沙盒 iframe 的源文档。使用 srcdoc 传递每餐的设置，支持离线预览。
const filmEmbed = `<!doctype html>
<html lang="zh-CN"
  ><head
    ><meta charset="utf-8" /><meta
      name="viewport"
      content="width=device-width,initial-scale=1,viewport-fit=cover"
    /><meta name="theme-color" content="#f6f5ec" /><title>玉食 · 今晚做饭片</title>
    <style>
      :root {
        --paper: #f6f5ec;
        --card: #fffef8;
        --ink: #202d23;
        --muted: #59675c;
        --line: #dedfd1;
        --jade: #244937;
        --pale: #e4eadb;
        --accent: #f3c877;
        --serif: 'Songti SC', 'Noto Serif CJK SC', 'STSong', 'SimSun', serif;
        font-family:
          -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC',
          sans-serif;
        color: var(--ink);
        background: #e7e9df;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
      }
      button,
      input,
      textarea {
        font: inherit;
      }
      button {
        cursor: pointer;
        color: inherit;
      }
      button:focus-visible,
      a:focus-visible {
        outline: 3px solid #aa6416;
        outline-offset: 3px;
      }
      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .desk {
        min-height: 100dvh;
        display: grid;
        grid-template-columns: 248px 402px;
        gap: 42px;
        align-items: center;
        justify-content: center;
        padding: 26px;
      }
      .rail {
        max-width: 248px;
      }
      .brand {
        font-family: var(--serif);
        font-weight: 800;
        font-size: 24px;
        letter-spacing: 0.17em;
      }
      .rail h1 {
        font-family: var(--serif);
        font-size: 34px;
        line-height: 1.22;
        margin: 18px 0 10px;
      }
      .rail p {
        font-size: 13px;
        line-height: 1.7;
        color: var(--muted);
      }
      .rail nav {
        display: grid;
        gap: 4px;
        margin: 24px 0;
      }
      .jump {
        display: flex;
        gap: 12px;
        align-items: center;
        text-align: left;
        border: 0;
        border-radius: 12px;
        background: transparent;
        padding: 9px 11px;
        font-size: 13px;
      }
      .jump span {
        font-variant-numeric: tabular-nums;
        color: var(--muted);
      }
      .jump.active {
        background: #d6ded0;
        font-weight: 750;
      }
      .reset {
        background: none;
        border: 1px solid #adb9a8;
        border-radius: 12px;
        padding: 8px 12px;
        font-size: 12px;
        margin: 0 6px 6px 0;
      }
      .device {
        width: 402px;
        height: min(862px, calc(100dvh - 52px));
        min-height: 580px;
        background: var(--paper);
        border: 1px solid #bec8ba;
        border-radius: 42px;
        box-shadow:
          0 26px 75px #233b282b,
          0 2px 9px #28372820;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        position: relative;
      }
      .status {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 27px 0;
        min-height: 34px;
        font-size: 12px;
        font-weight: 750;
      }
      .signs {
        letter-spacing: 2px;
      }
      .header {
        padding: 7px 16px 5px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-height: 52px;
      }
      .header strong {
        font-size: 15px;
      }
      .icon {
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
        background: transparent;
        border: 0;
        border-radius: 50%;
      }
      .icon svg,
      .mini svg {
        width: 22px;
        height: 22px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .spacer {
        width: 44px;
      }
      .view {
        flex: 1;
        overflow: auto;
        overscroll-behavior: contain;
        padding: 4px 20px 18px;
        scrollbar-width: thin;
      }
      .bar {
        background: var(--paper);
        padding: 11px 20px max(12px, env(safe-area-inset-bottom));
        border-top: 1px solid var(--line);
        display: grid;
        gap: 8px;
      }
      .homeLine {
        width: 116px;
        height: 4px;
        border-radius: 5px;
        background: var(--ink);
        margin: 0 auto 8px;
        opacity: 0.85;
      }
      .btn {
        width: 100%;
        min-height: 48px;
        border: 0;
        border-radius: 15px;
        background: var(--jade);
        color: white;
        font-weight: 700;
        padding: 11px 14px;
        line-height: 1.2;
      }
      .btn.light {
        background: var(--pale);
        color: var(--jade);
      }
      .btn.text {
        background: none;
        color: var(--jade);
        min-height: 42px;
      }
      .row2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 9px;
      }
      .eyebrow {
        font-size: 11px;
        font-weight: 750;
        letter-spacing: 0.12em;
        color: #43624c;
      }
      .title {
        font: 800 clamp(28px, 7vw, 36px)/1.15 var(--serif);
        margin: 8px 0 9px;
        letter-spacing: -0.02em;
      }
      .sub {
        font-size: 13px;
        line-height: 1.6;
        color: var(--muted);
        margin: 0 0 15px;
      }
      .hero {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        border-radius: 24px;
        background: #cf8860;
        min-height: 195px;
        aspect-ratio: 1.65;
        margin: 14px 0 17px;
      }
      .art {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .hero .art,
      .capture > .art,
      .film > .art {
        position: absolute;
        inset: 0;
      }
      .hero:after,
      .capture:after,
      .film:after {
        content: '';
        position: absolute;
        inset: 32% 0 0;
        background: linear-gradient(transparent 12%, #14241dc9);
        pointer-events: none;
      }
      .herotext,
      .caption {
        position: absolute;
        z-index: 2;
        left: 16px;
        right: 14px;
        bottom: 14px;
        color: white;
      }
      .herotext b {
        font: 800 23px var(--serif);
      }
      .herotext small,
      .caption small {
        display: block;
        margin-bottom: 4px;
        font-size: 11px;
        letter-spacing: 0.09em;
      }
      .badge,
      .pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border-radius: 20px;
        padding: 5px 9px;
        font-size: 11px;
        font-weight: 700;
        background: var(--pale);
        color: var(--jade);
      }
      .hero .badge {
        position: absolute;
        z-index: 2;
        top: 12px;
        left: 12px;
        background: #fcf9ed;
      }
      .section {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 17px 0 8px;
      }
      .section h2 {
        margin: 0;
        font-size: 16px;
      }
      .section small,
      .muted {
        color: var(--muted);
        font-size: 12px;
      }
      .section button {
        border: 0;
        background: none;
        color: var(--jade);
        padding: 9px 0 9px 9px;
        font-size: 12px;
        font-weight: 760;
      }
      .box {
        background: var(--card);
        border: 1px solid var(--line);
        border-radius: 18px;
        overflow: hidden;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 53px;
        padding: 8px 11px;
      }
      .item + .item {
        border-top: 1px solid var(--line);
      }
      .item strong {
        display: block;
        font-size: 13px;
      }
      .item small {
        display: block;
        font-size: 11px;
        color: var(--muted);
        margin-top: 3px;
      }
      .item .grow {
        flex: 1;
        min-width: 0;
      }
      .item .thumb {
        width: 44px;
        height: 39px;
        border-radius: 8px;
        overflow: hidden;
        flex: none;
      }
      .avatar {
        display: inline-grid;
        place-items: center;
        width: 31px;
        height: 31px;
        border-radius: 50%;
        background: #d8e6cd;
        color: #2c523d;
        font-weight: 800;
        font-size: 12px;
        border: 2px solid var(--card);
      }
      .avatar.b {
        background: #f4ddaf;
        color: #784b1d;
      }
      .info {
        background: var(--pale);
        line-height: 1.6;
        color: var(--jade);
        border-radius: 13px;
        padding: 11px 12px;
        font-size: 12px;
        margin-top: 12px;
      }
      .toggle {
        display: flex;
        gap: 4px;
        background: #e7e9df;
        padding: 4px;
        border-radius: 13px;
        margin: 12px 0;
      }
      .toggle button {
        flex: 1;
        min-height: 36px;
        border: 0;
        background: none;
        border-radius: 10px;
        font-size: 13px;
      }
      .toggle .sel {
        background: var(--card);
        font-weight: 750;
        box-shadow: 0 1px 3px #2233221a;
      }
      .capture,
      .film {
        position: relative;
        overflow: hidden;
        isolation: isolate;
        background: #16251f;
        border-radius: 23px;
        aspect-ratio: 4/4.3;
        min-height: 225px;
      }
      .capture .guides {
        position: absolute;
        inset: 12%;
        border: 1px dashed #ffffff98;
        border-radius: 12px;
        z-index: 1;
        pointer-events: none;
      }
      .capture .badge,
      .film .badge {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 3;
        background: #20251bc9;
        color: white;
      }
      .capture .caption {
        font-size: 13px;
      }
      .shutter {
        width: 60px;
        height: 60px;
        border: 3px solid var(--jade);
        border-radius: 50%;
        background: var(--jade);
        box-shadow: inset 0 0 0 4px var(--paper);
        font-weight: 750;
        color: white;
        font-size: 11px;
      }
      .camctl {
        display: grid;
        grid-template-columns: 1fr 65px 1fr;
        align-items: center;
        justify-items: center;
        margin: 13px 0 4px;
      }
      .camctl button:not(.shutter) {
        background: transparent;
        border: 0;
        font-size: 12px;
        min-height: 44px;
      }
      .slots {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .slot {
        border: 1px solid var(--line);
        background: var(--card);
        border-radius: 13px;
        min-height: 74px;
        padding: 9px 4px;
        text-align: center;
        font-size: 12px;
      }
      .slot.selected {
        border-color: var(--jade);
        box-shadow: inset 0 0 0 1px var(--jade);
      }
      .slot small {
        display: block;
        font-size: 10px;
        color: var(--muted);
        margin-top: 4px;
      }
      .label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        font-size: 13px;
        font-weight: 700;
      }
      .label input,
      .label textarea {
        width: 100%;
        border: 1px solid #c6cfbf;
        border-radius: 12px;
        background: var(--card);
        padding: 11px;
        color: var(--ink);
      }
      .label textarea {
        min-height: 64px;
        resize: vertical;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chips .pill button {
        border: 0;
        background: none;
        font-size: 14px;
        padding: 0 3px;
      }
      .film {
        max-width: 270px;
        margin: 0 auto;
        aspect-ratio: 9/16;
        width: min(100%, 216px);
      }
      .film.dual .pair {
        display: grid;
        grid-template-rows: 1fr 1fr;
        position: absolute;
        inset: 0;
      }
      .film.dual .pair > * {
        min-height: 0;
      }
      .play {
        position: absolute;
        z-index: 3;
        inset: 50% auto auto 50%;
        transform: translate(-50%, -50%);
        width: 58px;
        height: 58px;
        border-radius: 50%;
        border: 1px solid #fffc;
        color: white;
        background: #18251b85;
        font-size: 23px;
      }
      .meter {
        width: 100%;
        accent-color: var(--jade);
        margin: 9px 0;
      }
      .check {
        width: 19px;
        height: 19px;
        accent-color: var(--jade);
        flex: none;
      }
      .toast {
        position: absolute;
        z-index: 25;
        bottom: 92px;
        left: 19px;
        right: 19px;
        background: #1f3d2f;
        color: white;
        padding: 12px;
        border-radius: 13px;
        font-size: 13px;
        box-shadow: 0 2px 14px #15251f3b;
        display: none;
      }
      .toast.on {
        display: block;
      }
      .overlay {
        position: absolute;
        inset: 0;
        z-index: 20;
        background: #0c221c66;
        display: flex;
        align-items: end;
      }
      .sheet {
        width: 100%;
        background: var(--paper);
        border-radius: 24px 24px 0 0;
        padding: 13px 20px 22px;
        max-height: 83%;
        overflow: auto;
      }
      .handle {
        height: 4px;
        width: 36px;
        margin: 0 auto 14px;
        border-radius: 10px;
        background: #acb7a6;
      }
      .sheet h2 {
        font: 800 24px var(--serif);
        margin: 8px 0;
      }
      .sheet .sub {
        margin-top: 7px;
      }
      .sheet .btn {
        margin-top: 8px;
      }
      .empty {
        padding: 22px 12px;
        text-align: center;
        font-size: 13px;
        color: var(--muted);
      }
      .guest {
        background: #f5ecd3;
        color: #634b24;
      }
      .art video {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .mobileQA {
        display: none;
      }
      .flag {
        position: absolute;
        z-index: 3;
        right: 10px;
        top: 11px;
        color: #fff;
        background: #28281da8;
        padding: 4px 7px;
        font-size: 10px;
        border-radius: 20px;
      }
      .print-only {
        display: none;
      }
      @media (max-width: 740px) {
        .desk {
          padding: 0;
          display: block;
          min-height: 100dvh;
        }
        .rail {
          display: none;
        }
        .device {
          width: 100%;
          height: 100dvh;
          min-height: 0;
          border: 0;
          border-radius: 0;
          box-shadow: none;
        }
        .mobileQA {
          display: grid;
        }
        .status {
          padding-top: max(7px, env(safe-area-inset-top));
        }
        .view {
          padding-inline: 16px;
        }
        .bar {
          padding-inline: 16px;
        }
      }
      @media (prefers-reduced-motion: no-preference) {
        .view {
          animation: appear 0.19s ease-out;
        }
        @keyframes appear {
          from {
            opacity: 0.7;
            transform: translateY(3px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
      }
    </style></head
  ><body
    ><div class="desk"
      ><aside class="rail"
        ><div class="brand">玉食</div><h1>今晚做饭片</h1
        ><p
          >一顿饭，一张餐卡。自己随手拍，同桌也能补一段。这里可按页面审阅，也能从头点完整条流程。</p
        ><nav id="nav" aria-label="原型页面"></nav
        ><button class="reset" data-action="reset">从头体验</button
        ><button class="reset" data-action="solo">单人分支</button
        ><button class="reset" data-action="empty">无素材分支</button></aside
      ><main class="device" id="app" aria-label="玉食 App 原型"></main></div
    ><input type="file" id="upload" accept="image/*,video/*" hidden />
    <script>
      const $ = (s) => document.querySelector(s);
      const steps = [
        ['home', '今天的晚餐'],
        ['board', '这顿的餐卡'],
        ['cam', '随手拍'],
        ['guest', '同桌补拍'],
        ['done', '这餐做了'],
        ['film', '成片预览'],
        ['history', '饭后回看与复排'],
      ];
      const icons = {
        left: 'M15 18l-6-6 6-6',
        more: 'M5 12h.01 M12 12h.01 M19 12h.01',
        camera: 'M4 7h4l2-3h4l2 3h4v13H4z M15.5 13.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
        plus: 'M12 5v14M5 12h14',
        lock: 'M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3',
      };
      const icon = (n) =>
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[n] + '"/></svg>';
      const esc = (t) =>
        String(t).replace(
          /[&<>"']/g,
          (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
        );
      const btn = (label, action, style = '') =>
        '<button class="btn ' + style + '" data-action="' + action + '">' + label + '</button>';
      const stages = ['备菜', '下锅', '上桌'];
      const artSrc = (k) => {
        const bg = ['#a25541', '#344d3c', '#9b5840'][k],
          dish = ['#d7d5a6', '#262d24', '#e8d8ae'][k];
        const spots = Array.from({ length: k === 0 ? 23 : 28 }, (_, i) => {
          const a = i * 2.39996,
            r = 12 + Math.sqrt(i) * 20,
            x = 196 + Math.cos(a) * r,
            y = 128 + Math.sin(a) * r * 0.78;
          const colors =
            k === 0
              ? ['#e65731', '#ce3c2b', '#649066', '#eeab68']
              : ['#e17e39', '#efb858', '#c34e33', '#e5bf77', '#698353'];
          return (
            '<ellipse cx="' +
            x +
            '" cy="' +
            y +
            '" rx="' +
            (10 + (i % 8)) +
            '" ry="' +
            (6 + (i % 6)) +
            '" fill="' +
            colors[i % colors.length] +
            '" transform="rotate(' +
            i * 26 +
            ' ' +
            x +
            ' ' +
            y +
            ')"/>'
          );
        }).join('');
        return (
          '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="270" viewBox="0 0 400 270"><defs><pattern id="grain" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 3l15 4M-4 12l12 3" stroke="#edcf9c" stroke-opacity=".18" stroke-width=".8"/></pattern><radialGradient id="light"><stop stop-color="#ffdfb0" stop-opacity=".21"/><stop offset="1" stop-color="#0b1e17" stop-opacity=".18"/></radialGradient></defs><rect width="400" height="270" fill="' +
          bg +
          '"/><rect width="400" height="270" fill="url(#grain)"/><ellipse cx="194" cy="147" rx="139" ry="106" fill="#151a13" opacity=".28"/><ellipse cx="195" cy="130" rx="134" ry="103" fill="' +
          dish +
          '"/><ellipse cx="195" cy="129" rx="118" ry="91" fill="none" stroke="' +
          (k === 1 ? '#626858' : '#fbebc4') +
          '" stroke-width="3"/>' +
          (k === 1
            ? '<path d="M294 108l111-15 3 20-109 22" fill="#262d24"/>'
            : '<path d="M312 238l71-128m-60 134 70-129" stroke="#e4bb78" stroke-width="4" stroke-linecap="round"/>') +
          spots +
          '<path d="M153 104q14 4 22-1m49 48q10 12 19 12m-44-69q5-8 18-10m-59 65q10-2 14-9" fill="none" stroke="#526744" stroke-width="3" stroke-linecap="round"/><rect width="400" height="270" fill="url(#light)"/></svg>'
        );
      };
      const art = (k, clip) =>
        clip?.url
          ? clip.type.startsWith('image')
            ? '<img class="art" alt="上传的餐桌素材" src="' + clip.url + '">'
            : '<video class="art" src="' +
              clip.url +
              '" muted playsinline preload="metadata" aria-label="上传的短片"></video>'
          : '<img class="art" alt="' +
            stages[k] +
            '示意插画" src="data:image/svg+xml,' +
            encodeURIComponent(artSrc(k)) +
            '">';
      let st,
        uid = 0,
        timer,
        toastTimer;
      function init(mode = 'shared') {
        clearInterval(timer);
        st?.clips.forEach((c) => {
          if (c.url) URL.revokeObjectURL(c.url);
        });
        st = {
          page: 'home',
          mode,
          clips: [],
          stage: 0,
          actor: 'A',
          note: '',
          complete: false,
          extras: [],
          invited: false,
          selected: new Set(),
          frame: 0,
          playing: false,
          layout: 'auto',
          muted: true,
          previewSaved: false,
          history: null,
        };
        render();
      }
      function add(stage, actor, type = 'video/demo', url = '') {
        const id = ++uid;
        st.clips.push({ id, stage, actor, type, url });
        st.selected.add(id);
      }
      function seed(stage = 2) {
        if (st.clips.length) return;
        add(0, 'A');
        if (stage > 0) {
          add(1, 'A');
          if (st.mode !== 'solo') {
            st.invited = true;
            add(1, 'B');
          }
        }
        if (stage > 1) add(2, 'A', 'image/demo');
      }
      const count = (actor) => st.clips.filter((x) => !actor || x.actor === actor).length;
      const who = (a) => (a === 'B' ? '阿禾' : '我');
      const clipKind = (c) => (c.type.startsWith('image') ? '照片' : '2 秒短片');
      const included = () => st.clips.filter((c) => st.selected.has(c.id));
      const visibleFrames = () => {
        const c = included();
        if (st.layout === 'seq')
          return c
            .slice()
            .sort((a, b) => a.stage - b.stage)
            .map((x) => [x]);
        return stages.flatMap((_, i) => {
          const g = c.filter((x) => x.stage === i),
            a = g.find((x) => x.actor === 'A'),
            b = g.find((x) => x.actor === 'B');
          return a && b
            ? [[a, b], ...g.filter((x) => x !== a && x !== b).map((x) => [x])]
            : g.map((x) => [x]);
        });
      };
      const length = () => visibleFrames().length * 2;
      const canFilm = () =>
        st.clips.length > 1 || st.clips.some((c) => !c.type.startsWith('image'));
      function shell(title, body, footer, back) {
        return (
          '<div class="status"><span>9:41</span><span class="signs" aria-hidden="true">▰▰ ▰</span></div><header class="header">' +
          (back
            ? '<button class="icon" aria-label="返回" data-action="' +
              back +
              '">' +
              icon('left') +
              '</button>'
            : '<span class="spacer"></span>') +
          '<strong>' +
          title +
          '</strong><button class="icon" aria-label="更多和演示入口" data-action="menu">' +
          icon('more') +
          '</button></header><div class="view">' +
          body +
          '</div>' +
          (footer ? '<footer class="bar">' + footer + '</footer>' : '') +
          '<div class="homeLine" aria-hidden="true"></div><div class="toast" id="toast" role="status"></div>'
        );
      }
      function clipsList(actor, edit = false) {
        const arr = st.clips.filter((c) => !actor || c.actor === actor);
        if (!arr.length) return '<div class="empty">还没有素材，吃完再补也行。</div>';
        return arr
          .map(
            (c) =>
              '<div class="item"><div class="thumb">' +
              art(c.stage, c) +
              '</div><div class="grow"><strong>' +
              stages[c.stage] +
              ' · ' +
              who(c.actor) +
              '</strong><small>' +
              clipKind(c) +
              '</small></div>' +
              (edit
                ? '<label title="纳入成片"><input class="check" type="checkbox" data-id="' +
                  c.id +
                  '" aria-label="纳入' +
                  who(c.actor) +
                  stages[c.stage] +
                  '素材" ' +
                  (st.selected.has(c.id) ? 'checked' : '') +
                  '></label>'
                : '') +
              (st.page === 'guest'
                ? '<button class="reset" data-action="remove:' + c.id + '">撤回</button>'
                : '') +
              '</div>',
          )
          .join('');
      }
      function people() {
        return (
          '<div class="item"><span class="avatar">我</span>' +
          (st.mode !== 'solo' ? '<span class="avatar b">禾</span>' : '') +
          '<div class="grow"><strong>' +
          (st.mode === 'solo' ? '一个人也能记录' : '我和阿禾') +
          '</strong><small>' +
          (st.invited ? '同桌已受邀 · ' + count('B') + ' 段补拍' : '仅自己可见；可在本餐邀请同桌') +
          '</small></div></div>'
        );
      }
      function hero(label = '今天 · 晚餐', title = '' + esc(embedCfg.title) + '') {
        return (
          '<div class="hero">' +
          art(2) +
          '<span class="badge">' +
          label +
          '</span><div class="herotext"><small>玉食 · 家常餐桌</small><b>' +
          title +
          '</b></div></div>'
        );
      }
      function stagePicker() {
        return (
          '<div class="slots">' +
          stages
            .map(
              (s, i) =>
                '<button class="slot ' +
                (i === st.stage ? 'selected' : '') +
                '" data-action="stage:' +
                i +
                '" aria-pressed="' +
                (i === st.stage) +
                '">' +
                s +
                '<small>' +
                ['洗切', '翻炒', '摆桌'][i] +
                '</small></button>',
            )
            .join('') +
          '</div>'
        );
      }
      function preview() {
        const f = visibleFrames();
        if (!f.length)
          return '<div class="box empty">没有选入成片的素材。勾选一段，或回餐卡补拍。</div>';
        const a = f[Math.min(f.length - 1, st.frame)],
          dual = a.length === 2;
        return (
          '<div class="film ' +
          (dual ? 'dual' : '') +
          '">' +
          (dual
            ? '<div class="pair">' + a.map((c) => art(c.stage, c)).join('') + '</div>'
            : art(a[0].stage, a[0])) +
          '<span class="badge">' +
          stages[a[0].stage] +
          '</span><span class="flag">' +
          (dual ? '双视角' : '单视角') +
          '</span><button class="play" data-action="play" aria-label="' +
          (st.playing ? '暂停' : '播放') +
          '">' +
          (st.playing ? 'Ⅱ' : '▶') +
          '</button><div class="caption"><small>' +
          a.map((c) => who(c.actor)).join(' / ') +
          '</small><b>今晚做饭片</b></div></div><input aria-label="预览时间轴" class="meter" id="scrub" type="range" min="0" max="' +
          (f.length - 1) +
          '" value="' +
          st.frame +
          '"><div class="muted">' +
          Math.min(st.frame * 2, length()) +
          ' 秒 / ' +
          length() +
          ' 秒 · 原型预览</div>'
        );
      }
      function render(keep = false) {
        const top = keep ? $('.view')?.scrollTop || 0 : 0;
        const p = st.page;
        let body = '',
          footer = '',
          title = '',
          back = '';
        if (p === 'home') {
          title = '今天';
          body =
            '<div class="eyebrow">玉食 / 今日餐单</div><h1 class="title">今晚，吃点什么</h1><p class="sub">已安排晚餐 · ' +
            (st.mode === 'solo' ? '1 人' : '2 人') +
            '</p>' +
            hero() +
            '<div class="section"><h2>这顿饭</h2><span class="pill">约 20 分钟</span></div><div class="box"><div class="item"><div class="thumb">' +
            art(1) +
            '</div><div class="grow"><strong>番茄炒蛋</strong><small>来自我的菜谱</small></div></div><div class="item"><div class="grow"><strong>米饭</strong><small>直接加的菜名</small></div></div></div><div class="info">想留个做饭片？拍到哪儿，记到哪儿。</div>';
          footer =
            btn(st.complete ? '查看这顿饭' : '打开餐卡', 'go:board') +
            (st.history ? btn('回看已记录的晚餐', 'go:history', 'text') : '');
        }
        if (p === 'board') {
          title = '同桌补拍';
          back = '';
          body =
            '<div class="eyebrow">' +
            (st.complete ? '饭后回看' : '今晚 · 晚餐') +
            '</div><h1 class="title">' +
            esc(embedCfg.title) +
            '</h1><p class="sub">' +
            (st.complete ? '这餐已完成 · 还能继续补素材' : '随手拍几秒，吃完再拼。先把饭做好。') +
            '</p><div class="box">' +
            people() +
            '</div><div class="section"><h2>素材</h2><button data-action="go:cam">＋ 拍摄或导入</button></div><div class="box">' +
            clipsList() +
            '</div>' +
            (st.mode !== 'solo'
              ? '<div class="section"><h2>同桌补拍</h2><button data-action="invite">' +
                (st.invited ? '查看邀请' : '邀请同桌') +
                '</button></div><div class="info">对方只会看到这一餐，可以添加和撤回自己的素材。</div>'
              : '<div class="info">单人也能自动顺序成片，不用等别人上传。</div>');
          footer =
            btn(
              st.complete ? (canFilm() ? '去看做饭片' : '回看这餐') : '这餐做了',
              st.complete ? (canFilm() ? 'go:film' : 'go:history') : 'go:done',
            ) + btn('随手拍', 'go:cam', 'light');
        }
        if (p === 'cam') {
          title = st.actor === 'B' ? '阿禾的补拍' : '随手拍';
          back = st.actor === 'B' ? 'go:guest' : 'go:board';
          body =
            '<p class="sub">选一个阶段，每段示例 2 秒。也可从相册补。</p><div class="capture">' +
            art(st.stage) +
            '<div class="guides"></div><span class="badge">示例取景</span><span id="countdown" class="flag">00:02</span><div class="caption">' +
            stages[st.stage] +
            ' · ' +
            who(st.actor) +
            '</div></div><div class="camctl"><button data-action="upload">相册导入</button><button class="shutter" data-action="shoot" aria-label="拍摄模拟短片">拍 2 秒</button><button data-action="' +
            back +
            '">完成</button></div>' +
            stagePicker() +
            '<div class="info">这是可点击演示，按钮使用示例素材，不开启相机。</div>';
          footer = btn('回到餐卡', back, 'light');
        }
        if (p === 'guest') {
          title = '同桌受邀';
          back = 'backhost';
          body =
            '<span class="pill guest">演示视角 · 阿禾</span><h1 class="title">给这顿饭补一段</h1><p class="sub">仅这顿饭的参与者可见。对方的餐单和素材不会被你修改。</p>' +
            hero('同桌邀请', '周二晚饭') +
            '<div class="section"><h2>我加的素材</h2><span class="muted">' +
            count('B') +
            ' 份</span></div><div class="box">' +
            clipsList('B') +
            '</div>';
          footer = btn('拍一段或从相册选', 'guestcam') + btn('切回主理人', 'backhost', 'text');
        }
        if (p === 'done') {
          title = '完成晚餐';
          back = 'go:board';
          body =
            '<div class="eyebrow">做完再记</div><h1 class="title">这餐做了</h1><p class="sub">菜谱和当次备注会留在餐卡，方便下次再排。</p><div class="box"><div class="item"><div class="grow"><strong>番茄炒蛋</strong><small>已从原餐单带入</small></div></div><div class="item"><div class="grow"><strong>米饭</strong><small>直接记录菜名</small></div></div></div><div class="chips" style="margin-top:9px">' +
            st.extras
              .map(
                (v, i) =>
                  '<span class="pill">' +
                  esc(v) +
                  ' <button aria-label="移除' +
                  esc(v) +
                  '" data-action="unextra:' +
                  i +
                  '">×</button></span>',
              )
              .join('') +
            '</div><label class="label">临时加菜<div class="row2" style="grid-template-columns:1fr 92px"><input id="extra" placeholder="比如剩汤" maxlength="22">' +
            btn('添加', 'extra', 'light') +
            '</div></label><label class="label">给下次留一句<textarea id="note" placeholder="比如下次少放半勺盐" maxlength="90">' +
            esc(st.note) +
            '</textarea></label><div class="info">' +
            (canFilm()
              ? '有 ' + count() + ' 份素材，存好餐卡再预览，不会自动发给别人。'
              : '没拍也没关系，餐卡照样能保存和复排。') +
            '</div>';
          footer =
            btn(canFilm() ? '保存并看成片预览' : '仅保存餐卡', 'finish') +
            (canFilm() ? btn('先存餐卡，不做片', 'saveonly', 'text') : '');
        }
        if (p === 'film') {
          title = '成片预览';
          back = st.complete ? 'go:history' : 'go:board';
          body =
            '<div class="toggle"><button class="' +
            (st.layout === 'auto' ? 'sel' : '') +
            '" data-action="layout:auto">自动双视角</button><button class="' +
            (st.layout === 'seq' ? 'sel' : '') +
            '" data-action="layout:seq">顺序拼接</button></div><div id="pv">' +
            preview() +
            '</div><div class="section"><h2>选入片段</h2><span class="muted">' +
            included().length +
            ' / ' +
            count() +
            '</span></div><div class="box">' +
            clipsList(null, true) +
            '</div><div class="info">默认只在这顿餐卡里查看。对外分享前先确认同桌同意使用其片段。</div>';
          footer = btn('保存预览到餐卡', 'savefilm') + btn('导出与分享', 'share', 'light');
        }
        if (p === 'history') {
          title = '晚餐回看';
          back = 'go:home';
          body =
            hero('已完成 · 仅参与者可见', '这顿饭，记下来了') +
            '<div class="section"><h2>这餐吃了什么</h2></div><div class="box">' +
            ['番茄炒蛋', '米饭', ...st.extras]
              .map(
                (x, i) =>
                  '<div class="item"><div class="grow"><strong>' +
                  esc(x) +
                  '</strong><small>' +
                  (i ? '菜名记录' : '可复用菜谱') +
                  '</small></div></div>',
              )
              .join('') +
            '</div>' +
            (st.note ? '<div class="info">下次：' + esc(st.note) + '</div>' : '') +
            '<div class="section"><h2>今晚做饭片</h2><button data-action="' +
            (canFilm() ? 'go:film' : 'go:cam') +
            '">' +
            (canFilm() ? '查看预览' : '饭后补拍') +
            '</button></div><div class="muted">' +
            (count()
              ? (st.previewSaved ? '已保存预览 · ' : '') + count() + ' 份素材'
              : '无视频也可以正常复排') +
            '</div>' +
            (!canFilm() && count()
              ? '<div class="box" style="margin-top:8px">' + clipsList() + '</div>'
              : '');
          footer = btn('再排一次', 'replan') + btn('回到今天', 'go:home', 'text');
        }
        $('#app').innerHTML = shell(title, body, footer, back);
        if (top) $('.view').scrollTop = top;
        $('#nav').innerHTML = steps
          .map(
            (x, i) =>
              '<button class="jump ' +
              (p === x[0] ? 'active' : '') +
              '" data-action="jump:' +
              x[0] +
              '"><span>0' +
              (i + 1) +
              '</span>' +
              x[1] +
              '</button>',
          )
          .join('');
        if (p === 'film') activateMedia();
      }
      function activateMedia() {
        document.querySelectorAll('.film video').forEach((v) => {
          if (st.playing) v.play().catch(() => {});
          else v.pause();
        });
      }
      function nav(p) {
        clearInterval(timer);
        st.playing = false;
        st.frame = 0;
        st.page = p;
        if (p === 'guest') st.actor = 'B';
        if (p === 'board') st.actor = 'A';
        render();
      }
      function toast(s) {
        clearTimeout(toastTimer);
        const el = $('#toast');
        el.textContent = s;
        el.classList.add('on');
        toastTimer = setTimeout(() => el.classList.remove('on'), 2500);
      }
      function sheet(title, desc, html) {
        closeSheet();
        const wrap = document.createElement('div');
        wrap.className = 'overlay';
        wrap.innerHTML =
          '<section class="sheet" role="dialog" aria-modal="true" aria-label="' +
          title +
          '"><div class="handle"></div><h2>' +
          title +
          '</h2><p class="sub">' +
          desc +
          '</p>' +
          html +
          btn('关闭', 'close', 'text') +
          '</section>';
        $('#app').append(wrap);
        wrap.querySelector('button')?.focus();
      }
      function closeSheet() {
        $('.overlay')?.remove();
      }
      function finish(to) {
        if ($('#note')) st.note = $('#note').value;
        st.complete = true;
        st.history = true;
        nav(to);
      }
      async function exportDemo() {
        const frames = visibleFrames();
        if (!frames.length) {
          closeSheet();
          return toast('先选至少一段素材');
        }
        closeSheet();
        if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream)
          return toast('当前浏览器不支持样片录制，可以在原型内预览');
        const selected = frames.flat();
        if (selected.some((x) => x.url))
          return toast('带相册素材仅作选片演示，样片下载请用内置素材');
        const canvas = document.createElement('canvas');
        canvas.width = 540;
        canvas.height = 960;
        const ct = canvas.getContext('2d'),
          images = await Promise.all(
            stages.map(
              (_, i) =>
                new Promise((res, rej) => {
                  const im = new Image();
                  im.onload = () => res(im);
                  im.onerror = rej;
                  im.src = 'data:image/svg+xml,' + encodeURIComponent(artSrc(i));
                }),
            ),
          ).catch(() => null);
        if (!images) return toast('样片素材读取失败');
        const stream = canvas.captureStream(12);
        let rec;
        try {
          rec = new MediaRecorder(stream);
        } catch (e) {
          stream.getTracks().forEach((t) => t.stop());
          return toast('当前浏览器无法录制样片');
        }
        const chunks = [];
        const draw = (frame, i) => {
          ct.fillStyle = '#173124';
          ct.fillRect(0, 0, 540, 960);
          frame.forEach((c, j) => {
            const h = frame.length === 2 ? 365 : 730;
            ct.save();
            ct.beginPath();
            ct.rect(0, j * h, 540, h);
            ct.clip();
            const im = images[c.stage],
              s = Math.max(540 / im.width, h / im.height);
            ct.drawImage(
              im,
              (540 - im.width * s) / 2,
              j * h + (h - im.height * s) / 2,
              im.width * s,
              im.height * s,
            );
            ct.restore();
            ct.font = '22px sans-serif';
            ct.fillStyle = '#fff6df';
            ct.fillText(who(c.actor), 20, j * h + 34);
          });
          ct.fillStyle = '#fff8e6';
          ct.font = 'bold 37px serif';
          ct.fillText('今晚做饭片', 42, 815);
          ct.font = '22px sans-serif';
          ct.fillText(stages[frame[0].stage] + '  ·  ' + (i + 1) + ' / ' + frames.length, 44, 865);
          ct.fillStyle = '#bcd1b8';
          ct.fillText('玉食 · 原型样片', 44, 920);
        };
        rec.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const ty = rec.mimeType || 'video/webm',
            u = URL.createObjectURL(new Blob(chunks, { type: ty }));
          const a = document.createElement('a');
          a.href = u;
          a.download = 'yushi-demo.' + (ty.includes('mp4') ? 'mp4' : 'webm');
          a.click();
          setTimeout(() => URL.revokeObjectURL(u), 30000);
          toast('样片已生成');
        };
        draw(frames[0], 0);
        rec.start();
        toast('正在合成样片，约 ' + frames.length * 2 + ' 秒');
        let i = 1;
        const t = setInterval(() => {
          if (i === frames.length) {
            clearInterval(t);
            rec.stop();
          } else {
            draw(frames[i], i);
            i++;
          }
        }, 2000);
      }
      document.addEventListener('click', (e) => {
        if (e.target.classList.contains('overlay')) return closeSheet();
        const b = e.target.closest('[data-action]');
        if (!b) return;
        const [a, v] = b.dataset.action.split(':');
        switch (a) {
          case 'go':
            if (v === 'cam' && st.page !== 'guest') st.actor = 'A';
            nav(v);
            break;
          case 'jump':
            if (v === 'home') return init();
            if (
              v === 'board' ||
              v === 'cam' ||
              v === 'guest' ||
              v === 'done' ||
              v === 'film' ||
              v === 'history'
            ) {
              if (!count()) seed(v === 'guest' ? 0 : 2);
              if (v === 'history') {
                st.complete = true;
                st.history = true;
              }
              nav(v);
            }
            break;
          case 'reset':
            init(embedCfg.solo ? 'solo' : 'shared');
            nav('board');
            break;
          case 'solo':
            init('solo');
            break;
          case 'empty':
            init('solo');
            nav('done');
            break;
          case 'menu':
            sheet(
              '体验入口',
              '手机端可从这里重置或切换分支。',
              btn('从头体验', 'reset') +
                btn('一个人做饭', 'solo', 'light') +
                btn('没有拍素材，直接完成', 'empty', 'light'),
            );
            break;
          case 'close':
            closeSheet();
            break;
          case 'stage':
            st.stage = +v;
            render(true);
            break;
          case 'upload':
            $('#upload').click();
            break;
          case 'shoot': {
            b.disabled = true;
            const lab = $('#countdown'),
              actor = st.actor,
              stage = st.stage,
              original = st;
            if (lab) lab.textContent = 'REC · 00:01';
            setTimeout(() => {
              if (st !== original) return;
              add(stage, actor);
              if (st.page === 'cam') render(true);
              toast('已添入' + stages[stage] + '素材');
            }, 2000);
            break;
          }
          case 'invite':
            sheet(
              '邀请同桌补拍',
              '邀请码只对应这一顿。这是原型，不会真的发送消息。',
              btn('模拟阿禾打开邀请', 'acceptinvite') +
                btn('复制演示邀请码 YS-2841', 'copy', 'light'),
            );
            break;
          case 'copy':
            navigator.clipboard?.writeText('YS-2841').then(
              () => toast('邀请码已复制'),
              () => toast('邀请码：YS-2841'),
            );
            closeSheet();
            if (!navigator.clipboard) toast('邀请码：YS-2841');
            break;
          case 'acceptinvite':
            st.invited = true;
            nav('guest');
            break;
          case 'guestcam':
            st.actor = 'B';
            nav('cam');
            break;
          case 'backhost':
            nav('board');
            break;
          case 'remove': {
            const c = st.clips.find((x) => x.id === +v && x.actor === 'B');
            if (!c) return;
            if (c.url) URL.revokeObjectURL(c.url);
            st.clips = st.clips.filter((x) => x.id !== c.id);
            st.selected.delete(c.id);
            render(true);
            break;
          }
          case 'extra': {
            const x = $('#extra').value.trim();
            st.note = $('#note').value;
            if (x && !st.extras.includes(x)) {
              st.extras.push(x);
              render(true);
            }
            break;
          }
          case 'unextra':
            st.note = $('#note').value;
            st.extras.splice(+v, 1);
            render(true);
            break;
          case 'finish':
            finish(canFilm() ? 'film' : 'history');
            break;
          case 'saveonly':
            finish('history');
            break;
          case 'layout':
            clearInterval(timer);
            st.playing = false;
            st.layout = v;
            st.frame = 0;
            render(true);
            break;
          case 'play': {
            clearInterval(timer);
            st.playing = !st.playing;
            const repaint = () => {
              const pane = $('#pv');
              if (pane) {
                pane.innerHTML = preview();
                activateMedia();
              }
            };
            repaint();
            if (st.playing)
              timer = setInterval(() => {
                const f = visibleFrames();
                if (st.frame >= f.length - 1) {
                  clearInterval(timer);
                  st.playing = false;
                  st.frame = 0;
                } else st.frame++;
                repaint();
              }, 2000);
            break;
          }
          case 'savefilm':
            if (!included().length) return toast('先选择片段');
            st.previewSaved = true;
            st.complete = true;
            st.history = true;
            nav('history');
            toast('预览已存到餐卡');
            break;
          case 'share':
            if (!included().length) return toast('先选择片段');
            sheet(
              '导出与分享',
              '原型不发布内容。示例素材可合成为静音视频并下载；相册素材仅用于预览演示。',
              (included().some((x) => x.actor === 'B')
                ? '<label class="item"><input id="consent" class="check" type="checkbox"><span>已确认同桌同意对外导出</span></label>'
                : '') + btn('下载演示样片', 'export'),
            );
            break;
          case 'export':
            if ($('#consent') && !$('#consent').checked) {
              $('#consent').focus();
              $('.sheet .sub').textContent = '请先确认同桌同意，再导出含对方素材的版本。';
              return;
            }
            exportDemo();
            break;
          case 'replan':
            sheet(
              '再排一次',
              '带回这次的菜和备注；份数和缺哪些食材需要重新确认。不会复制照片、邀请和旧采购状态。',
              '<div class="box">' +
                ['番茄炒蛋', '米饭', ...st.extras]
                  .map((x) => '<div class="item">' + esc(x) + '</div>')
                  .join('') +
                '</div>' +
                (st.note ? '<div class="info">上次备注：' + esc(st.note) + '</div>' : '') +
                '<label class="label">这次几人吃？<input type="number" inputmode="numeric" min="1" max="12" value="' +
                (st.mode === 'solo' ? 1 : 2) +
                '" id="diners"></label>' +
                btn('确认加入新餐单', 'confirmplan'),
            );
            break;
          case 'confirmplan': {
            const d = $('#diners');
            if (d && !d.checkValidity()) {
              d.reportValidity();
              return;
            }
            const n = Number(d?.value);
            if (!n) {
              d?.focus();
              return;
            }
            closeSheet();
            toast('新餐单已按 ' + n + ' 人演示安排，原记录未更改');
            break;
          }
        }
      });
      document.addEventListener('change', (e) => {
        const t = e.target;
        if (t.dataset.id) {
          const id = +t.dataset.id;
          t.checked ? st.selected.add(id) : st.selected.delete(id);
          clearInterval(timer);
          st.playing = false;
          st.frame = 0;
          render(true);
        }
        if (t.id === 'upload' && t.files?.[0]) {
          const f = t.files[0];
          if (!/^(image|video)\\//.test(f.type)) {
            toast('请选择图片或视频');
            t.value = '';
            return;
          }
          add(st.stage, st.actor, f.type, URL.createObjectURL(f));
          t.value = '';
          render(true);
          toast('已本地导入，不会上传');
        }
      });
      document.addEventListener('input', (e) => {
        if (e.target.id === 'note') st.note = e.target.value;
        if (e.target.id === 'scrub') {
          clearInterval(timer);
          st.playing = false;
          st.frame = +e.target.value;
          const pane = $('#pv'),
            old = pane.querySelector('.film'),
            tmp = document.createElement('div');
          tmp.innerHTML = preview();
          old.replaceWith(tmp.firstChild);
          pane.lastElementChild.textContent = st.frame * 2 + ' 秒 / ' + length() + ' 秒 · 原型预览';
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSheet();
      });
      const embedCfg = /*EMBED_CONFIG*/;
      const originalRender = render;
      function emitDraft() {
        const clips = st.clips;
        parent.postMessage(
          {
            type: 'YUSHI_FILM',
            key: embedCfg.key,
            saved: st.previewSaved,
            draft: { clips, selected: [...st.selected], invited: st.invited, layout: st.layout },
          },
          '*',
        );
      }
      render = function (...a) {
        originalRender(...a);
        if (ready) emitDraft();
      };
      let ready = false;
      init(embedCfg.solo ? 'solo' : 'shared');
      if (embedCfg.initial) {
        const x = embedCfg.initial;
        st.clips = x.clips;
        st.selected = new Set(x.selected);
        st.invited = x.invited;
        st.layout = x.layout;
        uid = Math.max(0, ...st.clips.map((c) => c.id));
      }
      st.complete = !!embedCfg.record;
      st.history = !!embedCfg.record;
      ready = true;
      nav('board');
    </script></body
  ></html
>
`;
