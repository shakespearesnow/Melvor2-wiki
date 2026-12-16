// 任务技能等级前提的显示格式化（技能 id → 当前语言的技能名）
const { SKILLS } = require('./game-data.js');
const i18n = require('./i18n.js');

const SKILL_MAP = {};
SKILLS.forEach((s) => { SKILL_MAP[s.id] = s; });

function skillName(id, lang) {
  const s = SKILL_MAP[id];
  if (!s) return id;
  return lang === 'en' ? s.en : s.name;
}

function fmtOne(req, lang) {
  const en = lang === 'en';
  const unit = en ? '' : ' 级';
  let text = skillName(req.skill, lang) + ' ' + req.lvl + unit;
  if (req.altSkill) {
    text += (en ? ' or ' : ' 或 ') + skillName(req.altSkill, lang) + ' ' + req.altLvl + unit;
  }
  return text;
}

function formatReqLevels(list, lang) {
  const l = lang === 'en' ? 'en' : 'zh';
  return (list || []).map((r) => fmtOne(r, l));
}

module.exports = { formatReqLevels, skillName };
