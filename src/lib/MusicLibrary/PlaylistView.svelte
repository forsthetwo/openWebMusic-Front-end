<!-- 歌单视图组件 -->
<script>
    import {onMount} from "svelte";
    import {viewStyleStore} from "./viewStyleStore.js";
    import MusicList from './MusicList.svelte';
    import MusicDetail from './MusicDetail.svelte';
    import { getAllPlayLists, getPlayListByName, getAllMusicInfo, addToPlayList } from '$lib/pageApi/musicLibrary.js';

    let viewStyle = $state('grid');
    viewStyleStore.subscribe(val => viewStyle = val);
    let viewState = $state('list');
    let selectedItem = $state(null);
    let playlists = $state([]);
    let tracks = $state([]);
    let loading = $state(true);

    // 缓存所有音乐信息，用于获取歌曲名称和艺术家
    let musicInfoMap = $state({});
    // 缓存所有音乐列表，用于创建歌单时搜索选择歌曲
    let allMusicData = $state([]);

    // 创建歌单对话框状态
    let showCreateDialog = $state(false);
    let newPlaylistName = $state('');
    let selectedMusicId = $state(null);
    let selectedMusicName = $state('');
    let searchQuery = $state('');
    let filteredMusicData = $state([]);

    // 筛选搜索框是否获得焦点（显示下拉列表）
    let searchFocused = $state(false);

    onMount(async () => {
        await loadPlaylists();
    });

    async function loadPlaylists() {
        loading = true;
        try {
            const [playlistData, musicData] = await Promise.all([
                getAllPlayLists(),
                getAllMusicInfo()
            ]);

            allMusicData = musicData || [];

            // 构建音乐信息映射 { musicId: { name, artist } }
            if (musicData) {
                musicInfoMap = musicData.reduce((map, music) => {
                    const musicId = music.musicId;
                    if (musicId) {
                        map[musicId] = {
                            name: music.songName || '未知歌曲',
                            artist: music.artist || '未知艺术家'
                        };
                    }
                    return map;
                }, {});
            }

            // 解析歌单数据
            if (playlistData && typeof playlistData === 'object') {
                playlists = Object.entries(playlistData).map(([name, entries]) => {
                    const count = Array.isArray(entries) ? entries.length : 0;
                    const firstEntry = Array.isArray(entries) && entries.length > 0 ? entries[0] : null;
                    const firstMusicId = firstEntry?.musicId || firstEntry?.music_id;
                    const firstMusicInfo = firstMusicId ? musicInfoMap[firstMusicId] : null;

                    return {
                        id: name,
                        title: name,
                        artist: firstMusicInfo?.artist || `${count} 首歌曲`,
                        cover: firstMusicInfo?.cover || '',
                        count: count
                    };
                });

            }

        } catch (error) {
            console.error('加载歌单数据失败:', error);
        } finally {
            loading = false;
        }
    }

    function openCreateDialog() {
        newPlaylistName = '';
        selectedMusicId = null;
        selectedMusicName = '';
        searchQuery = '';
        filteredMusicData = [];
        searchFocused = false;
        showCreateDialog = true;
    }

    function closeCreateDialog() {
        showCreateDialog = false;
        newPlaylistName = '';
        selectedMusicId = null;
        selectedMusicName = '';
        searchQuery = '';
        filteredMusicData = [];
        searchFocused = false;
    }

    function handleSearchInput() {
        const query = searchQuery.trim().toLowerCase();
        if (!query) {
            filteredMusicData = [];
            return;
        }
        filteredMusicData = allMusicData.filter(music => {
            const name = (music.songName || '').toLowerCase();
            const artist = (music.artist || '').toLowerCase();
            return name.includes(query) || artist.includes(query);
        });
    }

    function selectMusic(music) {
        selectedMusicId = music.musicId;
        selectedMusicName = music.songName || '未知歌曲';
        searchQuery = music.songName + ' - ' + (music.artist || '');
        filteredMusicData = [];
        searchFocused = false;
    }

    async function handleCreatePlaylist() {
        const name = newPlaylistName.trim();
        if (!name) {
            alert('请输入歌单名称');
            return;
        }

        if (!selectedMusicId) {
            alert('请选择一首要加入歌单的歌曲');
            return;
        }

        try {
            await addToPlayList(selectedMusicId, name);
            await loadPlaylists();
            closeCreateDialog();
        } catch (error) {
            console.error('创建歌单失败:', error);
            alert('创建歌单失败：' + (error.message || '未知错误'));
        }
    }

    async function handleSelect(item) {
        selectedItem = item;
        loading = true;
        try {
            const playlistEntries = await getPlayListByName(item.title);
            if (playlistEntries && Array.isArray(playlistEntries)) {
                tracks = playlistEntries.map(entry => {
                    const musicId = entry.musicId || entry.music_id;
                    const musicInfo = musicId ? musicInfoMap[musicId] : null;
                    return {
                        id: musicId || entry.id,
                        name: musicInfo?.name || entry.name || entry.title || '未知歌曲',
                        artist: musicInfo?.artist || entry.artist || entry.singer || '未知艺术家'
                    };
                });
            } else {
                tracks = [];
            }
            viewState = 'detail';
        } catch (error) {
            console.error('获取歌单详情失败:', error);
            tracks = [];
        } finally {
            loading = false;
        }
    }

    function handleBack() {
        selectedItem = null;
        tracks = [];
        viewState = 'list';
    }
</script>

{#if viewState === 'list'}
    <div class="playlist-header">
        <h2 class="playlist-title">歌单列表</h2>
        <button class="create-btn" onclick={openCreateDialog}>
            <svg class="plus-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            创建歌单
        </button>
    </div>

    <MusicList
        items={playlists}
        {viewStyle}
        onSelect={handleSelect}
    />
{:else if viewState === 'detail'}
    <MusicDetail
        selectedItem={selectedItem}
        {tracks}
        onBack={handleBack}
    />
{/if}

{#if showCreateDialog}
    <div class="dialog-overlay" onclick={closeCreateDialog} role="presentation"></div>
    <div class="dialog" role="dialog" aria-modal="true">
        <h3 class="dialog-title">创建新歌单</h3>

        <label class="dialog-label">歌单名称</label>
        <input
            type="text"
            class="dialog-input"
            placeholder="请输入歌单名称"
            bind:value={newPlaylistName}
            onkeydown={(e) => { if (e.key === 'Escape') closeCreateDialog(); }}
        />

        <label class="dialog-label">选择歌曲</label>
        <div class="search-wrapper">
            <input
                type="text"
                class="dialog-input search-input"
                placeholder="搜索歌曲名称或艺术家..."
                bind:value={searchQuery}
                oninput={handleSearchInput}
                onfocus={() => { searchFocused = true; }}
                onblur={() => { setTimeout(() => { searchFocused = false; }, 200); }}
                onkeydown={(e) => { if (e.key === 'Escape') closeCreateDialog(); }}
            />
            {#if searchFocused && filteredMusicData.length > 0}
                <ul class="search-dropdown">
                    {#each filteredMusicData as music}
                        <li class="search-item" onmousedown={() => selectMusic(music)}>
                            <span class="search-item-name">{music.songName || '未知歌曲'}</span>
                            <span class="search-item-artist">{music.artist || '未知艺术家'}</span>
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>

        {#if selectedMusicId}
            <div class="selected-music">
                已选歌曲：{selectedMusicName}
            </div>
        {/if}

        <div class="dialog-actions">
            <button class="dialog-btn cancel" onclick={closeCreateDialog}>取消</button>
            <button class="dialog-btn confirm" onclick={handleCreatePlaylist} disabled={!selectedMusicId}>创建</button>
        </div>
    </div>
{/if}

<style>
    .playlist-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1rem;
    }

    .playlist-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #111;
        margin: 0;
    }

    .create-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 8px;
        background: #007aff;
        color: #fff;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.2s ease;
    }

    .create-btn:hover {
        background: #0060d0;
    }

    .plus-icon {
        width: 16px;
        height: 16px;
        stroke: #fff;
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
        min-width: 380px;
        max-width: 90vw;
    }

    .dialog-title {
        margin: 0 0 0.75rem;
        font-size: 1.15rem;
        font-weight: 600;
        color: #111;
    }

    .dialog-label {
        display: block;
        margin: 0.5rem 0 0.3rem;
        font-size: 0.85rem;
        font-weight: 500;
        color: #555;
    }

    .dialog-input {
        width: 100%;
        padding: 0.6rem 0.75rem;
        border: 1px solid #ddd;
        border-radius: 8px;
        font-size: 0.95rem;
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.2s ease;
    }

    .dialog-input:focus {
        border-color: #007aff;
    }

    .search-wrapper {
        position: relative;
    }

    .search-dropdown {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        margin: 0;
        padding: 0;
        list-style: none;
        background: #fff;
        border: 1px solid #ddd;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        max-height: 200px;
        overflow-y: auto;
        z-index: 10;
    }

    .search-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.6rem 0.75rem;
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .search-item:hover {
        background: #f0f0f5;
    }

    .search-item-name {
        font-size: 0.9rem;
        font-weight: 500;
        color: #111;
    }

    .search-item-artist {
        font-size: 0.8rem;
        color: #888;
    }

    .selected-music {
        margin-top: 0.5rem;
        padding: 0.4rem 0.75rem;
        background: #e8f4ff;
        border-radius: 6px;
        font-size: 0.85rem;
        color: #007aff;
        font-weight: 500;
    }

    .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 1.25rem;
    }

    .dialog-btn {
        padding: 0.5rem 1.25rem;
        border-radius: 8px;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        border: none;
        transition: background 0.2s ease, opacity 0.2s ease;
    }

    .dialog-btn.cancel {
        background: #e8e8ed;
        color: #333;
    }

    .dialog-btn.cancel:hover {
        background: #d1d1d6;
    }

    .dialog-btn.confirm {
        background: #007aff;
        color: #fff;
    }

    .dialog-btn.confirm:hover:not(:disabled) {
        background: #0060d0;
    }

    .dialog-btn.confirm:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
</style>