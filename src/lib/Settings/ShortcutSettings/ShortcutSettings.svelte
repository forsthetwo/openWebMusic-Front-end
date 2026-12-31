<script>
    import { shortcuts, ACTION_LABELS, setShortcut, resetShortcuts, eventToKeyString, findConflict } from './shortcutStore.js';

    /** 当前正在捕获按键的动作，null 表示不在捕获状态 */
    let capturing = $state(null);

    /** 临时显示的消息 */
    let message = $state('');

    /**
     * 开始捕获按键
     * @param {string} action - 要修改的动作标识符
     */
    function startCapture(action) {
        capturing = action;
        message = '';
    }

    /**
     * 处理按键捕获
     */
    function handleKeyDown(event) {
        if (!capturing) return;

        event.preventDefault();
        event.stopPropagation();

        const keyString = eventToKeyString(event);
        if (!keyString) return;

        // 检查是否与其他快捷键冲突
        const conflict = findConflict(keyString, capturing);
        if (conflict) {
            message = `"${keyString}" 已被 "${ACTION_LABELS[conflict] || conflict}" 使用`;
            return;
        }

        // 更新快捷键绑定
        setShortcut(capturing, keyString);
        capturing = null;
        message = '';
    }

    /**
     * 取消捕获
     */
    function cancelCapture() {
        capturing = null;
        message = '';
    }

    /**
     * 重置所有快捷键
     */
    function handleReset() {
        resetShortcuts();
        message = '快捷键已重置为默认值';
        setTimeout(() => message = '', 2000);
    }

    /**
     * 获取快捷键的显示文本（用于格式化显示）
     */
    function formatKeyString(keyString) {
        return keyString.replace(/\+/g, ' + ');
    }

    /** 所有快捷键绑定格式化后的最大字符长度，用于统一绑定区域宽度 */
    let maxKeyLength = $derived.by(() => {
        const values = Object.values($shortcuts);
        return Math.max(...values.map(v => formatKeyString(v).length));
    });
</script>

<svelte:window onkeydown={handleKeyDown} />

<div class="shortcut-settings">
    <div class="header">
        <button class="reset-btn" aria-label="重置" onclick={handleReset}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="24" fill="currentColor"><path d="M18.5374 19.5674C16.7844 21.0831 14.4993 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 14.1361 21.3302 16.1158 20.1892 17.7406L17 12H20C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C14.1502 20 16.1022 19.1517 17.5398 17.7716L18.5374 19.5674Z"></path></svg>
        </button>
    </div>

    {#if message}
        <div class="message" class:error={message.includes('已被')}>{message}</div>
    {/if}

    <div class="shortcut-list">
        {#each Object.entries(ACTION_LABELS) as [action, label]}
            {@const keyString = $shortcuts[action]}
            <div class="shortcut-item" class:capturing={capturing === action}>
                <span class="action-label">{label}</span>
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <div class="shortcut-binding"
                     role="button"
                     tabindex="0"
                     title="点击修改快捷键"
                     onclick={() => startCapture(action)}
                     onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startCapture(action); } }}
                     style="min-width: {maxKeyLength + 2}ch">
                    {#if capturing === action}
                        <span class="capture-hint">按下新的快捷键...</span>
                        <button class="cancel-btn" onclick={e =>{e.stopPropagation();cancelCapture();}}>
                            取消
                        </button>
                    {:else}
                        <div class="key-combo" >
                            {formatKeyString(keyString)}
                        </div>
                    {/if}
                </div>
            </div>
        {/each}
    </div>

    <div class="info">
        <p>提示：点击快捷键组合即可修改。支持 Ctrl/Alt/Shift 组合键。</p>
    </div>
</div>

<style>
    .shortcut-settings {
        padding: 0.5rem;
        width: 100%;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        user-select: none;
        box-sizing: border-box;
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        flex-shrink: 0;
    }


    .reset-btn {
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 8px;
        background: #e8e8ed;
        color: #333;
        font-size: 0.85rem;
        cursor: pointer;
        transition: background 0.15s ease;
        flex-shrink: 0;
    }

    .reset-btn:hover {
        background: #d1d1d6;
    }

    .message {
        padding: 0.6rem 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
        font-size: 0.85rem;
        background: #e8f5e9;
        color: #2e7d32;
        flex-shrink: 0;
    }

    .message.error {
        background: #fbe9e7;
        color: #c62828;
    }

    .shortcut-list {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        flex: 1;
        overflow-y: auto;
        min-height: 0;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }

    .shortcut-list::-webkit-scrollbar {
        display: none;
    }

    .shortcut-item {
        display: flex;
        height: 58px;
        justify-content: space-between;
        align-items: center;
        border-radius: 12px;
        background: white;
        transition: box-shadow 0.2s ease;

    }

    .shortcut-item.capturing {
        box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.08);
    }

    .action-label {
        margin-left: 10px;
        font-size: 0.95rem;
        color: #333;
        font-weight: 500;
    }

    .shortcut-binding {
        display: flex;
        height: 100%;
        width: 120px;
        align-items: center;
        gap: 0.5rem;
        background: #f2f2f7;
        border-radius: 0 12px 12px 0;
        transition: background 0.15s ease;
    }

    .key-combo {
        padding: 0.4rem 0.9rem;
        border: none;
        color: #555;
        font-size: 0.85rem;
        font-family: 'SF Mono', 'Monaco', 'Menlo', monospace;
        cursor: pointer;
        letter-spacing: 0.3px;
        text-align: left;
        white-space: nowrap;
    }

    .capture-hint {
        font-size: 0.85rem;
        color: #555;
        font-weight: 500;
    }

    .cancel-btn {
        padding: 0.3rem 0.6rem;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: #888;
        font-size: 0.8rem;
        cursor: pointer;
    }

    .cancel-btn:hover {
        background: #e8e8ed;
        color: #333;
    }

    .info {
        margin-top: 2rem;
        padding: 0.8rem 1rem;
        background: #f2f2f7;
        border-radius: 10px;
        font-size: 0.8rem;
        color: #888;
        flex-shrink: 0;
    }

    .info p {
        margin: 0;
    }
</style>