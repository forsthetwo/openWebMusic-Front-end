/**
 * 全局键盘快捷键处理器
 *
 * 监听全局键盘事件，根据 shortcutStore 中的绑定配置
 * 执行对应的操作（播放/暂停、切歌、音量、搜索、切换歌词等）
 */
import { shortcuts, actionMap } from './shortcutStore.js';

/**
 * 将按键事件转换为标准按键字符串
 */
function getEventKeyString(event) {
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
 * 全局键盘事件处理函数
 */
function handleGlobalKeydown(event) {
    // 如果焦点在输入框、文本框等可编辑元素中，不触发快捷键
    const tag = event.target?.tagName;
    const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
                       event.target?.isContentEditable;
    if (isEditable) return;

    const keyString = getEventKeyString(event);
    if (!keyString) return;

    // 读取当前快捷键配置并执行
    let currentShortcuts;
    const unsub = shortcuts.subscribe(v => currentShortcuts = v)();
    if (unsub) unsub();

    if (!currentShortcuts) return;

    for (const [action, binding] of Object.entries(currentShortcuts)) {
        if (binding === keyString) {
            const handler = actionMap[action];
            if (handler) {
                event.preventDefault();
                event.stopPropagation();
                handler();
                return;
            }
        }
    }
}

/**
 * 初始化快捷键监听
 * 在应用启动时调用一次即可
 */
export function initKeyboardShortcuts() {
    window.addEventListener('keydown', handleGlobalKeydown);
}

/**
 * 清理快捷键监听
 */
export function destroyKeyboardShortcuts() {
    window.removeEventListener('keydown', handleGlobalKeydown);
}