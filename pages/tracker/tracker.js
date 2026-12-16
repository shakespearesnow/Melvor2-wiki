const { SKILLS, XP_TOTAL } = require('../../utils/game-data.js');
const store = require('../../utils/progress-store.js');
const i18n = require('../../utils/i18n.js');

function buildCategories(t) {
  return [
    { key: 'all', label: t.all },
    { key: 'gathering', label: t.cat_gathering },
    { key: 'artisan', label: t.cat_artisan },
    { key: 'combat', label: t.cat_combat },
  ];
}

Page({
  data: {
    lang: 'zh',
    t: {},
    categories: [],
    activeCategory: 'all',
    skills: [],
    stats: { total: 0, maxed: 0, avg: 0, avgXp: 0, percent: 0, avgLabel: '0.0', caption: '' },
  },

  onLoad() {
    this.applyLang();
  },

  onShow() {
    if (i18n.getLang() !== this.data.lang) this.applyLang();
    else this.reload();
  },

  onToggleLang() {
    i18n.toggleLang();
    this.applyLang();
  },

  applyLang() {
    const lang = i18n.getLang();
    const t = i18n.getDict(lang);
    this.setData({ lang, t, categories: buildCategories(t) }, () => this.reload());
    i18n.applyChrome(lang, 'tracker');
  },

  reload() {
    const lang = this.data.lang;
    const levels = store.loadLevels();
    const list = SKILLS.map((s) => {
      const lv = levels[s.id] || 1;
      return Object.assign({}, s, {
        level: lv,
        displayName: lang === 'en' ? s.en : s.name,
        expPct: Math.round((XP_TOTAL[lv - 1] / XP_TOTAL[98]) * 1000) / 10,
      });
    });
    this.setData({ skills: list });
    this.computeStats(list);
  },

  computeStats(list) {
    const en = this.data.lang === 'en';
    const levels = list.map((s) => s.level);
    const total = levels.reduce((a, b) => a + b, 0);
    const maxed = levels.filter((l) => l >= 99).length;
    const avg = total / levels.length;
    const avgXp = XP_TOTAL[Math.max(0, Math.round(avg) - 1)] || 0;
    const avgXpText = avgXp.toLocaleString('en-US');
    const percent = Math.round((total / (levels.length * 99)) * 1000) / 10;
    this.setData({
      stats: {
        total: total,
        maxed: maxed,
        avg: Math.round(avg),
        avgLabel: Math.round(avg * 10) / 10,
        avgXp: avgXpText,
        percent: percent,
        caption: en
          ? 'Overall ' + percent + '% · average level ≈ ' + avgXpText + ' XP'
          : '总进度 ' + percent + '% · 平均等级约 ' + avgXpText + ' XP',
      },
    });
  },

  switchCategory(event) {
    this.setData({ activeCategory: event.currentTarget.dataset.key });
  },

  onLevelInput(event) {
    const id = event.currentTarget.dataset.id;
    const value = Math.max(1, Math.min(99, Math.round(Number(event.detail.value) || 1)));
    const result = store.setLevel(id, value);
    if (result.error) {
      wx.showToast({ title: this.data.t.tracker_saveFail, icon: 'none' });
      return;
    }
    const skills = this.data.skills.map((s) =>
      s.id === id
        ? Object.assign({}, s, { level: value, expPct: Math.round((XP_TOTAL[value - 1] / XP_TOTAL[98]) * 1000) / 10 })
        : s
    );
    this.setData({ skills });
    this.computeStats(skills);
  },

  jumpLevel(event) {
    const id = event.currentTarget.dataset.id;
    const delta = Number(event.currentTarget.dataset.delta);
    const skill = this.data.skills.find((s) => s.id === id);
    if (!skill) return;
    const next = Math.max(1, Math.min(99, skill.level + delta));
    const result = store.setLevel(id, next);
    if (result.error) {
      wx.showToast({ title: this.data.t.tracker_saveFail, icon: 'none' });
      return;
    }
    const skills = this.data.skills.map((s) =>
      s.id === id
        ? Object.assign({}, s, { level: next, expPct: Math.round((XP_TOTAL[next - 1] / XP_TOTAL[98]) * 1000) / 10 })
        : s
    );
    this.setData({ skills });
    this.computeStats(skills);
  },

  resetAll() {
    const self = this;
    const t = this.data.t;
    wx.showModal({
      title: t.tracker_resetTitle,
      content: t.tracker_resetContent,
      confirmColor: '#c0392b',
      success(res) {
        if (res.confirm) {
          const result = store.resetLevels();
          if (result.error) {
            wx.showToast({ title: t.tracker_resetFail, icon: 'none' });
            return;
          }
          self.reload();
          wx.showToast({ title: t.tracker_resetOk, icon: 'success' });
        }
      },
    });
  },
});
