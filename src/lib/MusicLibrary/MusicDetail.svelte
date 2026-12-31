<!--播放卡片-->
<script>
    import SongItem from "$lib/SongItem/SongItem.svelte";
    import {playerAPI} from "$lib/LyricsAndPlaylists/lyricsAndPlaylists.js";

    let { selectedItem, tracks = [], onBack} = $props();
    let addedAll = $state(false);

    function goBack() {
        onBack?.();
    }

    function addAllToPlaylist() {
        for (const track of tracks) {
            playerAPI.addSong({
                id: track.id,
                title: track.name,
                artist: track.artist,
                audioUrl: track.resourceLink.startsWith("http")?track.resourceLink : window.location.protocol+"//"+window.location.host+"/api"+track.resourceLink// 确保歌曲对象包含音频URL
            });
        }
        addedAll = true;
    }
</script>

<div class="detail-view">
    <a role="button" href="###" class="detail-header" onclick={goBack}>
        <svg class="back-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6" />
        </svg>
        <h2 class="track-title">{selectedItem.title} - 曲目列表</h2>
        <button class="add-all-btn" onclick={addAllToPlaylist} disabled={addedAll} aria-label="全部添加到播放列表">
            {#if addedAll}
                <svg class="add-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
            {:else}
                <svg class="add-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
            {/if}
        </button>
    </a>
    {#each tracks as track}
        <SongItem id={track.id} resourceLink={track.resourceLink} title={track.name} artist={track.artist} />
    {/each}
</div>

<style>
    .detail-view { margin-top: 1rem; }

    .detail-header {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 1.5rem;
        cursor: pointer;
        user-select: none;
        padding: 0.5rem;
        border-radius: 8px;
        transition: background 0.2s ease;
    }

    .detail-header:hover {
        background: rgba(0, 0, 0, 0.04);
    }

    .back-icon {
        width: 24px;
        height: 24px;
        stroke: #007aff;
    }

    .track-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #111;
    }

    .add-all-btn {
        margin-left: auto;
        padding: 6px;
        border: none;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.7);
        color: #555;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease;
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
    }

    .add-all-btn:hover:not(:disabled) {
        background: #e8e8ed;
        color: #111;
    }

    .add-all-btn:disabled {
        background: rgba(52, 199, 89, 0.2);
        color: #2c8f4a;
        cursor: default;
    }

    .add-icon {
        display: block;
    }

    .track-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .track-list > :global(.song-item) {
        margin: 2px 0;
    }
</style>