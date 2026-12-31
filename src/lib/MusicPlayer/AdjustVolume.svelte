<script>
    //音量滑块
    import {onMount} from "svelte";

    let { toggleVolumeSlider, showVolumeSlider, volume, handleVolumeChange } = $props();
    let volumeControlEl=$state(null);

    // 更新滑块背景（填色效果）
    let sliderBackground = $derived(`linear-gradient(to right, #0a84ff 0% ${volume}%, #d0d0d0 ${volume}%, #d0d0d0 100%)`);
    // 点击外部时关闭音量滑块
    function handleClickOutside(event) {
        if (showVolumeSlider && !volumeControlEl.contains(event.target)) {
            toggleVolumeSlider(); // 关闭
        }
    }

    // 绑定事件
    onMount(() => {
        document.addEventListener('pointerdown', handleClickOutside, true);
        return () => {
            document.removeEventListener('pointerdown', handleClickOutside, true);
        };
    });


</script>

<div class="volume-control" bind:this={volumeControlEl}>
    <button
            class="control-button"
            onclick={toggleVolumeSlider}
            aria-label="Volume"
            aria-expanded={showVolumeSlider}
    >
        <svg class="control-icon" fill="none" viewBox="0 0 24 24">
            <path d="M12 1V23" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M17 6V18" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M7 6V18" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M2 8V16H7L12 21V3L7 8H2Z" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    </button>

    {#if showVolumeSlider}
        <div class="volume-slider-container">
            <div class="volume-slider-wrapper">
                <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        oninput={handleVolumeChange}
                        class="volume-slider"
                        style="background: {sliderBackground}"
                />
            </div>
        </div>
    {/if}
</div>

<style>
    .volume-control {
        position: relative;
        display: flex;
        align-items: center;
        height: 100%;
    }

    .control-button {
        background: rgba(255, 255, 255, 0.6);
        border: none;
        border-radius: 9999px;
        padding: 10px;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(10px);
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .control-button:hover {
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
        background: rgba(255, 255, 255, 0.75);
    }

    .control-icon {
        width: 24px;
        height: 24px;
        stroke-width: 2;
        stroke: #1c1c1e;
    }

    .volume-slider-container {
        position: relative;
    }

    .volume-slider-wrapper {
        display: flex;
        align-items: center;
        transform: rotate(270deg);
        position: absolute;
        right: -50px;
        bottom: 80px;
        width: 120px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 12px;
        backdrop-filter: blur(12px);
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
    }

    .volume-slider {
        appearance: none;
        width: 100%;
        height: 4px;
        border-radius: 2px;
        background: #d0d0d0;
        outline: none;
        transition: background 0.2s;
    }

    .volume-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #ffffff;
        border: 1px solid #ccc;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        cursor: pointer;
        transition: background 0.2s;
    }

    .volume-slider::-webkit-slider-thumb:hover {
        background: #f0f0f0;
    }

    .volume-slider::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #ffffff;
        border: 1px solid #ccc;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        cursor: pointer;
    }
</style>
