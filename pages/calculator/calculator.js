const { SKILLS, TRAINING_ROUTES, XP_TOTAL } = require('../../utils/game-data.js');
const { QUESTS } = require('../../utils/quest-data.js');

Page({
  data: {
    mode: 'xp', // xp | actions | quest
    modes: [
      { key: 'xp', label: '经验换算' },
      { key: 'actions', label: '练级估算' },
      { key: 'quest', label: '任务里程' },
    ],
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
    const trainable = SKILLS.filter((s) => !!TRAINING_ROUTES[s.id]);
    this._skills = trainable;
    const skillPicker = trainable.map((s) => s.name);
    const firstRoute = TRAINING_ROUTES[trainable[0].id] || [];
    const quests = QUESTS.map((q) => Object.assign({}, q, { actText: q.act === 1 ? '第一幕' : '第二幕' }));
    this.setData({
      skillPicker,
      routePicker: firstRoute.map((r) => r[0]),
      quests,
    });
    this.calcXp();
    this.calcEstimate();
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
    let result;
    if (this.data.xpInputType === 'level') {
      const lv = Math.min(99, Math.floor(val));
      const total = XP_TOTAL[lv - 1];
      const next = lv <= 99 ? XP_TOTAL[lv] : null;
      result = {
        label: '等级 ' + lv,
        total: total.toLocaleString('en-US'),
        nextLabel: lv < 99 ? '升到 ' + (lv + 1) : '已达上限',
        next: next != null && lv < 99 ? (next - total).toLocaleString('en-US') : '—',
        percent: lv < 99 ? Math.round((total / XP_TOTAL[98]) * 1000) / 10 : 100,
      };
    } else {
      const xp = Math.floor(val);
      let lv = 1;
      while (lv < 99 && XP_TOTAL[lv] <= xp) lv++;
      const curBase = XP_TOTAL[lv - 1];
      const toNext = XP_TOTAL[lv] - curBase;
      const progress = toNext > 0 ? (xp - curBase) / toNext : 0;
      result = {
        label: xp.toLocaleString('en-US') + ' XP',
        total: '等级 ' + lv,
        nextLabel: '距下一级',
        next: lv < 99 ? (XP_TOTAL[lv] - xp).toLocaleString('en-US') + ' XP' : '已满级',
        percent: lv < 99 ? Math.round(progress * 1000) / 10 : 100,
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
    const skill = this._skills[this.data.skillIndex];
    const route = TRAINING_ROUTES[skill.id];
    const action = route[this.data.routeIndex];
    const xpPer = action[2];
    const actions = Math.ceil(needXp / xpPer);
    const perHour = Math.max(1, Number(this.data.actionsPerHour) || 1000);
    const minutes = Math.round((actions / perHour) * 60);
    const hours = Math.round((actions / perHour) * 10) / 10;
    const result = {
      needXp: needXp.toLocaleString('en-US'),
      actionName: action[0],
      xpPer: xpPer.toLocaleString('en-US'),
      actions: actions.toLocaleString('en-US'),
      hours: hours,
      minutes: minutes,
      fromLabel: 'Lv.' + from,
      toLabel: 'Lv.' + to,
    };
    this.setData({ estimateResult: result });
  },
});
