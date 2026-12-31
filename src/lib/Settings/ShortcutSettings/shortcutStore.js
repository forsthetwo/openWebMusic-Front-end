/**
 * 快捷键设置存储模块
 *
 * 管理所有可配置的快捷键绑定，并持久化到 IndexedDB（通过 idb-keyval）。
 * 默认提供一组常用快捷键，用户可在设置界面自定义修改。
 */
import { writable } from 'svelte/store';
import { get, set } from 'idb-keyval';
import { playerAPI, mode } from '$lib/LyricsAndPlaylists/lyricsAndPlaylists.js';
import { setVolume, getVolume } from '$lib/MusicPlayer/playMusic.js';

const STORAGE_KEY = 'openwebmusic_shortcuts';

// ============================================================
// 统一的快捷键动作定义（唯一数据源）
// ============================================================

function _executePlayPause() {
    window.dispatchEvent(new CustomEvent('shortcut:togglePlay'));
}

function _executeNext() {
    playerAPI.next();
}

function _executePrev() {
    playerAPI.prev();
}

function _executeVolumeUp() {
    const currentVol = getVolume();
    const newVol = Math.min(1, currentVol + 0.1);
    setVolume(newVol);
    window.dispatchEvent(new CustomEvent('shortcut:volumeChange', { detail: { volume: newVol } }));
}

function _executeVolumeDown() {
    const currentVol = getVolume();
    const newVol = Math.max(0, currentVol - 0.1);
    setVolume(newVol);
    window.dispatchEvent(new CustomEvent('shortcut:volumeChange', { detail: { volume: newVol } }));
}

function _executeToggleLyrics() {
    mode.update(current => current === 'lyrics' ? 'playlist' : 'lyrics');
}

function _executeSearch() {
    const el = window.__searchInput;
    if (el) {
        el.focus();
        el.select();
    }
}

/**
 * 完整的快捷键动作配置数组（唯一数据源）
 * 从中派生出 DEFAULT_SHORTCUTS、ACTION_LABELS 和 actionMap
 */
const SHORTCUT_ACTIONS = [
    { id: 'playPause',     label: '播放/暂停',           defaultKey: 'Space',   handler: _executePlayPause },
    { id: 'prev',          label: '上一曲',              defaultKey: 'Left',    handler: _executePrev },
    { id: 'next',          label: '下一曲',              defaultKey: 'Right',   handler: _executeNext },
    { id: 'volumeUp',      label: '音量增加',            defaultKey: 'Up',      handler: _executeVolumeUp },
    { id: 'volumeDown',    label: '音量减小',            defaultKey: 'Down',    handler: _executeVolumeDown },
    { id: 'toggleLyrics',  label: '切换歌词/播放列表',     defaultKey: 'L',       handler: _executeToggleLyrics },
    { id: 'search',        label: '搜索',                defaultKey: '/',       handler: _executeSearch },
];

// ---- 从 SHORTCUT_ACTIONS 派生的导出常量 ----

/** 默认快捷键配置 { actionId: keyString } */
export const DEFAULT_SHORTCUTS = Object.fromEntries(
    SHORTCUT_ACTIONS.map(a => [a.id, a.defaultKey])
);

/** 动作的中文标签映射 { actionId: label } */
export const ACTION_LABELS = Object.fromEntries(
    SHORTCUT_ACTIONS.map(a => [a.id, a.label])
);

/** 动作执行函数映射 { actionId: handlerFunction } */
export const actionMap = Object.fromEntries(
    SHORTCUT_ACTIONS.map(a => [a.id, a.handler])
);

/**
 * 从 IndexedDB 加载快捷键配置，若不存在则返回默认配置
 */
async function loadShortcuts() {
    try {
        const saved = await get(STORAGE_KEY);
        if (saved) {
            return { ...DEFAULT_SHORTCUTS, ...saved };
        }
    } catch (e) {
        console.warn('Failed to load shortcuts from IndexedDB:', e);
    }
    return { ...DEFAULT_SHORTCUTS };
}

/** 快捷键映射 store，初始使用默认值 */
export const shortcuts = writable({ ...DEFAULT_SHORTCUTS });

// 异步加载已保存的配置并更新 store
loadShortcuts().then(value => {
    shortcuts.set(value);
});

/**
 * 保存快捷键配置到 IndexedDB
 */
async function persistShortcuts(value) {
    try {
        await set(STORAGE_KEY, value);
    } catch (e) {
        console.warn('Failed to save shortcuts to IndexedDB:', e);
    }
}

// 订阅 store 变化，自动持久化
shortcuts.subscribe(value => {
    if (value) {
        persistShortcuts(value);
    }
});

/**
 * 更新单个快捷键绑定
 * @param {string} action - 动作标识符
 * @param {string} keyCombination - 新的按键组合字符串
 */
export function setShortcut(action, keyCombination) {
    shortcuts.update(current => ({
        ...current,
        [action]: keyCombination,
    }));
}

/**
 * 重置所有快捷键为默认值
 */
export function resetShortcuts() {
    shortcuts.set({ ...DEFAULT_SHORTCUTS });
}

/**
 * 将键盘事件转换为标准的按键组合字符串
 * 例如: Ctrl+Shift+A, Alt+Space, ArrowUp
 * @param {KeyboardEvent} event
 * @returns {string} 标准化后的按键组合字符串
 */
export function eventToKeyString(event) {
    const parts = [];
    if (event.ctrlKey || event.metaKey) parts.push('Ctrl');
    if (event.altKey) parts.push('Alt');
    if (event.shiftKey) parts.push('Shift');

    let key = event.key;

    // 忽略单独的修饰键
    if (key === 'Control' || key === 'Alt' || key === 'Shift' || key === 'Meta') {
        return null;
    }

    // 标准化按键名称
    if (key === ' ') key = 'Space';
    else if (key.length === 1) key = key.toUpperCase();

    parts.push(key);
    return parts.join('+');
}

/**
 * 检查按键组合是否已与其他动作绑定（排除指定动作）
 * @param {string} keyString - 按键组合字符串
 * @param {string} excludeAction - 要排除的动作标识符
 * @returns {string|null} 如果冲突，返回已绑定该按键的动作标识符，否则返回 null
 */
export function findConflict(keyString, excludeAction) {
    let current;
    shortcuts.subscribe(v => current = v)();
    if (!current) return null;

    for (const [action, binding] of Object.entries(current)) {
        if (action !== excludeAction && binding === keyString) {
            return action;
        }
    }
    return null;
}