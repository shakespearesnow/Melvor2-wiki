const { HIERARCHY, CODEX_ITEMS, CODEX_MONSTERS } = require('../../utils/codex-data.js');
const { SKILLS } = require('../../utils/game-data.js');
const i18n = require('../../utils/i18n.js');

const PAGE_SIZE = 60;
// 内部筛选键保持中文（与数据一致），显示文案按语言映射
const ITEM_CATEGORIES = [
  '全部', '战斗', '偷窃', '升级', '商店', '兽具', '草药', '锻造', '制作', '狩猎',
  '任务', '烹饪', '符文', '制箭', '耕种', '牧场', '伐木', '钓鱼', '生火', '采矿', '占星',
];
const MON_STYLES = ['全部', '近战', '远程', '魔法'];

const SKILL_EN_BY_ID = {};
SKILLS.forEach((s) => { SKILL_EN_BY_ID[s.id] = s.en; });
const SKILL_KEYS = Object.keys(HIERARCHY);

function skillEn(zhKey) {
  const node = HIERARCHY[zhKey];
  return (node && SKILL_EN_BY_ID[node.id]) || zhKey;
}

Page({
  data: {
    lang: 'zh',
    t: {},
    tab: 'tree',
    keyword: '',
    skillFilters: [],
    skillNames: [],
    skillIdx: 0,
    curSkill: null,
    itemFilters: [],
    itemCategory: '全部',
    monFilters: [],
    monStyle: '全部',
    items: [],
    monsters: [],
    itemShown: 0,
    monShown: 0,
    itemTotal: 0,
    monTotal: 0,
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
    const en = lang === 'en';
    const labelOf = (key) => {
      if (key === '全部') return t.all;
      return en ? (i18n.TAG_EN[key] || key) : key;
    };
    const styleOf = (key) => {
      if (key === '全部') return t.all;
      return i18n.styleLabel(key, lang);
    };
    const skillFilters = SKILL_KEYS.map((key) => ({ key, label: en ? skillEn(key) : key }));
    const itemFilters = ITEM_CATEGORIES.map((key) => ({ key, label: labelOf(key) }));
    const monFilters = MON_STYLES.map((key) => ({ key, label: styleOf(key) }));
    this.setData({ lang, t, skillFilters, itemFilters, monFilters }, () => {
      const idx = Math.min(this.data.skillIdx, SKILL_KEYS.length - 1);
      this.buildTree(idx);
      this.refreshItems();
      this.refreshMonsters();
    });
    i18n.applyChrome(lang, 'codex');
  },

  switchTab(event) {
    this.setData({ tab: event.currentTarget.dataset.tab, keyword: '' }, () => {
      if (this.data.tab === 'tree') this.buildTree(this.data.skillIdx);
      else if (this.data.tab === 'item') this.refreshItems();
      else this.refreshMonsters();
    });
  },

  buildTree(idx) {
    const key = SKILL_KEYS[idx];
    const node = HIERARCHY[key];
    if (!node) return;
    const lang = this.data.lang;
    const t = this.data.t;
    const en = lang === 'en';
    const cats = Object.keys(node.cats).map((cat) => ({
      cat,
      rows: node.cats[cat].map((v) => ({
        name: v[0], level: v[1], xp: v[2], products: v[3] || [], icon: v[4] || '',
      })),
    }));
    this.setData({
      skillIdx: idx,
      curSkill: {
        key,
        name: en ? skillEn(key) : key,
        id: node.id,
        cats,
        countText: en ? cats.length + ' categories' : '共 ' + cats.length + ' 类',
      },
      keyword: '',
    });
  },
  pickSkill(event) {
    this.buildTree(Number(event.currentTarget.dataset.idx));
  },
  onTreeSearch(event) {
    const kw = (event.detail.value || '').trim().toLowerCase();
    const key = SKILL_KEYS[this.data.skillIdx];
    const node = HIERARCHY[key];
    if (!node) return;
    const en = this.data.lang === 'en';
    const cats = [];
    Object.keys(node.cats).forEach((cat) => {
      const rows = node.cats[cat]
        .filter((v) => !kw || v[0].toLowerCase().indexOf(kw) >= 0 || (v[3] || []).some((p) => p.toLowerCase().indexOf(kw) >= 0))
        .map((v) => ({ name: v[0], level: v[1], xp: v[2], products: v[3] || [], icon: v[4] || '' }));
      if (rows.length) cats.push({ cat, rows });
    });
    this.setData({
      curSkill: {
        key,
        name: en ? skillEn(key) : key,
        id: node.id,
        cats,
        countText: en ? cats.length + ' categories' : '共 ' + cats.length + ' 类',
      },
      keyword: kw,
    });
  },

  onSearch(event) {
    this.setData({ keyword: event.detail.value }, () => {
      this.refreshItems();
      this.refreshMonsters();
    });
  },
  pickItemCategory(event) {
    this.setData({ itemCategory: event.currentTarget.dataset.cat }, () => this.refreshItems());
  },
  matchItems() {
    const kw = (this.data.keyword || '').trim().toLowerCase();
    const cat = this.data.itemCategory;
    return CODEX_ITEMS.filter((it) => {
      const inCat = cat === '全部' || it[2].indexOf(cat) >= 0;
      const inKw = !kw || it[0].toLowerCase().indexOf(kw) >= 0
        || it[2].some((tg) => tg.toLowerCase().indexOf(kw) >= 0
          || (i18n.TAG_EN[tg] || '').toLowerCase().indexOf(kw) >= 0);
      return inCat && inKw;
    });
  },
  mapItems(list) {
    const lang = this.data.lang;
    const t = this.data.t;
    return list.map((it, i) => ({
      idx: i + 1,
      name: it[0],
      price: it[1],
      tags: it[2].length ? it[2].slice(0, 3).map((tg) => i18n.tagLabel(tg, lang)).join(' · ') : t.codex_itemGeneral,
      icon: it[3] || '',
    }));
  },
  refreshItems() {
    const matched = this.matchItems();
    const items = this.mapItems(matched.slice(0, PAGE_SIZE));
    this.setData({ items, itemTotal: matched.length, itemShown: items.length });
  },
  loadMoreItems() {
    const matched = this.matchItems();
    const shown = Math.min(this.data.itemShown + PAGE_SIZE, matched.length);
    this.setData({ itemShown: shown, items: this.mapItems(matched.slice(0, shown)) });
  },

  pickMonStyle(event) {
    this.setData({ monStyle: event.currentTarget.dataset.style }, () => this.refreshMonsters());
  },
  matchMonsters() {
    const kw = (this.data.keyword || '').trim().toLowerCase();
    const style = this.data.monStyle;
    return CODEX_MONSTERS.filter((m) => {
      const inStyle = style === '全部' || m[3].indexOf(style) >= 0;
      const inKw = !kw || m[0].toLowerCase().indexOf(kw) >= 0
        || m[4].some((a) => a.toLowerCase().indexOf(kw) >= 0)
        || m[3].some((st) => st.toLowerCase().indexOf(kw) >= 0
          || (i18n.STYLE_EN[st] || '').toLowerCase().indexOf(kw) >= 0);
      return inStyle && inKw;
    });
  },
  mapMonsters(list) {
    const lang = this.data.lang;
    return list.map((m, i) => ({
      idx: i + 1,
      name: m[0],
      level: m[1],
      hp: m[2],
      style: m[3].map((st) => i18n.styleLabel(st, lang)).join('/'),
      area: m[4].slice(0, 2).join(lang === 'en' ? ', ' : '、') || '—',
      icon: m[5] || '',
    }));
  },
  refreshMonsters() {
    const matched = this.matchMonsters();
    const monsters = this.mapMonsters(matched.slice(0, PAGE_SIZE));
    this.setData({ monsters, monTotal: matched.length, monShown: monsters.length });
  },
  loadMoreMonsters() {
    const matched = this.matchMonsters();
    const shown = Math.min(this.data.monShown + PAGE_SIZE, matched.length);
    this.setData({ monShown: shown, monsters: this.mapMonsters(matched.slice(0, shown)) });
  },

  onReachBottom() {
    if (this.data.tab === 'item' && this.data.itemShown < this.data.itemTotal) this.loadMoreItems();
    else if (this.data.tab === 'monster' && this.data.monShown < this.data.monTotal) this.loadMoreMonsters();
  },
});
