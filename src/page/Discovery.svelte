<!--发现页-->
<script>
    import { onMount } from 'svelte';
    import { goto } from '@mateothegreat/svelte5-router';
    import SongItem from '$lib/SongItem/SongItem.svelte';
    import { searchMusicByTags } from '$lib/pageApi/musicLibrary.js';
    import { loadLikedTags } from '$lib/PersonalCenter/LikeTags/likedTagsStore.js';
    import { backgroundSettings, getBackgroundStyle } from '$lib/Settings/settingsStore.js';

    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['Discovery']);
    });

    let songs = $state([]);
    let usedTags = $state([]);
    let loading = $state(true);
    let error = $state(null);

    // 兼容后端返回 ResultResponse 包装的数据
    function extractList(res) {
        if (Array.isArray(res)) return res;
        if (res && Array.isArray(res.result)) return res.result;
        if (res && Array.isArray(res.data)) return res.data;
        return [];
    }

    async function loadRecommendations() {
        loading = true;
        error = null;
        try {
            const tags = await loadLikedTags();
            usedTags = [...tags];
            if (usedTags.length === 0) {
                songs = [];
                return;
            }
            const res = await searchMusicByTags(usedTags);
            songs = extractList(res).filter(item => item && typeof item === 'object');
        } catch (e) {
            songs = [];
            error = e?.message || '获取推荐音乐失败';
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        loadRecommendations();
    });
</script>

<div class="discovery" style={bgStyle}>
    <div class="discovery-header">
        <div class="header-main">
            <h2 class="title">发现</h2>
            <p class="subtitle">根据你喜欢的标签推荐音乐</p>
        </div>
        {#if usedTags.length > 0}
            <div class="used-tags">
                <span class="used-tags-label">喜欢的标签：</span>
                {#each usedTags as tag (tag)}
                    <span class="used-tag">{tag}</span>
                {/each}
            </div>
        {/if}
    </div>

    {#if loading}
        <div class="state-box">
            <div class="spinner"></div>
            <span>正在为你推荐音乐...</span>
        </div>
    {:else if error}
        <div class="state-box error">
            <span>推荐失败：{error}</span>
            <button type="button" class="action-btn" onclick={loadRecommendations}>重试</button>
        </div>
    {:else if usedTags.length === 0}
        <div class="state-box">
            <div class="empty-icon" aria-hidden="true">♡</div>
            <p class="empty-title">还没有喜欢的标签</p>
            <p class="empty-hint">去个人中心点亮你喜欢的标签，这里就会为你推荐音乐</p>
            <button type="button" class="action-btn" onclick={() => goto('/personalcenter')}>
                去设置喜欢的标签
            </button>
        </div>
    {:else if songs.length === 0}
        <div class="state-box">
            <p class="empty-title">暂未找到符合你喜欢的标签的音乐</p>
            <p class="empty-hint">可以尝试在个人中心添加或更换喜欢的标签</p>
        </div>
    {:else}
        <div class="song-list">
            {#each songs as item (item.musicId ?? item.id)}
                <SongItem
                    id={item.musicId ?? item.id}
                    resourceLink={item.resourceLink}
                    title={item.songName || item.title || ''}
                    artist={item.artist || ''}
                />
            {/each}
        </div>
    {/if}
</div>

<style>
    .discovery {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        padding: 20px 24px;
        box-sizing: border-box;
        background-color: #f9f9f9;
        font-family: -apple-system, BlinkMacSystemFont, "San Francisco", "Helvetica Neue", sans-serif;
    }

    .discovery-header {
        flex-shrink: 0;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding-bottom: 12px;
        margin-bottom: 16px;
        border-bottom: 1px solid #e5e7eb;
    }

    .title {
        margin: 0;
        font-size: 24px;
        font-weight: 700;
        color: #111;
    }

    .subtitle {
        margin: 4px 0 0;
        font-size: 14px;
        color: #6b7280;
    }

    .used-tags {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        max-width: 60%;
        justify-content: flex-end;
    }

    .used-tags-label {
        font-size: 13px;
        color: #6b7280;
    }

    .used-tag {
        padding: 3px 10px;
        border-radius: 9999px;
        background-color: rgba(59, 130, 246, 0.12);
        color: #2563eb;
        font-size: 13px;
        font-weight: 500;
    }

    .song-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
    }

    .state-box {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #9ca3af;
        font-size: 14px;
        text-align: center;
    }

    .state-box.error {
        color: #ef4444;
    }

    .spinner {
        width: 36px;
        height: 36px;
        border: 3px solid #e5e7eb;
        border-top-color: #3b82f6;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }

    .empty-icon {
        font-size: 56px;
        line-height: 1;
        color: #d1d5db;
    }

    .empty-title {
        margin: 0;
        font-size: 17px;
        font-weight: 500;
        color: #6b7280;
    }

    .empty-hint {
        margin: 0;
        font-size: 14px;
        color: #9ca3af;
    }

    .action-btn {
        margin-top: 8px;
        padding: 9px 20px;
        border: none;
        border-radius: 9999px;
        background-color: #3b82f6;
        color: #fff;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.15s ease;
    }

    .action-btn:hover {
        background-color: #2563eb;
    }
</style>
