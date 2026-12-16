// 中英文切换：语言偏好存本地 storage，全站页面共用
// 用法：const i18n = require('../../utils/i18n.js');
//   const lang = i18n.getLang(); const t = i18n.getDict(lang);
//   i18n.applyChrome(lang, 'quests')  // 同步 tabBar 与导航栏标题
const STORAGE_KEY = 'melvor2_lang';

const DICT = {
  zh: {
    // 通用
    all: '全部',
    loadMore: '加载更多',
    // 攻略页
    index_title: '冒险者速查手册',
    index_subtitle: '25 项技能 · 练级路线 · 剧情任务里程碑',
    index_search: '搜索技能，如 mining / 采矿',
    cat_gathering: '采集',
    cat_artisan: '制造',
    cat_combat: '战斗',
    index_flagRoute: '路线',
    index_flagTip: '贴士',
    index_tipLabel: '💡 提示',
    index_routeTitle: '练级路线（解锁等级 / 每次经验）',
    index_empty: '没有找到匹配的技能，换个关键词试试。',
    index_footer: '数据来源：melvor2.com · 基于抢先体验 build 27079290',
    // 计算器
    calc_title: '练级与收益计算器',
    calc_subtitle: '用官方经验表，算清楚要刷多少次、多久',
    calc_modeXp: '经验换算',
    calc_modeActions: '练级估算',
    calc_modeQuest: '任务里程',
    calc_xpTitle: '经验换算',
    calc_xpToggleToXp: '切换到按经验查',
    calc_xpToggleToLevel: '切换到按等级查',
    calc_xpLabelLevel: '输入等级 (1-99)',
    calc_xpLabelXp: '输入累计经验值',
    calc_inputPlaceholder: '输入数字',
    calc_actionsTitle: '练级估算',
    calc_actionsSubtitle: '选技能与练级动作，估算所需次数与时间',
    calc_labelSkill: '技能',
    calc_labelAction: '练级动作',
    calc_labelFrom: '起始等级',
    calc_labelTo: '目标等级',
    calc_labelPerHour: '每小时动作次数（按住机效率自定）',
    calc_needWord: '需要',
    calc_perActionPre: '（+',
    calc_perActionSuf: ' XP/次）',
    calc_estTime: '预计耗时',
    calc_questTitle: '剧情任务里程碑',
    calc_questSubtitle: '第一幕 8 个 · 第二幕 9 个，需按顺序完成',
    calc_questPrereq: '前置',
    calc_questReq: '需求',
    calc_questReward: '奖励',
    calc_footer: '经验数据来自官方 Early Access build 27079290 · 估算结果仅供参考',
    // 图鉴
    codex_title: '冒险者图鉴',
    codex_subtitle: '16 技能层级 · 1811 物品 · 192 怪物',
    codex_tabTree: '层级图鉴',
    codex_tabItems: '物品',
    codex_tabMonsters: '怪物',
    codex_treeSearch: '搜索场景或产物，如 Shallow Pools',
    codex_itemSearch: '搜索物品名称或用途',
    codex_itemGeneral: '通用',
    codex_monsterSearch: '搜索怪物或区域',
    codex_treeEmpty: '没有匹配的场景或产物。',
    codex_itemsEmpty: '没有匹配的物品，换个关键词试试。',
    codex_monstersEmpty: '没有匹配的怪物，换个关键词试试。',
    codex_itemsCountPrefix: '共 ',
    codex_itemsCountMid: ' 件 · 已显示 ',
    codex_monstersCountPrefix: '共 ',
    codex_monstersCountMid: ' 个 · 已显示 ',
    codex_footer: '数据来源：melvor2.com · Early Access build 27079290',
    // 任务
    quests_title: '剧情任务',
    quests_subtitle: '全 17 个主线任务 · 第一幕 8 个 · 第二幕 9 个',
    quests_filterAll: '全部',
    quests_filterAct1: '第一幕',
    quests_filterAct2: '第二幕',
    quests_search: '搜索任务名、简介或物品，支持中英文',
    quests_count: '共 17 个任务 · 点击展开详情',
    quests_stepsSuffix: ' 步',
    quests_prereqPrefix: '前置：',
    quests_chainStart: '任务链起点',
    quests_prereqTitle: '前提条件',
    quests_prereqQuest: '前置任务',
    quests_prereqSkills: '技能等级',
    quests_none: '无',
    quests_reqPrefix: ' · 需 ',
    quests_reqSuffix: ' 项技能等级',
    quests_act1: '第一幕',
    quests_act2: '第二幕',
    quests_handIn: '上交',
    quests_rewards: '奖励',
    quests_empty: '没有匹配的任务。',
    quests_footer: '数据源自 melvor2.com 官方任务指南 · 共 17 个任务',
    // 我的进度
    tracker_title: '我的技能进度',
    tracker_subtitle: '记录你的等级，自动保存在本机',
    tracker_avgLevel: '平均等级',
    tracker_maxed: '满级技能',
    tracker_totalLevels: '等级总和',
    tracker_reset: '重置全部进度',
    tracker_resetTitle: '重置进度',
    tracker_resetContent: '确定清空全部 25 项技能的等级记录吗？此操作不可撤销。',
    tracker_resetOk: '已重置',
    tracker_resetFail: '重置失败',
    tracker_saveFail: '保存失败',
    tracker_footer: '等级仅保存在当前设备本地 · 满级上限 99',
  },
  en: {
    all: 'All',
    loadMore: 'Load more',
    index_title: "Adventurer's Handbook",
    index_subtitle: '25 skills · training routes · quest milestones',
    index_search: 'Search skills, e.g. mining / 采矿',
    cat_gathering: 'Gathering',
    cat_artisan: 'Artisan',
    cat_combat: 'Combat',
    index_flagRoute: 'Route',
    index_flagTip: 'Tips',
    index_tipLabel: '💡 Tip',
    index_routeTitle: 'Training route (unlock level / XP per action)',
    index_empty: 'No matching skills. Try another keyword.',
    index_footer: 'Source: melvor2.com · Early Access build 27079290',
    calc_title: 'Leveling & XP Calculator',
    calc_subtitle: 'Official XP table — know how many actions and how long it takes',
    calc_modeXp: 'XP Converter',
    calc_modeActions: 'Leveling Estimate',
    calc_modeQuest: 'Quest Milestones',
    calc_xpTitle: 'XP Converter',
    calc_xpToggleToXp: 'Switch to search by XP',
    calc_xpToggleToLevel: 'Switch to search by level',
    calc_xpLabelLevel: 'Enter level (1-99)',
    calc_xpLabelXp: 'Enter total XP',
    calc_inputPlaceholder: 'Enter a number',
    calc_actionsTitle: 'Leveling Estimate',
    calc_actionsSubtitle: 'Pick a skill and training action to estimate actions and time',
    calc_labelSkill: 'Skill',
    calc_labelAction: 'Training action',
    calc_labelFrom: 'From level',
    calc_labelTo: 'To level',
    calc_labelPerHour: 'Actions per hour (tune to your idle rate)',
    calc_needWord: 'needs',
    calc_perActionPre: ' (+',
    calc_perActionSuf: ' XP/action)',
    calc_estTime: 'Estimated time',
    calc_questTitle: 'Quest Milestones',
    calc_questSubtitle: '8 in Act 1 · 9 in Act 2 — complete in order',
    calc_questPrereq: 'Prereq',
    calc_questReq: 'Requirements',
    calc_questReward: 'Rewards',
    calc_footer: 'XP data from official Early Access build 27079290 · estimates for reference only',
    codex_title: "Adventurer's Codex",
    codex_subtitle: '16 skill trees · 1811 items · 192 monsters',
    codex_tabTree: 'Skill Tree',
    codex_tabItems: 'Items',
    codex_tabMonsters: 'Monsters',
    codex_treeSearch: 'Search actions or products, e.g. Shallow Pools',
    codex_itemSearch: 'Search item name or use',
    codex_itemGeneral: 'General',
    codex_monsterSearch: 'Search monster or area',
    codex_treeEmpty: 'No matching actions or products.',
    codex_itemsEmpty: 'No matching items. Try another keyword.',
    codex_monstersEmpty: 'No matching monsters. Try another keyword.',
    codex_itemsCountPrefix: '',
    codex_itemsCountMid: ' items · showing ',
    codex_monstersCountPrefix: '',
    codex_monstersCountMid: ' monsters · showing ',
    codex_footer: 'Source: melvor2.com · Early Access build 27079290',
    quests_title: 'Main Quests',
    quests_subtitle: 'All 17 main quests · 8 in Act 1 · 9 in Act 2',
    quests_filterAll: 'All',
    quests_filterAct1: 'Act 1',
    quests_filterAct2: 'Act 2',
    quests_search: 'Search quest, summary or item',
    quests_count: '17 quests · tap to expand',
    quests_stepsSuffix: ' steps',
    quests_prereqPrefix: 'Prerequisite: ',
    quests_chainStart: 'Start of the chain',
    quests_prereqTitle: 'Prerequisites',
    quests_prereqQuest: 'Prerequisite quest',
    quests_prereqSkills: 'Skill levels',
    quests_none: 'None',
    quests_reqPrefix: ' · ',
    quests_reqSuffix: ' skill reqs',
    quests_act1: 'Act 1',
    quests_act2: 'Act 2',
    quests_handIn: 'Hand in',
    quests_rewards: 'Rewards',
    quests_empty: 'No matching quests.',
    quests_footer: 'Data from the official melvor2.com quest guide · 17 quests',
    tracker_title: 'My Skill Progress',
    tracker_subtitle: 'Track your levels — saved on this device',
    tracker_avgLevel: 'Average level',
    tracker_maxed: 'Maxed skills',
    tracker_totalLevels: 'Total levels',
    tracker_reset: 'Reset all progress',
    tracker_resetTitle: 'Reset progress',
    tracker_resetContent: 'Clear the level records for all 25 skills? This cannot be undone.',
    tracker_resetOk: 'Progress reset',
    tracker_resetFail: 'Reset failed',
    tracker_saveFail: 'Failed to save',
    tracker_footer: 'Levels are stored on this device only · max level 99',
  },
};

// 物品用途标签（数据内为中文，英文模式映射回官网原名）
const TAG_EN = {
  伐木: 'Woodcutting', 任务: 'Quests', 耕种: 'Farming', 牧场: 'Ranching', 生火: 'Firemaking',
  制箭: 'Fletching', 偷窃: 'Thieving', 战斗: 'Combat', 商店: 'Shop', 烹饪: 'Cooking',
  制作: 'Crafting', 符文: 'Runecrafting', 兽具: 'Beastcrafting', 草药: 'Herblore', 狩猎: 'Hunting',
  钓鱼: 'Fishing', 采矿: 'Mining', 锻造: 'Smithing', 升级: 'Upgrade', 魔法: 'Magic', 占星: 'Astrology',
};

// 怪物战斗风格（数据内为中文，英文模式映射回官网原名）
const STYLE_EN = { 近战: 'Melee', 远程: 'Ranged', 魔法: 'Magic' };

const TAB_TEXT = {
  zh: ['攻略', '计算器', '图鉴', '任务', '我的进度'],
  en: ['Guide', 'Calculator', 'Codex', 'Quests', 'Progress'],
};

const NAV_TITLE = {
  zh: { index: '攻略速查', calculator: '练级计算器', codex: '图鉴', quests: '剧情任务', tracker: '我的进度' },
  en: { index: 'Guide', calculator: 'Calculator', codex: 'Codex', quests: 'Quests', tracker: 'Progress' },
};

function getLang() {
  try {
    return wx.getStorageSync(STORAGE_KEY) === 'en' ? 'en' : 'zh';
  } catch (e) {
    return 'zh';
  }
}

function setLang(lang) {
  try {
    wx.setStorageSync(STORAGE_KEY, lang === 'en' ? 'en' : 'zh');
  } catch (e) {
    // 存储失败时仍返回切换结果，仅本次会话生效
  }
}

function toggleLang() {
  const next = getLang() === 'zh' ? 'en' : 'zh';
  setLang(next);
  return next;
}

function getDict(lang) {
  return DICT[lang === 'en' ? 'en' : 'zh'];
}

function tagLabel(tag, lang) {
  return lang === 'en' ? (TAG_EN[tag] || tag) : tag;
}

function styleLabel(style, lang) {
  return lang === 'en' ? (STYLE_EN[style] || style) : style;
}

// 同步 tabBar 文案与当前页导航栏标题（pageKey: index/calculator/codex/quests/tracker）
function applyChrome(lang, pageKey) {
  const texts = TAB_TEXT[lang === 'en' ? 'en' : 'zh'];
  texts.forEach((text, index) => {
    try {
      wx.setTabBarItem({ index, text });
    } catch (e) {
      // 非 tabBar 页面（如预览）忽略
    }
  });
  if (pageKey && NAV_TITLE[lang === 'en' ? 'en' : 'zh'][pageKey]) {
    try {
      wx.setNavigationBarTitle({ title: NAV_TITLE[lang === 'en' ? 'en' : 'zh'][pageKey] });
    } catch (e) {
      // ignore
    }
  }
}

module.exports = {
  DICT, TAG_EN, STYLE_EN, TAB_TEXT, NAV_TITLE,
  getLang, setLang, toggleLang, getDict, tagLabel, styleLabel, applyChrome,
};
