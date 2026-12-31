<script>
    /**
     * 颜色选择器组件
     * 包含色相条（垂直滑动）+ 饱和度选择器（二维方块）
     *
     * @param {string} value - 当前颜色值（支持 hex、rgb、rgba、hsl）
     * @param {function} onChange - 颜色变化回调，参数为新颜色值
     */

    let { value = '#ffffff', onChange = () => {} } = $props();

    // 内部状态：HSV颜色模型
    let hue = $state(0);
    let saturation = $state(100);
    let brightness = $state(100);

    // 非响应式标志：防止内部操作通过 value 反向影响 hue
    // 使用普通 let 而非 $state，避免修改它时触发 $effect 重新执行
    let updatingInternally = false;

    // 存储当前拖拽中的元素引用（避免使用 document.getElementById）
    let activeHueBar = null;
    let activeSaturationArea = null;

    // 颜色转换工具函数
    function clamp(v, min, max) {
        return Math.min(max, Math.max(min, v));
    }

    function hsvToRgb(h, s, v) {
        s /= 100;
        v /= 100;

        const c = v * s;
        const x = c * (1 - Math.abs((h / 60) % 2 - 1));
        const m = v - c;

        let r = 0,
            g = 0,
            b = 0;

        if (h < 60) [r, g, b] = [c, x, 0];
        else if (h < 120) [r, g, b] = [x, c, 0];
        else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c];
        else if (h < 300) [r, g, b] = [x, 0, c];
        else [r, g, b] = [c, 0, x];

        return {
            r: Math.round((r + m) * 255),
            g: Math.round((g + m) * 255),
            b: Math.round((b + m) * 255)
        };
    }

    function rgbToHex(r, g, b) {
        return (
            '#' +
            [r, g, b]
                .map((v) => v.toString(16).padStart(2, '0'))
                .join('')
                .toUpperCase()
        );
    }

    function hsvToHex(h, s, v) {
        const rgb = hsvToRgb(h, s, v);
        return rgbToHex(rgb.r, rgb.g, rgb.b);
    }

    function rgbToHsv(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);

        const d = max - min;

        let h = 0;

        if (d !== 0) {
            switch (max) {
                case r:
                    h = ((g - b) / d) % 6;
                    break;
                case g:
                    h = (b - r) / d + 2;
                    break;
                default:
                    h = (r - g) / d + 4;
            }
        }

        h *= 60;
        if (h < 0) h += 360;

        const s = max === 0 ? 0 : d / max;
        const v = max;

        return {
            h,
            s: s * 100,
            v: v * 100
        };
    }

    function parseColor(color) {
        color = color.trim();

        if (color.startsWith('#')) {
            let hex = color.slice(1);

            if (hex.length === 3) {
                hex = hex
                    .split('')
                    .map((x) => x + x)
                    .join('');
            }

            if (hex.length >= 6) {
                const r = parseInt(hex.slice(0, 2), 16);
                const g = parseInt(hex.slice(2, 4), 16);
                const b = parseInt(hex.slice(4, 6), 16);

                return rgbToHsv(r, g, b);
            }
        }

        const rgb = color.match(/rgba?\((.+)\)/i);
        if (rgb) {
            const nums = rgb[1].split(',').map((v) => parseFloat(v));
            return rgbToHsv(nums[0], nums[1], nums[2]);
        }

        const hsl = color.match(/hsla?\((.+)\)/i);
        if (hsl) {
            let [h, s, l] = hsl[1]
                .split(',')
                .slice(0, 3)
                .map((v) => parseFloat(v));

            s /= 100;
            l /= 100;

            const c = (1 - Math.abs(2 * l - 1)) * s;
            const x = c * (1 - Math.abs((h / 60) % 2 - 1));
            const m = l - c / 2;

            let r = 0,
                g = 0,
                b = 0;

            if (h < 60) [r, g, b] = [c, x, 0];
            else if (h < 120) [r, g, b] = [x, c, 0];
            else if (h < 180) [r, g, b] = [0, c, x];
            else if (h < 240) [r, g, b] = [0, x, c];
            else if (h < 300) [r, g, b] = [x, 0, c];
            else [r, g, b] = [c, 0, x];

            return rgbToHsv(
                Math.round((r + m) * 255),
                Math.round((g + m) * 255),
                Math.round((b + m) * 255)
            );
        }

        return {
            h: 0,
            s: 0,
            v: 100
        };
    }

    // 从输入颜色值更新内部状态
    function updateFromValue(colorValue) {
        if (!colorValue) return;

        const hsv = parseColor(colorValue);
        hue = hsv.h;
        saturation = hsv.s;
        brightness = hsv.v;
    }

    // 从内部状态输出颜色值
    function getOutputColor() {
        return hsvToHex(hue, saturation, brightness);
    }

    // 监听外部 value 变化
    // 当 updatingInternally 为 true 时，表示变化来自内部操作触发的 onChange 回调，
    // 此时不应通过 value 反向同步回内部状态，避免色相被反向影响
    $effect(() => {
        if (value && !updatingInternally) {
            updateFromValue(value);
        }
        // 重置标志，确保后续外部 value 变化能正常同步
        updatingInternally = false;
    });

    // 颜色变化处理
    function emitChange() {
        updatingInternally = true;
        onChange(getOutputColor());
    }

    // 色相条拖动处理
    let hueDragging = $state(false);
    let saturationDragging = $state(false);

    function handleHueMouseDown(e) {
        hueDragging = true;
        activeHueBar = e.currentTarget;
        updateHueFromMouse(e);
    }

    function handleSaturationMouseDown(e) {
        saturationDragging = true;
        activeSaturationArea = e.currentTarget;
        updateSaturationFromMouse(e);
    }

    function updateHueFromMouse(e) {
        if (!activeHueBar) return;

        const rect = activeHueBar.getBoundingClientRect();
        const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
        const ratio = y / rect.height;

        hue = Math.round(ratio * 360);
        emitChange();
    }

    function updateSaturationFromMouse(e) {
        if (!activeSaturationArea) return;

        const rect = activeSaturationArea.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));

        saturation = Math.round((x / rect.width) * 100);
        brightness = Math.round(100 - (y / rect.height) * 100);
        emitChange();
    }

    // 全局鼠标事件处理
    function handleMouseMove(e) {
        if (hueDragging) {
            updateHueFromMouse(e);
        } else if (saturationDragging) {
            updateSaturationFromMouse(e);
        }
    }

    function handleMouseUp() {
        hueDragging = false;
        saturationDragging = false;
        activeHueBar = null;
        activeSaturationArea = null;
    }

    // 初始化时更新颜色
    updateFromValue(value);
</script>

<svelte:window on:mousemove={handleMouseMove} on:mouseup={handleMouseUp} />

<div class="color-wheel">
    <!-- 色相条（垂直滑动，在左侧） -->
    <div class="hue-container">
        <div
            class="hue-bar"
            role="slider"
            aria-label="色相选择器"
            aria-valuemin="0"
            aria-valuemax="360"
            tabindex="0"
            aria-valuenow={hue}
            class:dragging={hueDragging}
            onmousedown={handleHueMouseDown}
            style="background: linear-gradient(to bottom, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%);"
        >
            <div class="hue-cursor" style="top: {(hue / 360) * 100}%;"></div>
        </div>
    </div>

    <!-- 饱和度选择器（二维方块） -->
    <div class="saturation-container">
        <div
            class="saturation-area"
            role="slider"
            aria-valuenow={hue}
            aria-label="饱和度和亮度选择器"
            aria-valuemin="0"
            aria-valuemax="100"
            tabindex="0"
            class:dragging={saturationDragging}
            onmousedown={handleSaturationMouseDown}
            style="background: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl({hue}, 100%, 50%));"
        >
            <div class="saturation-cursor" style="left: {saturation}%; top: {100 - brightness}%;"></div>
        </div>
    </div>

<style>
    .color-wheel {
        display: flex;
        flex-direction: row;
        gap: 12px;
        padding: 8px 0;
        width: 50%;
    }

    /* 色相条（左侧垂直） */
    .hue-container {
        width: 24px;
        height: 200px;
        border-radius: 8px;
        overflow: hidden;
        cursor: pointer;
        position: relative;
        border: 1px solid #e5e7eb;
        flex-shrink: 0;
    }

    .hue-bar {
        width: 100%;
        height: 100%;
        user-select: none;
        position: relative;
    }

    .hue-bar.dragging {
        cursor: none;
    }

    .hue-cursor {
        position: absolute;
        left: 0;
        width: 100%;
        height: 4px;
        background: #fff;
        border-radius: 2px;
        box-shadow: 0 0 2px rgba(0, 0, 0, 0.2);
        transform: translateY(-50%);
        pointer-events: none;
        z-index: 10;
    }

    .hue-cursor::before {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 100%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-bottom: 5px solid rgba(0, 0, 0, 0.3);
    }

    /* 饱和度选择器（右侧） */
    .saturation-container {
        flex: 1;
        height: 200px;
        border-radius: 8px;
        overflow: hidden;
        cursor: crosshair;
        position: relative;
        border: 1px solid #e5e7eb;
        min-width: 0;
    }

    .saturation-area {
        width: 100%;
        height: 100%;
        position: relative;
        box-sizing: border-box;
    }

    .saturation-area.dragging {
        cursor: none;
    }

    .saturation-cursor {
        position: absolute;
        width: 16px;
        height: 16px;
        border: 2px solid #fff;
        border-radius: 50%;
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.2);
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 10;
    }
</style>
</div>