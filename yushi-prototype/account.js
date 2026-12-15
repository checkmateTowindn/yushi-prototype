// 权益、账号均使用本地体验状态，不收集真实登录凭据。
const aiFeatures = ['智能配餐', '智能优化', '图片导入', '菜品识别', '食材识别'];
const sampleLimit = 30;
function refreshPass() {
  const month = localISO(dayOf()).slice(0, 7);
  if (db.aiMonth !== month) {
    db.aiMonth = month;
    db.aiUsed = 0;
  }
  db.trials ??= {};
  if (db.expires && db.expires < Date.now()) db.isVip = false;
}
function canUseAI(name, silent = false) {
  refreshPass();
  if (db.isVip ? db.aiUsed < sampleLimit : !db.trials[name]) return true;
  if (silent) return false;
  sheet(
    '体验次数已用完',
    note(E(name) + (db.isVip ? ' · 下月恢复' : ' · 每项可体验一次')) +
      btn('查看会员', 'vip') +
      btn('手动录入', 'entry8:manual', 'light'),
  );
  return false;
}
function chargeAI(name) {
  refreshPass();
  if (db.isVip) db.aiUsed++;
  else db.trials[name] = true;
  persist();
}
function accountFlow({ art, act, line, field, baseHandle }) {
  function login() {
    $('#phone').classList.add('signedOut');
    sheet(
      '登录玉食',
      art +
        ['微信登录', '手机号验证码登录', 'Apple 登录']
          .map((x, i) => btn(x, 'auth:' + i, i ? 'light' : ''))
          .join('') +
        note('本地体验账号，不会发送短信。'),
    );
  }
  function welcome() {
    sheet(
      '平时和谁一起吃饭？',
      ['一个人', '和搭子', '和家人', '跳过'].map((x) => btn(x, 'habit:' + x, 'light')).join(''),
    );
  }
  function vip() {
    refreshPass();
    sheet(
      '玉食会员',
      `<div class="menuHero">${art}<b>${db.isVip ? '会员体验中' : '普通账号'}</b><small>${db.isVip ? '有效至 ' + new Date(db.expires).toLocaleDateString('zh-CN') : '每项免费体验一次'}</small></div>` +
        card(
          row('短片合成', db.isVip ? '可用' : db.exported ? '已体验' : '剩余 1 次', 'movie') +
            (db.isVip
              ? row(
                  '本月 AI 额度',
                  sampleLimit - db.aiUsed + ' / ' + sampleLimit + ' · 次月刷新',
                  'mix',
                )
              : aiFeatures.map((n) => row(n, db.trials[n] ? '已体验' : '剩余 1 次')).join('')),
        ) +
        (db.isVip
          ? btn('模拟到期', 'expire', 'ghost')
          : line(btn('月度体验', 'subscribe:1'), btn('年度体验', 'subscribe:12')) +
            btn('恢复购买', 'restorePass', 'ghost')) +
        note('演示额度，不会扣款。'),
    );
  }
  function settings() {
    sheet(
      '设置',
      card(
        row('昵称', db.nick, 'me', 'nickname') +
          row('隐私与通知', '', 'mix', 'privacy') +
          row('账号管理', db.method || '体验账号', 'me', 'account') +
          row('意见反馈', '', 'book', 'feedback') +
          row('重置演示数据', '', 'mix', 'reset'),
      ) + btn('退出登录', 'signout', 'light'),
    );
  }
  return {
    render() {
      if (db.loggedOut) login();
      else $('#phone').classList.remove('signedOut');
    },
    actions: {
      settings,
      vip,
      signout() {
        db.loggedOut = true;
        persist();
        root('plan');
      },
      auth(v) {
        db.method = ['微信', '手机号', 'Apple'][v];
        if (v === '1')
          return sheet(
            '验证码登录',
            note('体验号码 · 138 **** 0000') + btn('获取体验验证码', 'code'),
          );
        welcome();
      },
      code() {
        sheet(
          '体验验证码',
          note('本次验证码 123456') +
            field('testCode', '填写体验验证码') +
            btn('登录', 'checkCode'),
        );
      },
      checkCode() {
        if ($('#testCode').value !== '123456') return toast('验证码错误');
        welcome();
      },
      habit(v) {
        db.habit = v;
        db.loggedOut = false;
        persist();
        root('plan');
      },
      account() {
        sheet(
          '账号管理',
          card(
            row('登录方式', db.method || '体验账号', 'me', 'signout') +
              row('注销体验账号', '', 'me', 'deleteAccount'),
          ),
        );
      },
      deleteAccount() {
        sheet(
          '注销体验账号？',
          note('这将清除此版本的本地数据。') + btn('确认注销', 'destroyAccount'),
        );
      },
      destroyAccount() {
        db = blank();
        db.loggedOut = true;
        persist();
        location.reload();
      },
      privacy() {
        sheet(
          '隐私与通知',
          ['个性化推荐', '互动消息', '做饭提醒', '采购提醒']
            .map(
              (x) =>
                `<label class="listrow"><input class="ck prefToggle" type="checkbox" value="${x}" ${db.prefs?.[x] ? 'checked' : ''}>${x}</label>`,
            )
            .join('') + btn('保存', 'saveSettings'),
        );
      },
      saveSettings() {
        db.prefs = Object.fromEntries(
          [...document.querySelectorAll('.prefToggle')].map((x) => [x.value, x.checked]),
        );
        persist();
        render(true);
      },
      feedback() {
        sheet(
          '意见反馈',
          '<textarea id="feedback" placeholder="写下你的建议"></textarea>' +
            btn('保存到本地', 'feedbackDone'),
        );
      },
      feedbackDone() {
        if (!$('#feedback').value.trim()) return;
        db.feedback = $('#feedback').value.trim();
        persist();
        render(true);
        toast('已保存');
      },
      subscribe(v) {
        const date = new Date();
        date.setMonth(date.getMonth() + Number(v));
        db.expires = db.purchase = date.getTime();
        db.isVip = true;
        persist();
        render();
        vip();
      },
      expire() {
        db.expires = Date.now() - 1;
        db.isVip = false;
        persist();
        render();
        vip();
      },
      restorePass() {
        if (!db.purchase || db.purchase < Date.now()) return toast('没有可恢复的体验');
        db.expires = db.purchase;
        db.isVip = true;
        persist();
        render();
        vip();
      },
      suggestSmartMeal(v) {
        if (!canUseAI('智能配餐')) return;
        const old = mealCreation?.suggestions;
        baseHandle('suggestSmartMeal', v);
        if (mealCreation?.suggestions?.length && old !== mealCreation.suggestions)
          chargeAI('智能配餐');
      },
      importGenerate8(v) {
        const impText = $('#importText')?.value.trim() || '';
        if (v === 'link') {
          const url = impText.match(/https?:\/\/[^\s]+/)?.[0];
          if (!url) return toast('请粘贴有效链接');
          return sheet(
            '核对来源',
            note(E(url)) +
              label(
                '菜名和步骤',
                '<textarea id="sourceText" placeholder="补充菜名，每行一个步骤"></textarea>',
              ) +
              btn('生成草稿', 'manualSource') +
              btn('改用图片', 'entry8:photo', 'light') +
              btn('改用视频', 'videoDraft', 'light'),
          );
        }
        if (v === 'text') {
          if (!impText) return toast('请粘贴食谱文字');
          return handle('textDraft', impText);
        }
        if (!photoName) return toast('请选择图片');
        sheet(
          '图片导入',
          note('示例解析 · 请核对食材与做法') +
            btn('体验图片解析', 'demoParse:photo') +
            btn('手动录入', 'entry8:manual', 'light'),
        );
      },
      demoParse(v) {
        if (!canUseAI('图片导入')) return;
        baseHandle('importGenerate8', v);
        if (page === 'draft') chargeAI('图片导入');
      },
      manualSource() {
        const text = $('#sourceText').value.trim(),
          url = $('#importText').value.match(/https?:\/\/[^\s]+/)[0];
        if (!text) return toast('先填写菜名');
        handle('textDraft', text);
        draft.sourceUrls = [url];
        draft.source = '链接导入';
        render();
      },
      textDraft(text) {
        const [name, ...steps] = text
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        draft = {
          items: [],
          steps,
          name,
          time: 0,
          cat: '未分类',
          source: '文字整理',
          kind: '手工校对',
          k: 1,
        };
        set('draft');
      },
    },
  };
}
