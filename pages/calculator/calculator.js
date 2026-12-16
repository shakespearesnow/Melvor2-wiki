const { SKILLS, TRAINING_ROUTES, XP_TOTAL } = require('../../utils/game-data.js');
const { QUESTS } = require('../../utils/quest-data.js');
const i18n = require('../../utils/i18n.js');
const { formatReqLevels } = require('../../utils/quest-levels.js');

function buildModes(t) {
  return [
    { key: 'xp', label: t.calc_modeXp },
    { key: 'actions', label: t.calc_modeActions },
    { key: 'quest', label: t.calc_modeQuest },
  ];
}

Page({
  data: {
    lang: 'zh',
    t: {},
    mode: 'xp', // xp | actions | quest
    modes: [],
    // 经验换算
    xpInput: '100',
    xpInputType: 'level', // level | xp
    xpResult: null,
    // 练级估算
    skillPicker: [],
    skillIndex: 0,
    routePicker: [],
    routeIndex: 0,
    fromLevel: 60,
    toLevel: 70,
    actionsPerHour: 1000,
    estimateResult: null,
    // 任务
    quests: [],
  },

  onLoad() {
    this._skills = SKILLS.filter((s) => !!TRAINING_ROUTES[s.id]);
    this.applyLang();
    this.calcXp();
    this.calcEstimate();
  },

  onShow() {
    if (i18n.getLang() !== this.data.lang) this.applyLang();
  },

  onToggleLang() {
    i18n.toggleLang();
    this.applyLang();
  },

  applyLang() {
    const lang = i18n.getLang();
    const t = i18n.getDict(lang);
    const trainable = this._skills;
    const skillPicker = trainable.map((s) => (lang === 'en' ? s.en : s.name));
    const curSkill = trainable[this.data.skillIndex] || trainable[0];
    const route = TRAINING_ROUTES[curSkill.id] || [];
    const quests = QUESTS.map((q) => {
      const en = lang === 'en';
      const levels = formatReqLevels(q.reqLevels, lang);
      const prereqLine = [(en ? q.enPrereq : q.prereq), levels.join(' / ')].filter(Boolean).join(' · ');
      return {
        key: q.order,
        name: en ? q.en : q.name,
        prereqLine,
        req: en ? q.enReq : q.req,
        reward: en ? q.enReward : q.reward,
        actText: en ? 'Act ' + q.act : (q.act === 1 ? '第一幕' : '第二幕'),
      };
    });
    this.setData({ lang, t, modes: buildModes(t), skillPicker, routePicker: route.map((r) => r[0]), quests }, () => {
      this.calcXp();
      this.calcEstimate();
    });
    i18n.applyChrome(lang, 'calculator');
  },

  switchMode(event) {
    this.setData({ mode: event.currentTarget.dataset.key });
  },

  onXpInput(event) {
    this.setData({ xpInput: event.detail.value });
    this.calcXp();
  },

  toggleXpType() {
    this.setData({ xpInputType: this.data.xpInputType === 'level' ? 'xp' : 'level' });
    this.calcXp();
  },

  calcXp() {
    const val = Number(this.data.xpInput);
    if (!val || val < 1 || isNaN(val)) {
      this.setData({ xpResult: null });
      return;
    }
    const en = this.data.lang === 'en';
    let result;
    if (this.data.xpInputType === 'level') {
      const lv = Math.min(99, Math.floor(val));
      const total = XP_TOTAL[lv - 1];
      const next = lv <= 99 ? XP_TOTAL[lv] : null;
      const percent = lv < 99 ? Math.round((total / XP_TOTAL[98]) * 1000) / 10 : 100;
      result = {
        label: en ? 'Level ' + lv : '等级 ' + lv,
        total: total.toLocaleString('en-US'),
        nextLabel: lv < 99 ? (en ? 'To level ' + (lv + 1) : '升到 ' + (lv + 1)) : (en ? 'Max level' : '已达上限'),
        next: next != null && lv < 99 ? (next - total).toLocaleString('en-US') : '—',
        percent,
        caption: en
          ? percent + '% of total XP to level 99'
          : '占 99 级总经验 ' + percent + '%',
      };
    } else {
      const xp = Math.floor(val);
      let lv = 1;
      while (lv < 99 && XP_TOTAL[lv] <= xp) lv++;
      const curBase = XP_TOTAL[lv - 1];
      const toNext = XP_TOTAL[lv] - curBase;
      const progress = toNext > 0 ? (xp - curBase) / toNext : 0;
      const percent = lv < 99 ? Math.round(progress * 1000) / 10 : 100;
      result = {
        label: xp.toLocaleString('en-US') + ' XP',
        total: en ? 'Level ' + lv : '等级 ' + lv,
        nextLabel: en ? 'To next level' : '距下一级',
        next: lv < 99 ? (XP_TOTAL[lv] - xp).toLocaleString('en-US') + ' XP' : (en ? 'Maxed' : '已满级'),
        percent,
        caption: en
          ? percent + '% of total XP to level 99'
          : '占 99 级总经验 ' + percent + '%',
      };
    }
    this.setData({ xpResult: result });
  },

  onSkillChange(event) {
    const idx = Number(event.detail.value);
    const skill = this._skills[idx];
    const route = TRAINING_ROUTES[skill.id] || [];
    this.setData({
      skillIndex: idx,
      routeIndex: 0,
      routePicker: route.map((r) => r[0]),
    });
    this.calcEstimate();
  },

  onRouteChange(event) {
    this.setData({ routeIndex: Number(event.detail.value) });
    this.calcEstimate();
  },

  onNumberInput(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({ [field]: event.detail.value });
    this.calcEstimate();
  },

  calcEstimate() {
    const from = Math.max(1, Math.min(99, Math.round(Number(this.data.fromLevel) || 1)));
    const to = Math.max(from, Math.min(99, Math.round(Number(this.data.toLevel) || from)));
    const needXp = XP_TOTAL[to - 1] - XP_TOTAL[from - 1];
    const skill = this._skills[this.data.skillIndex] || this._skills[0];
    const route = TRAINING_ROUTES[skill.id];
    const action = route[this.data.routeIndex] || route[0];
    const xpPer = action[2];
    const actions = Math.ceil(needXp / xpPer);
    const perHour = Math.max(1, Number(this.data.actionsPerHour) || 1000);
    const minutes = Math.round((actions / perHour) * 60);
    const hours = Math.round((actions / perHour) * 10) / 10;
    const en = this.data.lang === 'en';
    const result = {
      needXp: needXp.toLocaleString('en-US'),
      actionName: action[0],
      xpPer: xpPer.toLocaleString('en-US'),
      actionsText: en ? '≈ ' + actions.toLocaleString('en-US') + ' actions' : '约 ' + actions.toLocaleString('en-US') + ' 次',
      timeText: en ? '≈ ' + hours + ' hours' : '≈ ' + hours + ' 小时',
      caption: en
        ? '≈ ' + minutes + ' minutes · based on your actions per hour, for reference only'
        : '约 ' + minutes + ' 分钟 · 时间为按住机次数估算，仅供参考',
      fromLabel: 'Lv.' + from,
      toLabel: 'Lv.' + to,
    };
    this.setData({ estimateResult: result });
  },
});
