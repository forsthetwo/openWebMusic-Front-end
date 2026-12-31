/**
 * 背景设置状态管理
 * 为每个组件存储背景颜色、渐变色或背景图片URL
 * 每个组件只能设置背景颜色、渐变色或背景图片中的其中一个
 */

import { writable } from 'svelte/store';
import { get, set, del } from 'idb-keyval';

// 播放列表行为设置
const defaultPlaylistBehavior = {
    autoReturnToLyrics: true,
};

export const playlistBehaviorSettings = writable({ ...defaultPlaylistBehavior });

// 异步加载保存的播放列表行为设置
loadPlaylistBehaviorSettings().then(settings => {
    playlistBehaviorSettings.set(settings);
});

async function loadPlaylistBehaviorSettings() {
    try {
        const saved = await get('playlistBehaviorSettings');
        if (saved) {
            const parsed = JSON.parse(saved);
            return { ...defaultPlaylistBehavior, ...parsed };
        }
    } catch (e) {
        console.warn('加载播放列表行为设置失败:', e);
    }
    return { ...defaultPlaylistBehavior };
}

async function savePlaylistBehaviorSettings(settings) {
    try {
        await set('playlistBehaviorSettings', JSON.stringify(settings));
    } catch (e) {
        console.warn('保存播放列表行为设置失败:', e);
    }
}

playlistBehaviorSettings.subscribe(value => {
    if (value) {
        savePlaylistBehaviorSettings(value);
    }
});

export function updatePlaylistBehavior(key, value) {
    playlistBehaviorSettings.update(settings => {
        settings[key] = value;
        return settings;
    });
}

// 默认背景设置（所有组件默认不设置背景，由组件内部 CSS 决定）
const defaultSettings = {
    SearchBar: { type: 'color', value: '' },
    SideBar: { type: 'color', value: '' },
    LyricsAndPlaylists: { type: 'color', value: '' },
    MusicPlayerBar: { type: 'color', value: '' },
    MusicLibrary: { type: 'color', value: '' },
    History: { type: 'color', value: '' },
    Settings: { type: 'color', value: '' },
    Discovery: { type: 'color', value: '' },
    PersonalCenter: { type: 'color', value: '' },
    SearchResults: { type: 'color', value: '' },
};

// 旧的默认值（用于从 idb-keyval 加载时过滤）
const oldDefaultValues = {
    SearchBar: 'rgba(255, 255, 255, 0.7)',
    SideBar: '',
    LyricsAndPlaylists: '',
    MusicPlayerBar: 'rgba(255, 255, 255, 0.75)',
    MusicLibrary: '',
    History: '',
    Settings: '',
    Discovery: '',
    PersonalCenter: '',
    SearchResults: '',
};

// 默认透明度设置
const defaultOpacitySettings = {
    SongItem: 0.7,
    AlbumView: 0.7,
};

// 尝试从 idb-keyval 加载已保存的设置
async function loadSettings() {
    try {
        const saved = await get('componentBackgroundSettings');
        if (saved) {
            const parsed = JSON.parse(saved);
            // 过滤掉空值和旧默认值的设置，让组件使用内部 CSS
            const filtered = {};
            for (const [key, value] of Object.entries(parsed)) {
                if (value && value.value && value.value !== oldDefaultValues[key]) {
                    filtered[key] = value;
                }
            }
            // 合并默认设置，确保新添加的组件有默认值
            return { ...defaultSettings, ...filtered };
        }
    } catch (e) {
        console.warn('加载背景设置失败:', e);
    }
    return { ...defaultSettings };
}

async function loadOpacitySettings() {
    try {
        const saved = await get('componentOpacitySettings');
        if (saved) {
            const parsed = JSON.parse(saved);
            return { ...defaultOpacitySettings, ...parsed };
        }
    } catch (e) {
        console.warn('加载透明度设置失败:', e);
    }
    return { ...defaultOpacitySettings };
}

// 创建 store（在模块初始化时同步加载）
export const backgroundSettings = writable({ ...defaultSettings });
export const opacitySettings = writable({ ...defaultOpacitySettings });

// 异步加载保存的设置
loadSettings().then(settings => {
    backgroundSettings.set(settings);
});

loadOpacitySettings().then(settings => {
    opacitySettings.set(settings);
});

// 保存设置到 idb-keyval
async function saveSettings(settings) {
    try {
        await set('componentBackgroundSettings', JSON.stringify(settings));
    } catch (e) {
        console.warn('保存背景设置失败:', e);
    }
}

async function saveOpacitySettings(settings) {
    try {
        await set('componentOpacitySettings', JSON.stringify(settings));
    } catch (e) {
        console.warn('保存透明度设置失败:', e);
    }
}

// 订阅变化并自动保存
backgroundSettings.subscribe(value => {
    if (value) {
        saveSettings(value);
    }
});

opacitySettings.subscribe(value => {
    if (value) {
        saveOpacitySettings(value);
    }
});

/**
 * 更新某个组件的背景设置
 * @param {string} componentName - 组件名称
 * @param {'color'|'gradient'|'image'} type - 设置类型：'color' 表示背景颜色，'gradient' 表示渐变色，'image' 表示背景图片
 * @param {string} value - 颜色值或图片URL
 */
export function updateComponentBackground(componentName, type, value) {
    backgroundSettings.update(settings => {
        settings[componentName] = { type, value };
        return settings;
    });
}

/**
 * 更新某个组件的透明度设置
 * @param {string} componentName - 组件名称 ('SongItem' | 'AlbumView')
 * @param {number} value - 透明度值 (0~1)
 */
export function updateComponentOpacity(componentName, value) {
    opacitySettings.update(settings => {
        settings[componentName] = value;
        return settings;
    });
}

/**
 * 获取某个组件的背景样式字符串
 * @param {object} setting - { type, value }
 * @returns {string} 内联样式字符串
 */
export function getBackgroundStyle(setting) {
    if (!setting || !setting.value) return '';
    
    if (setting.type === 'color') {
        return `background-color: ${setting.value};`;
    } else if (setting.type === 'gradient') {
        return `background: ${setting.value};`;
    } else if (setting.type === 'image') {
        return `background-image: url(${setting.value}); background-size: cover; background-position: center; background-repeat: no-repeat;`;
    }
    return '';
}

/**
 * 重置所有背景设置为默认值
 */
export async function resetAllBackgrounds() {
    backgroundSettings.set({ ...defaultSettings });
    // 删除保存的背景设置
    await del('componentBackgroundSettings');
}

/**
 * 重置某个组件的背景设置为默认值
 * @param {string} componentName
 */
export async function resetComponentBackground(componentName) {
    backgroundSettings.update(settings => {
        if (defaultSettings[componentName]) {
            settings[componentName] = { ...defaultSettings[componentName] };
        }
        return settings;
    });
    // 删除保存的背景设置
    await del('componentBackgroundSettings');
}

/**
 * 重置透明度设置为默认值
 */
export async function resetOpacityToDefault(componentName) {
    opacitySettings.update(settings => {
        if (defaultOpacitySettings[componentName]) {
            settings[componentName] = defaultOpacitySettings[componentName];
        }
        return settings;
    });
    await del('componentOpacitySettings');
}

export async function resetAllOpacity() {
    opacitySettings.set({ ...defaultOpacitySettings });
    // 删除保存的透明度设置
    await del('componentOpacitySettings');
}
