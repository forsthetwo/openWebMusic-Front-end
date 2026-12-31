<script>
    import { onMount } from 'svelte';
    import SongItem from '$lib/SongItem/SongItem.svelte';
    import { searchStore } from '$lib/Search/searchStore.js';
    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';

    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['SearchResults']);
    });

    let keyword = $state('');
    let results = $state([]);
    let loading = $state(false);
    let error = $state(null);

    // 订阅 store
    onMount(() => {
        const unsubscribe = searchStore.subscribe(state => {
            keyword = state.keyword;
            results = state.results;
            loading = state.loading;
            error = state.error;
        });

        return () => {
            unsubscribe();
        };
    });
</script>

<div class="search-results" style={bgStyle}>
    <div class="results-header">
        <h2>搜索结果</h2>
        {#if keyword}
            <span class="keyword-hint">关键词：<strong>"{keyword}"</strong></span>
        {/if}
    </div>

    {#if loading}
        <div class="loading">
            <div class="spinner"></div>
            <span>搜索中...</span>
        </div>
    {:else if error}
        <div class="error">
            <span>搜索出错：{error}</span>
        </div>
    {:else if results.length === 0}
        <div class="empty">
            {#if keyword}
                <span>未找到与 "<strong>{keyword}</strong>" 相关的音乐</span>
            {:else}
                <span>请输入关键词进行搜索</span>
            {/if}
        </div>
    {:else}
        <div class="results-list">
            {#each results as item}
                <SongItem
                    id={item.musicId || item.id}
                    resourceLink={item.resourceLink}
                    title={item.songName || item.title}
                    artist={item.artist}
                />
            {/each}
        </div>
    {/if}
</div>

<style>
    .search-results {
        width: 100%;
        padding: 20px;
        background-color: #f9f9f9;
    }

    .results-header {
        display: flex;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 20px;
        padding-bottom: 12px;
        border-bottom: 1px solid #e5e7eb;
    }

    .results-header h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        color: #111;
    }

    .keyword-hint {
        font-size: 14px;
        color: #6b7280;
    }

    .keyword-hint strong {
        color: #3b82f6;
    }

    .loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 0;
        gap: 16px;
        color: #6b7280;
        font-size: 14px;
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

    .error {
        display: flex;
        justify-content: center;
        padding: 40px 0;
        color: #ef4444;
        font-size: 14px;
    }

    .empty {
        display: flex;
        justify-content: center;
        padding: 60px 0;
        color: #9ca3af;
        font-size: 15px;
    }

    .empty strong {
        color: #6b7280;
    }

    .results-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }
</style>