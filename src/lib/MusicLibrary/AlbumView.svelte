<!-- 专辑视图组件 -->
<script>
    import {onMount} from "svelte";
    import {getAllMusicInfo} from "$lib/pageApi/musicLibrary.js";
    import {viewStyleStore} from "./viewStyleStore.js";
    import {opacitySettings} from '$lib/Settings/settingsStore.js';
    import MusicList from './MusicList.svelte';
    import MusicDetail from './MusicDetail.svelte';

    let viewStyle = $state('grid');
    viewStyleStore.subscribe(val => viewStyle = val);
    let viewState = $state('list');
    let selectedItem = $state(null);
    let albums = $state([]);
    let albumTracks = $state([]);
    let loading = $state(true);

    // 读取 AlbumView 的透明度设置
    let detailOpacity = $state(0.7);
    opacitySettings.subscribe(settings => {
        detailOpacity = settings['AlbumView'] ?? 0.7;
    });

    onMount(async () => {
        try {
            const res = await getAllMusicInfo();
            // 按 album 分组，过滤 album 为空的条目
            const groupMap = new Map();
            for (const item of res) {
                const albumName = item.album?.trim();
                if (!albumName) continue; // album 为空则不纳入分组
                if (!groupMap.has(albumName)) {
                    groupMap.set(albumName, { tracks: [] });
                }
                groupMap.get(albumName).tracks.push(item);
            }
            // 转换为 MusicList 需要的格式
            albums = Array.from(groupMap.entries()).map(([albumName, data]) => {
                // 使用专辑中所有歌曲的 artist 去重合并
                const artistSet = new Set(data.tracks.map(t => t.artist).filter(Boolean));
                const artist = artistSet.size > 0 ? Array.from(artistSet).join(' / ') : '未知艺术家';
                return {
                    title: albumName,
                    artist,
                    cover: '',
                    tracks: data.tracks.map(t => ({
                        id: t.musicId,
                        name: t.songName,
                        artist: t.artist,
                        resourceLink: t.resourceLink
                    }))
                };
            });
        } catch (e) {
            console.error('获取专辑数据失败:', e);
        } finally {
            loading = false;
        }
    });

    function handleSelect(item) {
        selectedItem = {
            title: item.title
        };
        albumTracks = item.tracks;
        viewState = 'detail';
    }

    function handleBack() {
        selectedItem = null;
        albumTracks = [];
        viewState = 'list';
    }
</script>

{#if loading}
    <div class="loading">加载中...</div>
{:else if albums.length === 0}
    <div class="empty">暂无专辑数据</div>
    {:else if viewState === 'list'}
    <MusicList
        items={albums}
        {viewStyle}
        onSelect={handleSelect}
        {detailOpacity}
    />
    {:else if viewState === 'detail'}
    <MusicDetail
        selectedItem={selectedItem}
        tracks={albumTracks}
        onBack={handleBack}
    />
{/if}

<style>
    .loading, .empty {
        margin-top: 3rem;
        text-align: center;
        color: #999;
        font-size: 1.1rem;
    }
</style>