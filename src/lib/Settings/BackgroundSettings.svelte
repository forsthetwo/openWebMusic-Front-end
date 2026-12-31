<script>
    import { backgroundSettings, updateComponentBackground, resetComponentBackground, resetAllBackgrounds } from "$lib/Settings/settingsStore.js";
    import ColorWheel from "$lib/Settings/ColorWheel.svelte";
    import GradientPicker from "$lib/Settings/GradientPicker.svelte";

    // 所有可配置的组件列表
    const componentList = [
        { key: 'SearchBar', label: '搜索栏' },
        { key: 'SideBar', label: '侧边栏' },
        { key: 'LyricsAndPlaylists', label: '歌词与播放列表' },
        { key: 'MusicPlayerBar', label: '播放器栏' },
        { key: 'MusicLibrary', label: '音乐库' },
        { key: 'History', label: '历史记录' },
        { key: 'Settings', label: '设置页' },
        { key: 'Discovery', label: '发现页' },
        { key: 'PersonalCenter', label: '个人中心' },
        { key: 'SearchResults', label: '搜索结果' },
    ];

    // 当前选中的组件
    let selectedComponent = $state(componentList[0].key);

    // 背景设置类型：'color'、'gradient' 或 'image'
    let settingType = $state('color');

    // 颜色值
    let colorValue = $state('#ffffff');

    // 渐变色值
    let gradientValue = $state('');

    // 图片 URL
    let imageUrl = $state('');

    // 预览图片URL（用于显示）
    let previewUrl = $state('');

    // 当前设置
    let currentSettings = $state({});

    // 订阅 store
    backgroundSettings.subscribe(settings => {
        currentSettings = settings;
        loadCurrentComponentSettings();
    });

    // 加载当前选中组件的设置
    function loadCurrentComponentSettings() {
        const setting = currentSettings[selectedComponent];
        if (setting) {
            settingType = setting.type || 'color';
            if (settingType === 'color') {
                colorValue = setting.value || '#ffffff';
                gradientValue = '';
                imageUrl = '';
                previewUrl = '';
            } else if (settingType === 'gradient') {
                gradientValue = setting.value || '';
                colorValue = '#ffffff';
                imageUrl = '';
                previewUrl = '';
            } else {
                imageUrl = setting.value || '';
                previewUrl = setting.value || '';
                colorValue = '#ffffff';
                gradientValue = '';
            }
        } else {
            settingType = 'color';
            colorValue = '#ffffff';
            gradientValue = '';
            imageUrl = '';
            previewUrl = '';
        }
    }

    // 选择组件时更新显示
    function selectComponent(key) {
        selectedComponent = key;
        loadCurrentComponentSettings();
    }

    // 选择背景类型
    function selectType(type) {
        settingType = type;
        const currentSetting = currentSettings[selectedComponent];

        if (type === 'color') {
            imageUrl = '';
            previewUrl = '';
            gradientValue = '';
            // 恢复当前组件的已保存颜色
            if (currentSetting && currentSetting.type === 'color') {
                colorValue = currentSetting.value || '#ffffff';
            } else {
                colorValue = '#ffffff';
            }
        } else if (type === 'gradient') {
            imageUrl = '';
            previewUrl = '';
            colorValue = '#ffffff';
            // 恢复当前组件的已保存渐变色
            if (currentSetting && currentSetting.type === 'gradient') {
                gradientValue = currentSetting.value || '';
            } else {
                gradientValue = '';
            }
        } else {
            colorValue = '#ffffff';
            gradientValue = '';
            // 恢复当前组件的已保存图片URL
            if (currentSetting && currentSetting.type === 'image') {
                imageUrl = currentSetting.value || '';
                previewUrl = currentSetting.value || '';
            } else {
                imageUrl = '';
                previewUrl = '';
            }
        }
    }

    // 应用背景颜色
    function applyColor() {
        if (colorValue) {
            updateComponentBackground(selectedComponent, 'color', colorValue);
        }
    }

    // 应用渐变色
    function applyGradient() {
        if (gradientValue) {
            updateComponentBackground(selectedComponent, 'gradient', gradientValue);
        }
    }

    // 应用背景图片
    function applyImage() {
        if (imageUrl) {
            previewUrl = imageUrl;
            updateComponentBackground(selectedComponent, 'image', imageUrl);
        }
    }

    // 重置当前组件
    function resetCurrent() {
        resetComponentBackground(selectedComponent);
    }

    // 重置所有
    function resetAll() {
        resetAllBackgrounds();
    }

    // 判断某个组件当前是否有自定义设置
    function hasCustomSetting(key) {
        const setting = currentSettings[key];
        if (!setting) return false;
        const defaultValues = {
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
        const def = defaultValues[key];
        return setting.type !== def.type || setting.value !== def.value;
    }

    // 获取组件当前的背景样式预览
    function getComponentPreviewStyle(key) {
        const setting = currentSettings[key];
        if (!setting || !setting.value) return '';
        if (setting.type === 'color') {
            return `background-color: ${setting.value};`;
        } else if (setting.type === 'gradient') {
            return `background: ${setting.value};`;
        } else {
            return `background-image: url(${setting.value}); background-size: cover; background-position: center;`;
        }
    }

    // 获取当前选中组件的设置描述
    function getCurrentSettingDescription() {
        const setting = currentSettings[selectedComponent];
        if (!setting || !setting.value) return '未设置';
        if (setting.type === 'color') return `背景颜色: ${setting.value}`;
        if (setting.type === 'gradient') return '渐变色';
        return '背景图片';
    }
</script>

<div class="background-settings">
    <!-- 左侧：组件列表 -->
    <div class="component-list">
        <h3>选择组件</h3>
        <div class="component-items">
            {#each componentList as comp}
                <button
                        class="component-item"
                        class:active={selectedComponent === comp.key}
                        class:has-custom={hasCustomSetting(comp.key)}
                        onclick={() => selectComponent(comp.key)}
                >
                    <span class="item-name">{comp.label}</span>
                    <span class="item-preview" style={getComponentPreviewStyle(comp.key)}></span>
                </button>
            {/each}
        </div>
    </div>

    <!-- 右侧：设置面板 -->
    <div class="setting-panel">

        <h3>
            {componentList.find(c => c.key === selectedComponent)?.label || selectedComponent}
            <span class="current-setting">当前: {getCurrentSettingDescription()}</span>
        </h3>

        <!-- 选择类型 -->
        <div class="type-selector">
            <button
                    class="type-btn"
                    class:active={settingType === 'color'}
                    onclick={() => selectType('color')}
            >背景颜色</button>
            <button
                    class="type-btn"
                    class:active={settingType === 'gradient'}
                    onclick={() => selectType('gradient')}
            >渐变色</button>
            <button
                    class="type-btn"
                    class:active={settingType === 'image'}
                    onclick={() => selectType('image')}
            >背景图片</button>
        </div>

        <!-- 颜色设置 -->
        {#if settingType === 'color'}
            <div class="setting-row">
                <label>选择颜色</label>
                <div class="color-picker-layout">
                    <div class="color-wheel-wrap">
                        <ColorWheel value={colorValue} onChange={(color) => colorValue = color} />
                    </div>
                    <div class="color-right-column">
                        <div class="color-input-group">
                            <input
                                    id="color-input"
                                    type="color"
                                    bind:value={colorValue}
                                    class="color-picker"
                            />
                            <input
                                    type="text"
                                    bind:value={colorValue}
                                    placeholder="例如: #ff0000 或 rgba(255,0,0,0.5)"
                                    class="color-text-input"
                            />
                        </div>
                        <button class="apply-btn" onclick={applyColor}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                            应用颜色
                        </button>
                    </div>
                </div>
            </div>
        {:else if settingType === 'gradient'}
            <div class="setting-row">
                <label>渐变色设置</label>
                <GradientPicker value={gradientValue} onChange={(val) => gradientValue = val} />
                <button class="apply-btn" onclick={applyGradient}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    应用渐变色
                </button>
            </div>
        {:else if settingType === 'image'}
            <div class="setting-row">
                <label for="image-url">图片 URL</label>
                <div class="image-input-group">
                    <input
                            id="image-url"
                            type="text"
                            bind:value={imageUrl}
                            placeholder="输入图片链接地址..."
                            class="image-url-input"
                    />
                    <button class="apply-btn" onclick={applyImage}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                        应用
                    </button>
                </div>
                {#if previewUrl}
                    <div class="image-preview">
                        <img src={previewUrl} alt="背景预览" />
                    </div>
                {/if}
                <p class="hint">提示：使用在线图片链接，支持 jpg、png、gif 等格式</p>
            </div>
        {/if}

        <!-- 操作按钮 -->
        <div class="action-buttons">
            <button class="reset-btn" onclick={resetCurrent}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                重置当前组件
            </button>
            <button class="reset-all-btn" onclick={resetAll}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                重置所有组件
            </button>
        </div>
    </div>
</div>

<style>
    .background-settings {
        display: flex;
        gap: 24px;
        flex: 1;
        min-height: 0;
    }

    /* 左侧组件列表 - 隐藏滚动条 */
    .component-list {
        flex: 0 0 280px;
        background: rgba(255,255,255,0.8);
        backdrop-filter: blur(12px);
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        overflow-y: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }

    .component-list::-webkit-scrollbar {
        display: none;
    }

    .component-list h3 {
        font-size: 14px;
        font-weight: 600;
        color: #374151;
        margin: 0 0 12px 0;
        padding-bottom: 8px;
        border-bottom: 1px solid #e5e7eb;
    }

    .component-items {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .component-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        border-radius: 8px;
        background: transparent;
        border: none;
        cursor: pointer;
        font-size: 14px;
        color: #374151;
        width: 100%;
        text-align: left;
    }

    .component-item:hover {
        background: #f3f4f6;
    }

    .component-item.active {
        background: #e0e7ff;
        color: #4338ca;
        font-weight: 500;
    }

    .component-item.has-custom .item-name::after {
        content: ' ●';
        color: #3b82f6;
        font-size: 10px;
    }

    .item-preview {
        width: 24px;
        height: 24px;
        border-radius: 4px;
        border: 1px solid #e5e7eb;
        flex-shrink: 0;
    }

    /* 右侧设置面板 */
    .setting-panel {
        flex: 1;
        background: rgba(255,255,255,0.8);
        backdrop-filter: blur(12px);
        border-radius: 12px;
        padding: 24px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        overflow-y: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .setting-panel::-webkit-scrollbar {
        display: none;
    }

    .setting-panel h3 {
        font-size: 16px;
        font-weight: 600;
        color: #111;
        margin: 0 0 16px 0;
        display: flex;
        align-items: baseline;
        gap: 12px;
    }

    .current-setting {
        font-size: 12px;
        font-weight: 400;
        color: #6b7280;
    }

    /* 类型选择器 */
    .type-selector {
        display: flex;
        gap: 8px;
        margin-bottom: 20px;
        background: #f3f4f6;
        padding: 4px;
        border-radius: 8px;
    }

    .type-btn {
        flex: 1;
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: #6b7280;
        font-size: 14px;
        cursor: pointer;
        font-weight: 500;
    }

    .type-btn.active {
        background: #fff;
        color: #111;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    .type-btn:hover:not(.active) {
        color: #374151;
    }

    /* 设置行 */
    .setting-row {
        margin-bottom: 10px;
    }

    .setting-row label {
        display: block;
        font-size: 13px;
        font-weight: 500;
        color: #374151;
        margin-bottom: 4px;
    }

    /* ColorWheel 与右侧控件水平并排布局 */
    .color-picker-layout {
        display: flex;
        gap: 16px;
        align-items: stretch;
    }

    .color-wheel-wrap {
        flex: 1;
        min-width: 0;
    }

    .color-wheel-wrap :global(.color-wheel) {
        width: 100% !important;
    }

    .color-right-column {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 12px;
        flex-shrink: 0;
        padding: 10px 0;
        width: 280px;
    }

    .color-right-column .apply-btn {
        align-self: flex-start;
        padding: 8px 20px;
        font-size: 13px;
        border-radius: 8px;
    }

    /* 颜色输入 */
    .color-input-group {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
    }

    .color-picker {
        width: 48px;
        height: 48px;
        padding: 0;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        cursor: pointer;
        background: none;
    }

    .color-picker::-webkit-color-swatch-wrapper {
        padding: 0;
    }

    .color-picker::-webkit-color-swatch {
        border: none;
    }

    .color-text-input {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        font-size: 14px;
        color: #374151;
        outline: none;
        transition: border-color 0.15s ease;
    }

    .color-text-input:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
    }

    /* 图片输入 */
    .image-input-group {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
    }

    .image-url-input {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        font-size: 14px;
        color: #374151;
        outline: none;
        transition: border-color 0.15s ease;
    }

    .image-url-input:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
    }

    .image-preview {
        width: 100%;
        max-height: 200px;
        border-radius: 12px;
        overflow: hidden;
        margin-bottom: 8px;
        border: 1px solid #e5e7eb;
    }

    .image-preview img {
        width: 100%;
        max-height: 200px;
        object-fit: cover;
        display: block;
    }

    .hint {
        font-size: 12px;
        color: #9ca3af;
        margin: 4px 0 0 0;
    }

    /* 应用按钮 */
    .apply-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 6px 16px;
        background: #3b82f6;
        color: #fff;
        border: none;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
    }

    .apply-btn:hover {
        background: #2563eb;
    }

    /* 操作按钮 */
    .action-buttons {
        display: flex;
        gap: 8px;
        margin-top: 24px;
        padding-top: 16px;
        border-top: 1px solid #e5e7eb;
    }

    .reset-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 8px 16px;
        background: #f3f4f6;
        color: #374151;
        border: none;
        border-radius: 8px;
        font-size: 13px;
        cursor: pointer;
    }

    .reset-btn:hover {
        background: #fee2e2;
        border-color: #fca5a5;
        color: #dc2626;
    }

    .reset-all-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 8px 16px;
        background: transparent;
        color: #6b7280;
        border: none;
        border-radius: 8px;
        font-size: 13px;
        cursor: pointer;
    }

    .reset-all-btn:hover {
        background: #f3f4f6;
    }
</style>
