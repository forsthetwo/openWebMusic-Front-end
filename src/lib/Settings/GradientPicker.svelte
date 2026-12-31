<!--渐变色选择器组件-->
<script>
    import ColorWheel from "$lib/Settings/ColorWheel.svelte";

    // 渐变色状态
    let gradientType = $state('linear');
    let gradientStartColor = $state('#667eea');
    let gradientEndColor = $state('#764ba2');
    let gradientDirection = $state('135deg');

    let { value = '', onChange = () => {} } = $props();

    // 生成渐变色值
    function getGradientValue() {
        if (gradientType === 'linear') {
            return `linear-gradient(${gradientDirection}, ${gradientStartColor}, ${gradientEndColor})`;
        } else {
            return `radial-gradient(circle at center, ${gradientStartColor}, ${gradientEndColor})`;
        }
    }
    // 解析渐变色值
    function parseGradientValue(val) {
        if (!val) return;
        const linearMatch = val.match(/linear-gradient\((\d+)deg,\s*(#[a-fA-F0-9]{3,8}|[a-z]+)\s*,\s*(#[a-fA-F0-9]{3,8}|[a-z]+)\)/);
        const radialMatch = val.match(/radial-gradient\(circle at center,\s*(#[a-fA-F0-9]{3,8}|[a-z]+)\s*,\s*(#[a-fA-F0-9]{3,8}|[a-z]+)\)/);

        if (linearMatch) {
            gradientType = 'linear';
            gradientDirection = linearMatch[1] + 'deg';
            gradientStartColor = linearMatch[2];
            gradientEndColor = linearMatch[3];
        } else if (radialMatch) {
            gradientType = 'radial';
            gradientStartColor = radialMatch[1];
            gradientEndColor = radialMatch[2];
        }
    }

    // 非响应式标志：防止内部操作通过 value 反向影响内部状态
    let updatingInternally = false;

    // 监听 value 变化
    $effect(() => {
        if (!updatingInternally) {
            if (value) {
                parseGradientValue(value);
            } else {
                // 当 value 为空时，重置为默认值
                gradientType = 'linear';
                gradientStartColor = '#667eea';
                gradientEndColor = '#764ba2';
                gradientDirection = '135deg';
            }
        }
    });

    // 发射变化事件
    function emitChange() {
        updatingInternally = true;
        onChange(getGradientValue());
    }

    // 监听各属性变化并自动发射（Svelte 5 runes 模式使用 $effect）
    $effect(() => {
        if (!updatingInternally) {
            emitChange();
        }
        // 稍后重置标志，确保后续外部 value 变化能正常同步
        setTimeout(() => {
            updatingInternally = false;
        }, 0);
    });
</script>

<div class="gradient-picker">
    <!-- 渐变类型选择 -->
    <div class="gradient-type-selector">
        <button
            class="gradient-type-btn"
            class:active={gradientType === 'linear'}
            onclick={() => gradientType = 'linear'}
        >线性渐变</button>
        <button
            class="gradient-type-btn"
            class:active={gradientType === 'radial'}
            onclick={() => gradientType = 'radial'}
        >径向渐变</button>
    </div>

    <!-- 方向选择（仅线性渐变） -->
    {#if gradientType === 'linear'}
        <div class="gradient-direction">
            <span class="direction-label">方向：</span>
            <div class="direction-buttons">
                {#each [0, 45, 90, 135, 180, 225, 270, 315] as dir}
                    <button
                        class="dir-btn"
                        class:active={gradientDirection === dir + 'deg'}
                        onclick={() => gradientDirection = dir + 'deg'}
                        title="{dir}°"
                    >{dir}°</button>
                {/each}
            </div>
        </div>
    {/if}

    <!-- 起始颜色 -->
    <div class="gradient-color-section">
        <span class="color-section-label">起始颜色：</span>
        <div class="gradient-color-layout">
            <div class="gradient-color-wheel-wrap">
                <ColorWheel value={gradientStartColor} onChange={(color) => gradientStartColor = color} />
            </div>
            <div class="gradient-color-column">
                <div class="gradient-color-row">
                    <input
                        type="color"
                        bind:value={gradientStartColor}
                        class="gradient-color-picker"
                    />
                    <input
                        type="text"
                        bind:value={gradientStartColor}
                        placeholder="#667eea"
                        class="gradient-color-text"
                    />
                </div>
            </div>
        </div>
    </div>

    <!-- 结束颜色 -->
    <div class="gradient-color-section">
        <span class="color-section-label">结束颜色：</span>
        <div class="gradient-color-layout">
            <div class="gradient-color-wheel-wrap">
                <ColorWheel value={gradientEndColor} onChange={(color) => gradientEndColor = color} />
            </div>
            <div class="gradient-color-column">
                <div class="gradient-color-row">
                    <input
                        type="color"
                        bind:value={gradientEndColor}
                        class="gradient-color-picker"
                    />
                    <input
                        type="text"
                        bind:value={gradientEndColor}
                        placeholder="#764ba2"
                        class="gradient-color-text"
                    />
                </div>
            </div>
        </div>
    </div>

    <!-- 渐变预览 -->
    <div class="gradient-preview" style="background: {getGradientValue()};"></div>
</div>

<style>
    .gradient-picker {
        /* Container styles */
    }

    .gradient-type-selector {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
    }

    .gradient-type-btn {
        flex: 1;
        padding: 8px 16px;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        background: #f9fafb;
        color: #6b7280;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .gradient-type-btn.active {
        background: #3b82f6;
        color: #fff;
        border-color: #3b82f6;
    }

    .gradient-type-btn:hover:not(.active) {
        background: #e5e7eb;
    }

    .gradient-direction {
        margin-bottom: 12px;
    }

    .direction-label {
        font-size: 12px;
        color: #6b7280;
        display: block;
        margin-bottom: 6px;
    }

    .direction-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
    }

    .dir-btn {
        padding: 4px 10px;
        border: 1px solid #e5e7eb;
        border-radius: 4px;
        background: #f9fafb;
        color: #6b7280;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .dir-btn.active {
        background: #3b82f6;
        color: #fff;
        border-color: #3b82f6;
    }

    .dir-btn:hover:not(.active) {
        background: #e5e7eb;
    }

    /* 颜色区域 - 与背景颜色选择器相同的布局 */
    .gradient-color-section {
        margin-bottom: 12px;
    }

    .color-section-label {
        display: block;
        font-size: 12px;
        font-weight: 500;
        color: #374151;
        margin-bottom: 6px;
    }

    .gradient-color-layout {
        display: flex;
        gap: 12px;
        align-items: stretch;
    }

    .gradient-color-wheel-wrap {
        flex: 1;
        min-width: 0;
    }

    .gradient-color-wheel-wrap :global(.color-wheel) {
        width: 100% !important;
    }

    .gradient-color-column {
        display: flex;
        flex-direction: column;
        justify-content: center;
        flex-shrink: 0;
        width: 280px;
    }

    .gradient-color-row {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .gradient-color-picker {
        width: 48px;
        height: 48px;
        padding: 0;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        cursor: pointer;
        background: none;
    }

    .gradient-color-picker::-webkit-color-swatch-wrapper {
        padding: 2px;
    }

    .gradient-color-picker::-webkit-color-swatch {
        border: none;
        border-radius: 6px;
    }

    .gradient-color-text {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        font-size: 14px;
        color: #374151;
        outline: none;
    }

    .gradient-color-text:focus {
        border-color: #3b82f6;
    }

    .gradient-preview {
        width: 100%;
        height: 60px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        margin-bottom: 12px;
    }
</style>