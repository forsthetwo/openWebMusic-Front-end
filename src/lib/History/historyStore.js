/**
 * 播放历史记录管理模块
 *
 * 使用 idb-keyval（基于 IndexedDB）将播放历史持久化到本地存储
 */
import {get, set, del} from 'idb-keyval';

/** 历史记录在 IndexedDB 中使用的 key */
const HISTORY_KEY = 'play-history';

/** 最大保留的历史记录条数 */
const MAX_HISTORY = 100;

/**
 * 获取所有播放历史记录（按播放时间倒序，最新的在前）
 * @returns {Promise<Array>} 历史歌曲数组
 */
export async function getHistory() {
    const history = await get(HISTORY_KEY);
    return history || [];
}

/**
 * 将一首歌添加到播放历史（去重，最新在前）
 * @param {Object} song - 歌曲对象（需包含 id, title, artist, audioUrl）
 * @returns {Promise<void>}
 */
export async function addHistory(song) {
    if (!song || !song.id) return;

    const history = await get(HISTORY_KEY) || [];

    // 去重：移除相同 id 的旧记录
    const filtered = history.filter(s => s.id !== song.id);

    // 在最前面插入新记录
    const updated = [{...song, playedAt: Date.now()}, ...filtered];

    // 限制最大数量，保留最新的（前面的）
    if (updated.length > MAX_HISTORY) {
        updated.length = MAX_HISTORY;
    }

    await set(HISTORY_KEY, updated);
}

/**
 * 清空所有播放历史记录
 * @returns {Promise<void>}
 */
export async function clearHistory() {
    await del(HISTORY_KEY);
}