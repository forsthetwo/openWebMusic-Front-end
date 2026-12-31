<script>
    import { opacitySettings, updateComponentOpacity, resetOpacityToDefault } from "$lib/Settings/settingsStore.js";

    // 透明度设置
    let currentOpacity = $state({});
    let songItemOpacity = $state(0.7);
    let musicDetailOpacity = $state(0.7);

    // 订阅 store
    opacitySettings.subscribe(settings => {
        currentOpacity = settings;
        songItemOpacity = settings['SongItem'] ?? 0.7;
        musicDetailOpacity = settings['AlbumView'] ?? 0.7;
    });

    function applySongItemOpacity() {
        updateComponentOpacity('SongItem', songItemOpacity);
    }

    function applyAlbumViewOpacity() {
        updateComponentOpacity('AlbumView', musicDetailOpacity);
    }

    function resetSongItemOpacity() {
        resetOpacityToDefault('SongItem');
    }

    function resetAlbumViewOpacity() {
        resetOpacityToDefault('AlbumView');
    }
</script>

<div class="opacity-settings">
    <h3>透明度设置</h3>
    <p class="opacity-desc">调整组件的透明度（数值越大越不透明）</p>

    <div class="opacity-row">
        <label class="opacity-label">
            <span>SongItem 组件（歌曲项）</span>
            <span class="opacity-value">{Math.round(songItemOpacity * 100)}%</span>
        </label>
        <div class="opacity-control">
            <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    bind:value={songItemOpacity}
                    class="opacity-slider"
            />
        </div>
        <div class="opacity-actions">
            <button class="apply-btn" onclick={applySongItemOpacity}>应用</button>
            <button class="reset-small-btn" onclick={resetSongItemOpacity}>重置</button>
        </div>
    </div>

    <div class="opacity-row">
        <label class="opacity-label">
            <span>AlbumView 组件（专辑视图）</span>
            <span class="opacity-value">{Math.round(musicDetailOpacity * 100)}%</span>
        </label>
        <div class="opacity-control">
            <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    bind:value={musicDetailOpacity}
                    class="opacity-slider"
            />
        </div>
        <div class="opacity-actions">
            <button class="apply-btn" onclick={applyAlbumViewOpacity}>应用</button>
            <button class="reset-small-btn" onclick={resetAlbumViewOpacity}>重置</button>
        </div>
    </div>
</div>

<style>
    .opacity-settings {
        padding: 24px;
        flex: 1;
        min-height: 0;
    }

    .opacity-desc {
        font-size: 13px;
        color: #6b7280;
        margin: 12px 0 16px 0;
    }

    /* 透明度设置 */
    .opacity-row {
        margin-bottom: 16px;
        padding: 14px 16px;
        background: #f9fafb;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
    }

    .opacity-label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        font-weight: 500;
        color: #374151;
        margin-bottom: 8px;
    }

    .opacity-value {
        font-size: 13px;
        font-weight: 600;
        color: #3b82f6;
    }

    .opacity-control {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
    }

    .opacity-slider {
        flex: 1;
        height: 6px;
        -webkit-appearance: none;
        appearance: none;
        background: #e5e7eb;
        border-radius: 3px;
        outline: none;
        cursor: pointer;
    }

    .opacity-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #3b82f6;
        border: 2px solid #fff;
        box-shadow: 0 0 0 2px rgba(59,130,246,0.2);
        cursor: pointer;
    }

    .opacity-slider::-moz-range-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #3b82f6;
        border: 2px solid #fff;
        box-shadow: 0 0 0 2px rgba(59,130,246,0.2);
        cursor: pointer;
    }

    .opacity-actions {
        display: flex;
        gap: 8px;
    }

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

    .reset-small-btn {
        padding: 5px 10px;
        background: #f3f4f6;
        color: #6b7280;
        border: none;
        border-radius: 8px;
        font-size: 12px;
        cursor: pointer;
    }

    .reset-small-btn:hover {
        background: #fee2e2;
        border-color: #fca5a5;
        color: #dc2626;
    }
</style>
