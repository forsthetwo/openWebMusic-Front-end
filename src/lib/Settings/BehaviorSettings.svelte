<script>
    import { playlistBehaviorSettings, updatePlaylistBehavior } from "$lib/Settings/settingsStore.js";

    // 行为设置
    let autoReturnToLyrics = $state(true);

    // 订阅 store
    playlistBehaviorSettings.subscribe(settings => {
        autoReturnToLyrics = settings.autoReturnToLyrics;
    });

    function handleAutoReturnToggle() {
        updatePlaylistBehavior('autoReturnToLyrics', !autoReturnToLyrics);
    }
</script>

<div class="behavior-settings">
    <h3>播放列表行为设置</h3>
    <p class="opacity-desc">控制播放列表的自动行为</p>

    <div class="behavior-row">
        <div class="behavior-info">
            <span class="behavior-label">自动返回歌词模式</span>
            <span class="behavior-desc">在播放列表模式下，6秒无操作后自动切换回歌词模式</span>
        </div>
        <label class="toggle-switch">
            <input type="checkbox" checked={autoReturnToLyrics} onchange={handleAutoReturnToggle} />
            <span class="toggle-track">
                <span class="toggle-knob"></span>
            </span>
        </label>
    </div>
</div>

<style>
    .behavior-settings {
        padding: 24px;
        flex: 1;
        min-height: 0;
    }

    .opacity-desc {
        font-size: 13px;
        color: #6b7280;
        margin: 12px 0 16px 0;
    }

    .behavior-desc {
        font-size: 12px;
        color: #6b7280;
    }

    /* ── 行为设置 ── */
    .behavior-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        background: #f9fafb;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
    }
    .behavior-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }
    .behavior-label {
        font-size: 14px;
        font-weight: 500;
        color: #374151;
    }
    .behavior-desc {
        font-size: 12px;
        color: #6b7280;
    }

    /* ── 开关按钮 ── */
    .toggle-switch {
        position: relative;
        display: inline-block;
        width: 44px;
        height: 24px;
        flex-shrink: 0;
    }
    .toggle-switch input {
        opacity: 0;
        width: 0;
        height: 0;
    }
    .toggle-track {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: #e5e7eb;
        transition: 0.3s;
        border-radius: 24px;
    }
    .toggle-track .toggle-knob {
        position: absolute;
        top: 3px;
        left: 3px;
        height: 18px;
        width: 18px;
        background: #fff;
        border-radius: 50%;
        transition: 0.3s;
    }
    .toggle-switch input:checked + .toggle-track {
        background: #3b82f6;
    }
    .toggle-switch input:checked + .toggle-track .toggle-knob {
        transform: translateX(20px);
    }
</style>
