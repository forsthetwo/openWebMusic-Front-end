<!--播放列表-->
<script>
    let { items = [], viewStyle = 'grid', onSelect, detailOpacity = 0.7 } = $props();

    // 默认封面图（音符符号 ♬ 占位）
    const defaultCover = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 300 180">' +
        '  <rect fill="#e8e8e8" width="300" height="180"/>' +
        '  <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" font-size="80" fill="#bbb">♬</text>' +
        '</svg>'
    );

    function handleSelect(item) {
        onSelect?.(item);
    }

    function getCover(item) {
        return item.cover || defaultCover;
    }
</script>

{#if viewStyle === 'grid'}
    <div class="card-grid" style="opacity: {detailOpacity};">
        {#each items as album}
            <button type="button" class="card-button" onclick={() => handleSelect(album)}>
                <div class="card">
                    <img src={getCover(album)} alt={album.title} class="cover" />
                    <div class="info">
                        <div class="title" title={album.title}>{album.title}</div>
                        <div class="artist" title={album.artist}>{album.artist}</div>
                    </div>
                </div>
            </button>
        {/each}
    </div>
{:else}
    <div class="list-view" style="opacity: {detailOpacity};">
        {#each items as album}
            <a role="button" href="###" class="album-list-item" onclick={() => handleSelect(album)}>
                <div class="title">{album.title}</div>
                <div class="artist">{album.artist}</div>
            </a>
        {/each}
    </div>
{/if}

<style>
    .card-grid {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 2rem;
        justify-content: flex-start;
    }

    .list-view {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-top: 15px;
    }

    .album-list-item {
        background: #fff;
        padding: 1rem 1.25rem;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        cursor: pointer;
        transition: background 0.2s ease;
    }

    .album-list-item:hover {
        background: #f2f2f7;
    }

    .album-list-item .title {
        font-weight: 600;
        font-size: 1.1rem;
        color: #111;
    }

    .album-list-item .artist {
        font-size: 0.95rem;
        color: #666;
        margin-top: 0.25rem;
    }

    .card-button {
        width: 300px;
        background: none;
        border: none;
        padding: 0;
        margin: 10px 19px;
        text-align: inherit;
        font: inherit;
        color: inherit;
        cursor: pointer;
    }

    .card-button:focus {
        outline: 2px solid #007aff;
        border-radius: 8px;
    }

    .card {
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        transition: box-shadow 0.3s ease;
        cursor: pointer;
    }

    .card:hover {
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .cover {
        width: 100%;
        height: 180px;
        object-fit: cover;
        display: block;
    }

    .info {
        padding: 12px;
    }

    .title {
        font-size: 16px;
        font-weight: bold;
        color: #000;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .artist {
        font-size: 14px;
        color: #666;
        margin-top: 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>