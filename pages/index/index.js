const { SKILLS, TRAINING_ROUTES } = require('../../utils/game-data.js');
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
    keyword: '',
    expandedSkill: '',
    currentRoute: [],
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
    this.setData({ lang, t, categories: buildCategories(t) }, () => {
      this.applyFilter(this.data.activeCategory || 'all', this.data.keyword);
    });
    i18n.applyChrome(lang, 'index');
  },

  applyFilter(category, keyword) {
    const lang = this.data.lang;
    const kw = (keyword || '').trim().toLowerCase();
    const list = SKILLS.filter((s) => {
      const inCat = category === 'all' || s.category === category;
      const inKw = !kw || s.name.indexOf(kw) >= 0 || s.en.toLowerCase().indexOf(kw) >= 0;
      return inCat && inKw;
    }).map((s) => Object.assign({}, s, {
      displayName: lang === 'en' ? s.en : s.name,
      subName: lang === 'en' ? '' : s.en,
      tipText: lang === 'en' ? (s.tipEn || s.tip) : s.tip,
      hasRoute: !!TRAINING_ROUTES[s.id],
    }));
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
