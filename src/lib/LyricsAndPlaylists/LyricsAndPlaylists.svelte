<script>
    //显示歌词和播放列表
   import ToggleButton from "$lib/LyricsAndPlaylists/ToggleButton.svelte";
    import Lyrics from "$lib/LyricsAndPlaylists/Lyrics.svelte";
    import Playlist from "$lib/LyricsAndPlaylists/Playlist.svelte";
    import { mode } from './lyricsAndPlaylists.js';
    import {backgroundSettings, getBackgroundStyle, playlistBehaviorSettings} from '$lib/Settings/settingsStore.js';

    // 根据 mode store 确定是否显示播放列表
    let isPlaylist = $state(false);
    let bgStyle = $state('');
    let autoReturnEnabled = $state(true);
    let autoReturnTimer = null;
    const AUTO_RETURN_DELAY = 6000; // 6秒无操作自动返回歌词模式

    // 订阅播放列表行为设置
    playlistBehaviorSettings.subscribe(settings => {
        autoReturnEnabled = settings.autoReturnToLyrics;
    });

    // 订阅 mode store 的变化
    mode.subscribe(val => {
        isPlaylist = val === 'playlist';
        // 切换到播放列表模式时启动自动返回定时器
        if (isPlaylist && autoReturnEnabled) {
            startAutoReturnTimer();
        } else {
            clearAutoReturnTimer();
        }
    });

    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['LyricsAndPlaylists']);
    });

    /**
     * 切换模式时更新 store
     */
    function handleToggle() {
        mode.update(current => current === 'lyrics' ? 'playlist' : 'lyrics');
    }

    /**
     * 重置自动返回定时器（用户操作时调用）
     */
    function resetAutoReturnTimer() {
        if (isPlaylist && autoReturnEnabled) {
            clearAutoReturnTimer();
            startAutoReturnTimer();
        }
    }

    function startAutoReturnTimer() {
        clearAutoReturnTimer();
        autoReturnTimer = setTimeout(() => {
            mode.set('lyrics');
        }, AUTO_RETURN_DELAY);
    }

    function clearAutoReturnTimer() {
        if (autoReturnTimer) {
            clearTimeout(autoReturnTimer);
            autoReturnTimer = null;
        }
    }
</script>

<div class="container" style={bgStyle}
     onclick={resetAutoReturnTimer}
     onkeydown={resetAutoReturnTimer}
     ontouchstart={resetAutoReturnTimer}
     onmousewheel={resetAutoReturnTimer}
     onwheel={resetAutoReturnTimer}>
    <div style="width: 100%">
        <div class="panel-wrapper" class:active={!isPlaylist}>
            <Lyrics/>
        </div>
        <div class="panel-wrapper" class:active={isPlaylist}>
            <Playlist/>
        </div>
    </div>
    <div class="row">
        <ToggleButton isPlaylist={isPlaylist} ontoggle={handleToggle}/>
    </div>

</div>
<style>
    .container {
        display: flex;
        position: relative;
        height: 100%;
        width: 27%;
    }
    .row{
        position: absolute;
        bottom: 0;
        left: 0;
    }
    .panel-wrapper {
        height: 100%;
        width: 100%;
    }
    .panel-wrapper:not(.active) {
        display: none;
    }
</style>
