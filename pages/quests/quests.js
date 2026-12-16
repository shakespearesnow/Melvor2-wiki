const { QUESTS } = require('../../utils/quest-data.js');

function toView(q, idx) {
  return {
    idx: idx + 1,
    act: q.act,
    name: q.name,
    en: q.en || '',
    keywordPool: [q.name, q.summary, q.prereq || '', q.en || '', q.enText || ''].join(' ').toLowerCase(),
    prereq: q.prereq || '',
    summary: q.summary,
    stepCount: q.steps.length,
    steps: q.steps,
    rewards: q.rewards,
  };
}

Page({
  data: {
    acts: [],
    activeAct: 'all',
    keyword: '',
    list: [],
    total: 0,
    expanded: '',
  },

  onLoad() {
    const all = QUESTS.map(toView);
    this._all = all;
    this.setData({
      total: all.length,
      acts: [
        { key: 'all', label: '全部', count: all.length },
        { key: '1', label: '第一幕', count: all.filter((q) => q.act === 1).length },
        { key: '2', label: '第二幕', count: all.filter((q) => q.act === 2).length },
      ],
    }, () => this.applyFilter());
  },

  applyFilter() {
    const activeAct = this.data.activeAct;
    const kw = (this.data.keyword || '').trim().toLowerCase();
    const list = this._all.filter((q) => {
      if (activeAct !== 'all' && String(q.act) !== activeAct) return false;
      if (!kw) return true;
      return q.keywordPool.indexOf(kw) >= 0;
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
    const name = event.currentTarget.dataset.name;
    this.setData({ expanded: this.data.expanded === name ? '' : name });
  },

  noop() {},
});
