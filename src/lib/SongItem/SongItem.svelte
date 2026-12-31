<script>
    import {onMount} from 'svelte';
    import {menuManager} from '$lib/SongItem/menuManager.js';
    import {playerAPI} from "$lib/LyricsAndPlaylists/lyricsAndPlaylists.js";
    import {getAllPlayLists, addToPlayList} from "$lib/pageApi/musicLibrary.js";
    import {opacitySettings} from '$lib/Settings/settingsStore.js';
    import {portal} from '$lib/actions/portal.js';

    let {id,resourceLink, title = "歌曲标题", artist = "艺术家", playing = false} = $props();

    let itemOpacity = $state(0.7);
    opacitySettings.subscribe(settings => {
        itemOpacity = settings['SongItem'] ?? 0.7;
    });


    let menuX = $state(0);
    let menuY = $state(0);
    let showMenu = $state(false);

    // 添加到歌单对话框状态
    let showPlaylistDialog = $state(false);
    let playlistOptions = $state([]);
    let playlistLoading = $state(false);

    // 为每个菜单项生成唯一ID
    let menuId = 'menu-' + Math.random().toString(36).substring(2, 11);

    function handleContextMenu(event) {
        event.preventDefault();
        event.stopPropagation();

        menuX = event.clientX;
        menuY = event.clientY;
        menuManager.openMenu(menuId);
    }

    async function openAddToPlaylist() {
        menuManager.closeMenu();
        showPlaylistDialog = true;
        playlistLoading = true;
        try {
            const data = await getAllPlayLists();
            if (data && typeof data === 'object') {
                playlistOptions = Object.keys(data);
            } else {
                playlistOptions = [];
            }
        } catch (e) {
            console.error('获取歌单列表失败:', e);
            playlistOptions = [];
        } finally {
            playlistLoading = false;
        }
    }

    async function handleAddToPlaylist(playlistName) {
        try {
            await addToPlayList(id, playlistName);
            showPlaylistDialog = false;
        } catch (e) {
            console.error('添加到歌单失败:', e);
            alert('添加到歌单失败：' + (e.message || '未知错误'));
        }
    }

    function handleMenuClick(option) {
        console.log(`选择菜单项：${option}`);
        switch (option) {
            case "添加到歌单":
                openAddToPlaylist();
                break
            case "添加到播放列表":
                playerAPI.addSong({
                    id: id,
                    title: title,
                    artist: artist,
                    audioUrl: resourceLink.startsWith("http")?resourceLink : window.location.protocol+"//"+window.location.host+"/api"+resourceLink// 确保歌曲对象包含音频URL
                })
                break
            case "查看详情":
                break

        }
        menuManager.closeMenu();
    }

    function playMusic() {
        playerAPI.playSong({
            id: id,
            title: title,
            artist: artist,
            audioUrl: resourceLink.startsWith("http")?resourceLink : window.location.protocol+"//"+window.location.host+"/api"+resourceLink// 确保歌曲对象包含音频URL
        })
    }

    // 订阅菜单状态变化
    onMount(() => {
        const unsubscribe = menuManager.subscribe((previousId, newId) => {
            showMenu = newId === menuId;
        });

        return () => {
            unsubscribe();
            // 如果当前菜单是打开的，关闭它
            if (showMenu) {
                menuManager.closeMenu();
            }
        };
    });
</script>


<div class="song-item" role="main" oncontextmenu={handleContextMenu} style="opacity: {itemOpacity};">
    <!-- 左侧信息 -->
    <div class="info-wrapper">
        <div class="info">
            <div class="title">{title}</div>
            <div class="artist">{artist}</div>
        </div>
    </div>

    <!-- 右侧播放按钮和菜单 -->
    <div class="right-buttons">
        <button class="play-button" onclick={playMusic} aria-label="播放">
            <svg class="play-icon" width="32" height="32" viewBox="0 0 48 48">
                <polygon points="16,12 32,24 16,32"
                         stroke="currentColor"
                         stroke-width="2"
                         fill="none"
                         stroke-linejoin="round"
                         stroke-linecap="round"/>
            </svg>
        </button>

        <button class="menu-button" onclick={(e) => {
      e.stopPropagation();
      handleContextMenu(e);
    }}>⋮
        </button>
    </div>

    {#if showMenu}
        <ul use:portal
            class="menu"
            style="left: {menuX}px; top: {menuY}px">
            <li><button onclick={() => handleMenuClick("添加到歌单")}>添加到歌单</button></li>
            <li><button onclick={() => handleMenuClick("添加到播放列表")}>添加到播放列表</button></li>
            <li><button onclick={() => handleMenuClick("查看详情")}>查看详情</button></li>
        </ul>
    {/if}
</div>

{#if showPlaylistDialog}
    <div class="dialog-overlay" onclick={() => showPlaylistDialog = false} role="presentation"></div>
    <div class="dialog" role="dialog" aria-modal="true">
        <h3 class="dialog-title">添加到歌单</h3>
        {#if playlistLoading}
            <div class="dialog-loading">加载歌单列表...</div>
        {:else if playlistOptions.length === 0}
            <div class="dialog-empty">暂无歌单，请先在歌单页面创建</div>
        {:else}
            <ul class="playlist-select-list">
                {#each playlistOptions as name}
                    <li>
                        <button class="playlist-select-item" onclick={() => handleAddToPlaylist(name)}>
                            {name}
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}
        <div class="dialog-actions">
            <button class="dialog-btn cancel" onclick={() => showPlaylistDialog = false}>取消</button>
        </div>
    </div>
{/if}


<style>
    .song-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        margin: 8px 0;
        border-radius: 10px;
        background-color: rgba(255, 255, 255, 0.7);
        transition: background-color 0.2s ease;
        cursor: pointer;
        position: relative;
    }

    .song-item:hover {
        background-color: #f2f2f2;
    }

    .info-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
    }

    .info {
        display: flex;
        flex-direction: column;
    }

    .title {
        font-size: 16px;
        font-weight: 500;
        color: #111;
    }

    .artist {
        font-size: 13px;
        color: #888;
    }

    .right-buttons {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .play-button,
    .menu-button {
        background: none;
        border: none;
        padding: 4px;
        cursor: pointer;
    }

    .play-icon {
        stroke: #444;
        stroke-width: 2;
        fill: none;
        transition: stroke 0.2s ease;
    }

    .play-button:hover .play-icon {
        stroke: #000;
    }

    .menu-button {
        font-size: 18px;
        color: #666;
    }

    .menu {
        position: fixed;
        top: 0;
        left: 0;
        background-color: white;
        border: 1px solid #ddd;
        border-radius: 6px;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
        z-index: 9999;
        min-width: 140px;
        opacity: 1 !important;
    }

    .menu ul {
        list-style: none;
        margin: 0;
        padding: 8px 0;
    }

    .menu li {
        font-size: 14px;
        color: #333;
        cursor: pointer;
        opacity: 1 !important;
        position: relative;
    }

    .menu li button {
        display: block;
        width: 100%;
        background: none;
        border: none;
        padding: 8px 16px;
        margin: 0;
        font-size: inherit;
        color: inherit;
        text-align: left;
        cursor: pointer;
    }

    .menu li:hover {
        background-color: #eee;
    }

    .dialog-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.4);
        z-index: 200;
    }

    .dialog {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #fff;
        border-radius: 14px;
        padding: 1.5rem 2rem 1.75rem;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        z-index: 201;
        min-width: 320px;
        max-width: 90vw;
        max-height: 85vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }

    .dialog-title {
        margin: 0 0 0.75rem;
        font-size: 1.15rem;
        font-weight: 600;
        color: #111;
    }

    .dialog-loading,
    .dialog-empty {
        padding: 1rem 0;
        text-align: center;
        color: #999;
        font-size: 0.9rem;
    }

    .playlist-select-list {
        list-style: none;
        margin: 0;
        padding: 0;
        max-height: min(260px, 40vh);
        overflow-y: auto;
        flex-shrink: 1;
        min-height: 0;
    }

    .playlist-select-item {
        display: block;
        width: 100%;
        padding: 0.65rem 0.75rem;
        background: none;
        border: none;
        border-radius: 8px;
        font-size: 0.95rem;
        color: #333;
        text-align: left;
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .playlist-select-item:hover {
        background: #f0f0f5;
    }

    .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 1rem;
        flex-shrink: 0;
    }

    .dialog-btn {
        padding: 0.5rem 1.25rem;
        border-radius: 8px;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        border: none;
        transition: background 0.2s ease;
    }

    .dialog-btn.cancel {
        background: #e8e8ed;
        color: #333;
    }

    .dialog-btn.cancel:hover {
        background: #d1d1d6;
    }
</style>