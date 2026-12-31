<script>
    import {onMount} from 'svelte';
    import SongItem from '$lib/SongItem/SongItem.svelte';
    import {getHistory, clearHistory} from '$lib/History/historyStore.js';
    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';

    let songs = $state([]);
    let loading = $state(true);
    let bgStyle = $state('');

    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['History']);
    });

    async function loadHistory() {
        loading = true;
        songs = await getHistory();
        loading = false;
    }

    async function handleClear() {
        await clearHistory();
        songs = [];
    }

    function formatTime(timestamp) {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        // 今天内显示时间
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'});
        }
        // 昨天
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) {
            return '昨天 ' + date.toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'});
        }
        // 本周内
        const weekDay = date.toLocaleDateString('zh-CN', {weekday: 'short'});
        const timeStr = date.toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'});
        if (diff < 7 * 24 * 60 * 60 * 1000) {
            return weekDay + ' ' + timeStr;
        }
        // 更早
        return date.toLocaleDateString('zh-CN', {month: 'numeric', day: 'numeric'}) + ' ' + timeStr;
    }

    onMount(() => {
        loadHistory();
    });
</script>

<div class="history-page" style={bgStyle}>
    <div class="header">
        <h2 class="title">播放历史</h2>
        {#if songs.length > 0}
            <button class="clear-btn" onclick={handleClear}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                清空历史
            </button>
        {/if}
    </div>

    {#if loading}
        <div class="empty-state">加载中...</div>
    {:else if songs.length === 0}
        <div class="empty-state">
            <div class="empty-icon">
                <svg width="64" height="64" viewBox="0 0 48 48" fill="none" stroke="#ccc" stroke-width="2"
                     stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="24" cy="24" r="20"/>
                    <path d="M24 16v8l6 6"/>
                </svg>
            </div>
            <p class="empty-text">暂无播放记录</p>
            <p class="empty-hint">播放歌曲后，这里会显示历史记录</p>
        </div>
    {:else}
        <div class="song-list">
            {#each songs as song (song.id)}
                <div class="history-item">
                    <div class="play-time">{formatTime(song.playedAt)}</div>
                    <SongItem
                        id={song.id}
                        resourceLink={song.audioUrl}
                        title={song.title}
                        artist={song.artist}
                    />
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .history-page {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background-color: #f9f9f9;
    }

    .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px;
        flex-shrink: 0;
    }

    .title {
        font-size: 24px;
        font-weight: 700;
        color: #111;
        margin: 0;
    }

    .clear-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 16px;
        background-color: #fff;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        color: #666;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .clear-btn:hover {
        background-color: #fee2e2;
        border-color: #fca5a5;
        color: #dc2626;
    }

    .song-list {
        flex: 1;
        padding: 0 24px 24px;
        overflow-y: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .song-list::-webkit-scrollbar {
        display: none;
    }
    .history-item {
        margin-bottom: 4px;
    }

    .play-time {
        font-size: 12px;
        color: #999;
        padding: 8px 16px 2px;
    }

    .empty-state {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #999;
        gap: 12px;
    }

    .empty-icon {
        opacity: 0.5;
    }

    .empty-text {
        font-size: 18px;
        font-weight: 500;
        color: #888;
        margin: 0;
    }

    .empty-hint {
        font-size: 14px;
        color: #aaa;
        margin: 0;
    }
</style>