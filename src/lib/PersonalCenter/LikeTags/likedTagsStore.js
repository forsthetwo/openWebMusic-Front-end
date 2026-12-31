/**
 * 喜欢的标签状态管理
 *
 * 使用 idb-keyval（基于 IndexedDB）将用户点亮的标签持久化到本地，
 * 供“我的”页面管理，并在“发现”页面读取以推荐音乐。
 */
import { get, writable } from 'svelte/store';
import { get as idbGet, set as idbSet } from 'idb-keyval';

/** 喜欢的标签在 IndexedDB 中使用的 key */
export const LIKED_TAGS_KEY = 'liked-tags';

/** 当前喜欢的标签列表 */
export const likedTags = writable([]);

let loaded = false;
let loadingPromise = null;
let saveQueue = Promise.resolve();

// 去除空白、去重并保持原有顺序
function normalizeTags(tags) {
    if (!Array.isArray(tags)) return [];
    const seen = new Set();
    const result = [];
    for (const item of tags) {
        if (typeof item !== 'string') continue;
        const tag = item.trim();
        if (tag && !seen.has(tag)) {
            seen.add(tag);
            result.push(tag);
        }
    }
    return result;
}

/**
 * 从本地加载喜欢的标签（多次调用只会真正读取一次）
 * @returns {Promise<Array<string>>}
 */
export async function loadLikedTags() {
    if (loaded) {
        return get(likedTags);
    }
    if (!loadingPromise) {
        loadingPromise = (async () => {
            try {
                const saved = await idbGet(LIKED_TAGS_KEY);
                likedTags.set(normalizeTags(saved));
            } catch (e) {
                console.warn('加载喜欢的标签失败:', e);
            } finally {
                loaded = true;
                loadingPromise = null;
            }
        })();
    }
    await loadingPromise;
    return get(likedTags);
}

// 串行写入，避免快速连续点击时后写入的旧值覆盖新值
function persist(tags) {
    saveQueue = saveQueue
        .then(() => idbSet(LIKED_TAGS_KEY, tags))
        .catch(e => console.warn('保存喜欢的标签失败:', e));
    return saveQueue;
}

/**
 * 切换某个标签的喜欢状态：未点亮则点亮，已点亮则取消
 * @param {string} tag 标签
 * @returns {Promise<Array<string>>} 更新后的喜欢的标签列表
 */
export async function toggleLikedTag(tag) {
    const value = typeof tag === 'string' ? tag.trim() : '';
    if (!value) {
        return get(likedTags);
    }
    if (!loaded) {
        await loadLikedTags();
    }
    const current = get(likedTags);
    const next = current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value];
    likedTags.set(next);
    await persist(next);
    return next;
}
