// 个人技能等级本地存储
const KEY = 'mi2_skill_levels';

function loadLevels() {
  try {
    const raw = wx.getStorageSync(KEY);
    if (!raw) return {};
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch (e) {
    return {};
  }
}

function saveLevels(levels) {
  try {
    wx.setStorageSync(KEY, JSON.stringify(levels));
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
}

function setLevel(id, level) {
  const levels = loadLevels();
  levels[id] = Math.max(1, Math.min(99, Math.round(Number(level) || 1)));
  const result = saveLevels(levels);
  return { data: result.data ? levels[id] : null, error: result.error };
}

function resetLevels() {
  try {
    wx.removeStorageSync(KEY);
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
}

module.exports = { loadLevels, saveLevels, setLevel, resetLevels };
