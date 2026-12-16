const { QUESTS } = require('../../utils/quest-data.js');
const i18n = require('../../utils/i18n.js');
const { formatReqLevels, reqChips } = require('../../utils/quest-levels.js');

function toView(q, idx, lang, t) {
  const en = lang === 'en';
  const prereq = en ? q.enPrereq : q.prereq;
  const reqLevels = formatReqLevels(q.reqLevels, lang);
  const baseMeta = q.steps.length + t.quests_stepsSuffix + ' · ' + (prereq ? t.quests_prereqPrefix + prereq : t.quests_chainStart);
  const metaText = reqLevels.length ? baseMeta + t.quests_reqPrefix + reqLevels.length + t.quests_reqSuffix : baseMeta;
  return {
    key: q.order,
    idx: idx + 1,
    act: q.act,
    actLabel: q.act === 1 ? t.quests_act1 : t.quests_act2,
    name: en ? q.en : q.name,
    prereq,
    reqLevels,
    reqChips: reqChips(q.reqLevels, lang),
    metaText,
    summary: en ? q.enSummary : q.summary,
    stepCount: q.steps.length,
    steps: q.steps.map((s) => ({
      n: en ? s.enN : s.n,
      desc: en ? s.enDesc : s.desc,
      hand: (en ? s.enHand : s.hand).map((h, i) => ({ text: h, icon: (s.handIcons || [])[i] || '' })),
      goals: (en ? s.enGoals : s.goals).map((g, i) => ({ text: g, icon: (s.goalIcons || [])[i] || '' })),
    })),
    rewards: (en ? q.enRewards : q.rewards).map((r, i) => ({ text: r, icon: (q.rewardsIcons || [])[i] || '' })),
    searchText: ((q.searchText || '') + ' ' + formatReqLevels(q.reqLevels, 'zh').join(' ') + ' ' + formatReqLevels(q.reqLevels, 'en').join(' ')).toLowerCase(),
  };
}

Page({
  data: {
    lang: 'zh',
    t: {},
    acts: [],
    activeAct: 'all',
    keyword: '',
    list: [],
    total: 0,
    expanded: '',
  },

  onLoad() {
    this.applyLang();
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
    const all = QUESTS.map((q, i) => toView(q, i, lang, t));
    this._all = all;
    this.setData({
      lang,
      t,
      total: all.length,
      expanded: '',
      acts: [
        { key: 'all', label: t.quests_filterAll, count: all.length },
        { key: '1', label: t.quests_filterAct1, count: all.filter((q) => q.act === 1).length },
        { key: '2', label: t.quests_filterAct2, count: all.filter((q) => q.act === 2).length },
      ],
    }, () => this.applyFilter());
    i18n.applyChrome(lang, 'quests');
  },

  applyFilter() {
    const activeAct = this.data.activeAct;
    const kw = (this.data.keyword || '').trim().toLowerCase();
    const list = this._all.filter((q) => {
      if (activeAct !== 'all' && String(q.act) !== activeAct) return false;
      if (!kw) return true;
      return q.searchText.indexOf(kw) >= 0 || q.name.toLowerCase().indexOf(kw) >= 0;
    });
    this.setData({ list });
  },

  switchAct(event) {
    const key = event.currentTarget.dataset.key;
    if (key === this.data.activeAct) return;
    this.setData({ activeAct: key, expanded: '' }, () => this.applyFilter());
  },

  onSearch(event) {
    this.setData({ keyword: event.detail.value, expanded: '' }, () => this.applyFilter());
  },

  toggleQuest(event) {
    const key = event.currentTarget.dataset.key;
    this.setData({ expanded: this.data.expanded === key ? '' : key });
  },

  noop() {},
});
