<script>
    import { playlist, currentsong, playerAPI } from './lyricsAndPlaylists.js';

    /** 当前播放列表 */
    let songList = $state([]);

    // 订阅播放列表变化
    playlist.subscribe(val => songList = val);

    /**
     * 从播放列表中移除指定歌曲
     * @param {Object} song
     * @param event 事件对象
     */
    function handleRemove(song, event) {
        event.stopPropagation();
        playerAPI.removeSong(song);
    }
</script>

<div class="playlist-panel">
    {#if songList.length === 0}
        <div class="empty-hint">
            <svg viewBox="0 0 48 48" fill="none" class="empty-icon">
                <circle cx="24" cy="24" r="18" stroke="#ccc" stroke-width="2" stroke-dasharray="4 4"/>
                <line x1="24" y1="16" x2="24" y2="32" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
                <line x1="16" y1="24" x2="32" y2="24" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <p>播放列表为空</p>
            <span>添加一些音乐开始享受吧</span>
        </div>
    {:else}
        <div class="list-header">
            <span class="list-title">播放列表</span>
            <div class="header-actions">
                <button class="clear-btn" onclick={() => playerAPI.clearAll()} aria-label="清空播放列表" title="清空播放列表">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        <line x1="10" y1="11" x2="10" y2="17"/>
                        <line x1="14" y1="11" x2="14" y2="17"/>
                    </svg>
                </button>
                <span class="list-count">{songList.length} 首</span>
            </div>
        </div>
        <ul class="song-list">
            {#each songList as song, i}
                <li class="song-item"
                    class:active={currentsong?.id === song.id}
                    role="listitem">
                    <button class="info" onclick={() => playerAPI.playSong(song)}>
                        <span class="name">{song.title || '未知歌曲'}</span>
                        <span class="artist">{song.artist || '未知艺术家'}</span>
                    </button>
                    {#if currentsong?.id === song.id}
                        <span class="playing-indicator">
                            <span></span><span></span><span></span>
                        </span>
                    {/if}
                    <button class="remove-btn" onclick={(e) => handleRemove(song, e)} aria-label="从播放列表删除">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            <line x1="10" y1="11" x2="10" y2="17"/>
                            <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                    </button>
                </li>
            {/each}
        </ul>
    {/if}
</div>

<style>
    .playlist-panel {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 8px 0;
        box-sizing: border-box;
    }

    /* ── 空状态 ── */
    .empty-hint {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #999;
        gap: 8px;
        user-select: none;
    }
    .empty-icon {
        width: 48px;
        height: 48px;
        opacity: 0.5;
        margin-bottom: 8px;
    }
    .empty-hint p {
        font-size: 14px;
        color: #888;
    }
    .empty-hint span {
        font-size: 12px;
        color: #bbb;
    }

    /* ── 列表头部 ── */
    .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 4px 16px 12px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        margin-bottom: 4px;
    }
    .list-title {
        font-size: 15px;
        font-weight: 600;
        color: #333;
    }
    .list-count {
        font-size: 12px;
        color: #aaa;
    }
    .header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .clear-btn {
        background: none;
        border: none;
        padding: 4px;
        cursor: pointer;
        color: #ccc;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: color 0.2s, background 0.2s;
    }
    .clear-btn:hover {
        color: #e81123;
        background: rgba(232, 17, 35, 0.08);
    }

    /* ── 歌曲列表 ── */
    .song-list {
        flex: 1;
        overflow-y: auto;
        padding: 0 8px;
        margin: 0;
        list-style: none;
    }
    .song-list::-webkit-scrollbar {
        width: 4px;
    }
    .song-list::-webkit-scrollbar-thumb {
        background: rgba(0, 0, 0, 0.1);
        border-radius: 4px;
    }

    .song-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 10px;
        cursor: pointer;
        transition: background 0.2s;
        position: relative;
    }
    .song-item:hover {
        background: rgba(0, 0, 0, 0.04);
    }
    .song-item:active {
        background: rgba(0, 0, 0, 0.08);
    }
    .song-item.active {
        background: rgba(0, 0, 0, 0.06);
    }

    .index {
        width: 20px;
        font-size: 12px;
        color: #bbb;
        text-align: center;
        flex-shrink: 0;
    }
    .song-item.active .index {
        color: #666;
    }

    .info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }
    .name {
        font-size: 13px;
        color: #333;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .song-item.active .name {
        color: #000;
        font-weight: 500;
    }
    .artist {
        font-size: 11px;
        color: #aaa;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* ── 正在播放指示器 ── */
    .playing-indicator {
        display: flex;
        align-items: end;
        gap: 2px;
        height: 16px;
        flex-shrink: 0;
    }
    .playing-indicator span {
        display: block;
        width: 3px;
        background: #555;
        border-radius: 2px;
        animation: audio-wave 0.8s ease-in-out infinite alternate;
    }
    .playing-indicator span:nth-child(1) { height: 6px;  animation-delay: 0s; }
    .playing-indicator span:nth-child(2) { height: 10px; animation-delay: 0.15s; }
    .playing-indicator span:nth-child(3) { height: 14px; animation-delay: 0.3s; }

    @keyframes audio-wave {
        0%   { transform: scaleY(0.5); }
        100% { transform: scaleY(1); }
    }

    /* ── 删除按钮 ── */
    .remove-btn {
        background: none;
        border: none;
        padding: 4px;
        cursor: pointer;
        color: #ccc;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: color 0.2s, background 0.2s;
        opacity: 0;
    }
    .song-item:hover .remove-btn {
        opacity: 1;
    }
    .remove-btn:hover {
        color: #e81123;
        background: rgba(232, 17, 35, 0.08);
    }
</style>
