const { HIERARCHY, CODEX_ITEMS, CODEX_MONSTERS } = require('../../utils/codex-data.js');

const PAGE_SIZE = 60;
const ITEM_CATEGORIES = [
  '全部', '战斗', '偷窃', '升级', '商店', '兽具', '草药', '锻造', '制作', '狩猎',
  '任务', '烹饪', '符文', '制箭', '耕种', '牧场', '伐木', '钓鱼', '生火', '采矿', '占星',
];
const MON_STYLES = ['全部', '近战', '远程', '魔法'];

Page({
  data: {
    tab: 'tree',
    keyword: '',
    skillNames: [],
    skillIdx: 0,
    curSkill: null,
    itemCategories: ITEM_CATEGORIES,
    itemCategory: '全部',
    monStyles: MON_STYLES,
    monStyle: '全部',
    items: [],
    monsters: [],
    itemShown: 0,
    monShown: 0,
    itemTotal: 0,
    monTotal: 0,
  },

  onLoad() {
    this.setData({ skillNames: Object.keys(HIERARCHY) }, () => this.buildTree(0));
    this.refreshItems();
    this.refreshMonsters();
  },

  switchTab(event) {
    this.setData({ tab: event.currentTarget.dataset.tab, keyword: '' });
  },

  buildTree(idx) {
    const name = this.data.skillNames[idx];
    const node = HIERARCHY[name];
    if (!node) return;
    const cats = Object.keys(node.cats).map((cat) => ({
      cat,
      rows: node.cats[cat].map((v) => ({
        name: v[0], level: v[1], xp: v[2], products: v[3] || [], icon: v[4] || '',
      })),
    }));
    this.setData({ skillIdx: idx, curSkill: { name, id: node.id, cats }, keyword: '' });
  },
  pickSkill(event) {
    this.buildTree(Number(event.currentTarget.dataset.idx));
  },
  onTreeSearch(event) {
    const kw = (event.detail.value || '').trim().toLowerCase();
    const name = this.data.skillNames[this.data.skillIdx];
    const node = HIERARCHY[name];
    if (!node) return;
    const cats = [];
    Object.keys(node.cats).forEach((cat) => {
      const rows = node.cats[cat]
        .filter((v) => !kw || v[0].toLowerCase().indexOf(kw) >= 0 || (v[3] || []).some((p) => p.toLowerCase().indexOf(kw) >= 0))
        .map((v) => ({ name: v[0], level: v[1], xp: v[2], products: v[3] || [], icon: v[4] || '' }));
      if (rows.length) cats.push({ cat, rows });
    });
    this.setData({ curSkill: { name, id: node.id, cats }, keyword: kw });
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
      const inKw = !kw || it[0].toLowerCase().indexOf(kw) >= 0 || it[2].some((t) => t.toLowerCase().indexOf(kw) >= 0);
      return inCat && inKw;
    });
  },
  mapItems(list) {
    return list.map((it, i) => ({
      idx: i + 1, name: it[0], price: it[1], tags: it[2].slice(0, 3).join(' · '), icon: it[3] || '',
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
      const inKw = !kw || m[0].toLowerCase().indexOf(kw) >= 0 || m[4].some((a) => a.toLowerCase().indexOf(kw) >= 0);
      return inStyle && inKw;
    });
  },
  mapMonsters(list) {
    return list.map((m, i) => ({
      idx: i + 1, name: m[0], level: m[1], hp: m[2], style: m[3].join('/'),
      area: m[4].slice(0, 2).join('、') || '—', icon: m[5] || '',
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
