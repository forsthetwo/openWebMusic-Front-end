<!--播放栏-->
<script>
    import {onMount} from 'svelte';
    import playMusic, {
        getCurrentTime,
        getDuration,
        on as onPlaybackEvent,
        pauseSong,
        resumeSong,
        seekTo,
        setVolume
    } from './playMusic.js';
    import AdjustVolume from "$lib/MusicPlayer/AdjustVolume.svelte";
    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';
    import {getHistory} from '$lib/History/historyStore.js';
    import {playerAPI} from '$lib/LyricsAndPlaylists/lyricsAndPlaylists.js';

    // 组件状态
    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['MusicPlayerBar']);
    });

    let currentSong = $state(null);
    let isPlaying = $state(false);
    let currentTime = $state(0);
    let duration = $state(0);
    let volume = $state(50);
    let showVolumeSlider = $state(false);




    // 更新当前播放时间
    function updateProgress() {
        currentTime = getCurrentTime();
        duration = getDuration() || 1; // 避免除以0
    }

    // 播放/暂停切换
    function togglePlay() {
        if (isPlaying) {
            pauseSong();
        } else if (currentSong) {
            // 从 playMusic 模块获取实际的播放进度（不是本地 state，本地 state 在 ended 时已重置）
            const actualTime = getCurrentTime();
            const actualDuration = getDuration();
            if (actualDuration > 0 && actualTime >= actualDuration - 0.5) {
                // 歌曲已播完，重新加入播放列表并播放，同步歌词和播放列表
                playerAPI.playSong(currentSong);
            } else {
                // 歌曲还在暂停中，继续播放
                resumeSong();
            }
        }
    }

    /** 自动隐藏音量滑块的定时器 */
    let volumeHideTimer = $state(null);

    // 切换音量滑块显示/隐藏
    function toggleVolumeSlider() {
        if (showVolumeSlider) {
            showVolumeSlider = false;
            clearVolumeHideTimer();
        } else {
            showVolumeSliderTemporarily();
        }
    }

    /** 显示音量滑块并启动 2 秒自动隐藏 */
    function showVolumeSliderTemporarily() {
        showVolumeSlider = true;
        clearVolumeHideTimer();
        volumeHideTimer = setTimeout(() => {
            showVolumeSlider = false;
            volumeHideTimer = null;
        }, 2000);
    }

    /** 清除自动隐藏定时器 */
    function clearVolumeHideTimer() {
        if (volumeHideTimer) {
            clearTimeout(volumeHideTimer);
            volumeHideTimer = null;
        }
    }

    // 处理音量变化
    function handleVolumeChange(e) {
        const newVolume = +e.target.value;
        volume = newVolume;
        setVolume(newVolume / 100);
        showVolumeSliderTemporarily();
        e.stopPropagation();
        e.preventDefault();
    }

    // 处理进度条点击
    function handleProgressClick(e) {
        if (!duration) return;

        // 获取进度条的位置和宽度
        const progressBar = e.currentTarget;
        const rect = progressBar.getBoundingClientRect();
        // 计算点击位置占进度条的百分比
        const clickPosition = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));

        // 计算对应的播放时间
        const seekTime = clickPosition * duration;
        // 跳转到指定时间
        seekTo(Number(seekTime.toFixed(6)));

        // 立即更新当前时间，使UI响应更及时
        // currentTime = seekTime;
    }

    /**
     * 监听快捷键处理器派发的自定义事件 - 切换播放/暂停
     */
    function handleShortcutTogglePlay() {
        togglePlay();
    }

    /**
     * 监听快捷键处理器派发的音量变化事件
     */
    function handleShortcutVolumeChange(e) {
        const newVolume = e.detail.volume;
        volume = Math.round(newVolume * 100);
        showVolumeSliderTemporarily();
    }

    /**
     * 播放上一首（从历史记录中获取）
     * 历史记录按播放时间倒序，最新的在前（index 0）
     * 当前正在播放的歌曲应该在历史记录中排在最前面
     * 上一首应该是历史记录中当前歌曲的后一首
     */
    async function handlePrevious() {
        const history = await getHistory();
        if (!history.length) return;

        if (!currentSong) {
            playerAPI.playSong(history[0]);
            return;
        }

        const currentIndex = history.findIndex(s => s.id === currentSong.id);
        // 当前歌曲在历史记录中的位置，后一首才是上一首
        if (currentIndex >= 0 && currentIndex < history.length - 1) {
            playerAPI.playSong(history[currentIndex + 1]);
        } else {
            // 当前歌曲不在历史记录中或是最后一首，播放最新的
            playerAPI.playSong(history[0]);
        }
    }

    /**
     * 移除当前正在播放的歌曲
     */
    function handleNext() {
        if (currentSong) {
            playerAPI.removeSong(currentSong);
        }
    }

    // 组件挂载时初始化
    onMount(() => {
        // 初始化播放器
        playMusic.initPlayer();

        // 添加事件监听
        const unsubscribers = [
            onPlaybackEvent('play', (song) => {
                isPlaying = true;
                currentSong = song || currentSong;
            }),
            onPlaybackEvent('pause', () => {
                isPlaying = false;
            }),
            onPlaybackEvent('timeupdate', () => {
                updateProgress();
            }),
            onPlaybackEvent('ended', () => {
                // 播放结束后的处理
                isPlaying = false;
                currentTime = 0;
                duration = 0;
            })
        ];

        // 添加自定义事件监听（由 KeyboardShortcutHandler 触发）
        window.addEventListener('shortcut:togglePlay', handleShortcutTogglePlay);
        window.addEventListener('shortcut:volumeChange', handleShortcutVolumeChange);

        // 设置初始音量
        setVolume(volume / 100);

        // 清理函数
        return () => {
            unsubscribers.forEach(unsubscribe => unsubscribe());
            window.removeEventListener('shortcut:togglePlay', handleShortcutTogglePlay);
            window.removeEventListener('shortcut:volumeChange', handleShortcutVolumeChange);
        };
    });


    // 暴露当前播放状态和歌曲信息
    let currentSongTitle = $derived(currentSong?.title || '当前播放歌曲');
    let currentArtist = $derived(currentSong?.artist || '艺术家');
    let progress = $derived(duration ? (currentTime / duration) * 100 : 0);
</script>


<!-- 播放器容器 -->
<div class="player-container" style={bgStyle}>
    <!-- 进度条 -->
    <button  aria-label="进度条" class="progress-bar"  onclick={handleProgressClick}>
        <div class="progress-fill" style="width: {progress}%"></div>
    </button>

    <!-- 播放器主区域 -->
    <div class="player-bar">
        <!-- 歌曲信息 -->
        <div class="info">
            <div class="title">{currentSongTitle}</div>
            <div class="artist">{currentArtist}</div>
        </div>

        <!-- 控制按钮区域 -->
        <div class="controls">
            <!-- 上一首按钮 -->
            <button class="control-button" onclick={handlePrevious} aria-label="Previous">
                <svg class="control-icon" fill="none" viewBox="0 0 24 24">
                    <path d="M10 12L19 5V19L10 12Z" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M5 5V19" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>

            <!-- 播放/暂停按钮 -->
                <button class="control-button" onclick={togglePlay} aria-label="{isPlaying ? '暂停' : '播放'}">
                {#if isPlaying}
                    <!-- 暂停图标 -->
                    <svg class="control-icon" fill="none" viewBox="0 0 24 24">
                        <g stroke-linecap="round" stroke-linejoin="round">
                            <path d="M8.5 5H9.5V19H8.5Z"/>
                            <path d="M14.5 5H15.5V19H14.5Z"/>
                        </g>
                    </svg>
                {:else}
                    <!-- 播放图标 -->
                    <svg class="control-icon" fill="none" viewBox="0 0 24 24">
                        <path d="M8 5L19 12L8 19V5Z" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                {/if}
            </button>

            <!-- 下一首按钮 -->
            <button class="control-button" onclick={handleNext} aria-label="Next">
                <svg class="control-icon" fill="none" viewBox="0 0 24 24">
                    <path d="M14 12L5 19V5L14 12Z" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M19 5V19" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        </div>

        <!-- 右侧控制区域 -->
        <div class="right-controls">
            <!-- 音量控制区域 -->
            <AdjustVolume toggleVolumeSlider={toggleVolumeSlider} showVolumeSlider={showVolumeSlider}
                          volume={volume} handleVolumeChange={handleVolumeChange}/>
        </div>
    </div>
</div>
<style>

    /* 播放器容器样式 */
    .player-container {
        display: flex;
        flex-direction: column;
        width: 100%;
        backdrop-filter: blur(12px);
        box-shadow: 0 -1px 4px rgba(0, 0, 0, 0.08);
        border-top: 1px solid #e5e7eb;
        user-select: none;
    }

    /* 播放器主区域样式 */
    .player-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 32px;
        height: 88px;
        box-sizing: border-box;
        gap: 20px;
    }

    /* 歌曲信息样式 */
    .info {
        display: flex;
        flex-direction: column;
        justify-content: center;
        overflow: hidden;
        min-width: 0;
    }

    /* 歌曲标题样式 */
    .title {
        font-size: 18px;
        font-weight: 600;
        color: #111827;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* 艺术家名称样式 */
    .artist {
        font-size: 15px;
        color: #6b7280;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* 控制按钮区域样式 */
    .controls {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 32px;
        flex-shrink: 0;
    }

    /* 控制按钮样式 */
    .control-button {
        background: none;
        border: none;
        cursor: pointer;
        padding: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #111827;
        transition: opacity 0.2s ease;
    }

    /* 控制按钮 hover 样式 */
    .control-button:hover {
        opacity: 0.7;
    }

    /* 控制图标样式 */
    .control-icon {
        width: 26px;
        height: 26px;
        stroke-width: 1.8;
        stroke: currentColor;
    }

    /* 右侧控制区域样式 */
    .right-controls {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 16px;
        width: 120px;
        flex-shrink: 0;
        position: relative;
    }

    /* 音量控制区域 */





    /* 进度条样式 */
    .progress-bar {
        height: 5px;
        width: 100%;
        background-color: #e5e7eb;
        position: relative;
        overflow: hidden;
    }

    /* 进度条填充样式 */
    .progress-fill {
        height: 100%;
        background-color: #3b82f6;
        width: 0;
        transition: width 0.2s ease-in-out;
    }
</style>