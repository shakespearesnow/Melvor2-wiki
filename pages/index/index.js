const { SKILLS, TRAINING_ROUTES } = require('../../utils/game-data.js');

const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'gathering', label: '采集' },
  { key: 'artisan', label: '制造' },
  { key: 'combat', label: '战斗' },
];

Page({
  data: {
    categories: CATEGORIES,
    activeCategory: 'all',
    skills: [],
    keyword: '',
    expandedSkill: '',
    currentRoute: [],
  },

  onLoad() {
    this.applyFilter('all', '');
  },

  applyFilter(category, keyword) {
    const kw = (keyword || '').trim().toLowerCase();
    const list = SKILLS.filter((s) => {
      const inCat = category === 'all' || s.category === category;
      const inKw = !kw || s.name.indexOf(kw) >= 0 || s.en.toLowerCase().indexOf(kw) >= 0;
      return inCat && inKw;
    }).map((s) => Object.assign({}, s, { hasRoute: !!TRAINING_ROUTES[s.id] }));
    this.setData({ skills: list, activeCategory: category, expandedSkill: '', currentRoute: [] });
  },

  switchCategory(event) {
    this.applyFilter(event.currentTarget.dataset.key, this.data.keyword);
  },

  onSearch(event) {
    this.applyFilter(this.data.activeCategory, event.detail.value);
  },

  toggleSkill(event) {
    const id = event.currentTarget.dataset.id;
    if (this.data.expandedSkill === id) {
      this.setData({ expandedSkill: '', currentRoute: [] });
      return;
    }
    const raw = TRAINING_ROUTES[id] || [];
    const route = raw.map((r, i) => ({ idx: i + 1, name: r[0], level: r[1], xp: r[2] }));
    this.setData({ expandedSkill: id, currentRoute: route });
  },
});
