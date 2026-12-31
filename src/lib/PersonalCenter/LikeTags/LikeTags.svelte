<script>
    import { onMount } from 'svelte';
    import { getAllTags } from '$lib/pageApi/musicLibrary.js';
    import { likedTags, loadLikedTags, toggleLikedTag } from './likedTagsStore.js';

    let allTags = $state([]);
    let loading = $state(true);
    let error = $state(null);

    let likedCount = $derived($likedTags.length);

    // 兼容后端返回 ResultResponse 包装的数据
    function extractList(res) {
        if (Array.isArray(res)) return res;
        if (res && Array.isArray(res.result)) return res.result;
        if (res && Array.isArray(res.data)) return res.data;
        return [];
    }

    // 去除空白并去重（保持顺序）
    function normalizeTags(list) {
        const seen = new Set();
        const result = [];
        for (const item of list) {
            const tag = typeof item === 'string' ? item.trim() : '';
            if (tag && !seen.has(tag)) {
                seen.add(tag);
                result.push(tag);
            }
        }
        return result;
    }

    async function loadTags() {
        loading = true;
        error = null;
        try {
            const res = await getAllTags();
            allTags = normalizeTags(extractList(res));
        } catch (e) {
            allTags = [];
            error = e?.message || '获取标签失败';
        } finally {
            loading = false;
        }
    }

    function handleToggle(tag) {
        toggleLikedTag(tag);
    }

    onMount(() => {
        loadTags();
        loadLikedTags();
    });
</script>

<div class="my-content">
    <div class="panel">
        <div class="panel-header">
            <div>
                <h2 class="panel-title">喜欢的标签</h2>
                <p class="panel-hint">点击标签点亮，发现页会根据你喜欢的标签推荐音乐</p>
            </div>
            <span class="liked-count" class:has-liked={likedCount > 0}>
                已选 {likedCount} 个
            </span>
        </div>

        {#if loading}
            <div class="panel-status">加载中...</div>
        {:else if error}
            <div class="panel-status error">
                <span>{error}</span>
                <button type="button" class="retry-btn" onclick={loadTags}>重试</button>
            </div>
        {:else if allTags.length === 0}
            <div class="panel-status">暂无可选标签，请先在“歌曲标签”中为歌曲添加标签</div>
        {:else}
            <div class="tag-cloud">
                {#each allTags as tag (tag)}
                    {@const liked = $likedTags.includes(tag)}
                    <button
                        type="button"
                        class="tag-pill"
                        class:liked
                        aria-pressed={liked}
                        title={liked ? '点击取消喜欢' : '点击点亮为喜欢的标签'}
                        onclick={() => handleToggle(tag)}
                    >
                        <span class="tag-text">{tag}</span>
                    </button>
                {/each}
            </div>
        {/if}
    </div>
</div>

<style>
    .my-content {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        min-height: 0;
        overflow-y: auto;
        font-family: -apple-system, BlinkMacSystemFont, "San Francisco", "Helvetica Neue", sans-serif;
        box-sizing: border-box;
    }

    .panel {
        flex: 1;
        min-height: 0;
        background-color: rgba(255, 255, 255, 0.7);
        border-radius: 12px;
        padding: 1rem 1.25rem 1.5rem;
        box-sizing: border-box;
    }

    .panel-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1rem;
    }

    .panel-title {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 600;
        color: #111;
    }

    .panel-hint {
        margin: 0.35rem 0 0;
        font-size: 13px;
        color: #6b7280;
    }

    .liked-count {
        flex-shrink: 0;
        padding: 4px 10px;
        border-radius: 9999px;
        background-color: #f3f4f6;
        color: #6b7280;
        font-size: 13px;
        font-weight: 500;
        white-space: nowrap;
    }

    .liked-count.has-liked {
        background-color: rgba(59, 130, 246, 0.12);
        color: #2563eb;
    }

    .panel-status {
        padding: 2rem 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
        text-align: center;
        color: #9ca3af;
        font-size: 14px;
    }

    .panel-status.error {
        color: #ef4444;
    }

    .retry-btn {
        padding: 6px 16px;
        border: none;
        border-radius: 8px;
        background-color: #3b82f6;
        color: #fff;
        font-size: 13px;
        cursor: pointer;
        transition: background-color 0.15s ease;
    }

    .retry-btn:hover {
        background-color: #2563eb;
    }

    .tag-cloud {
        display: flex;
        flex-wrap: wrap;
        gap: 0.6rem;
    }

    .tag-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px 16px;
        border-radius: 9999px;
        border: 1px solid #e5e7eb;
        background-color: #f8fafc;
        color: #4b5563;
        font-size: 14px;
        font-weight: 500;
        line-height: 1.2;
        cursor: pointer;
        user-select: none;
        transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease, transform 0.12s ease;
    }

    .tag-pill:hover {
        border-color: #bfdbfe;
        background-color: #eff6ff;
        color: #2563eb;
    }

    .tag-pill:active {
        transform: scale(0.96);
    }

    .tag-pill.liked {
        background-color: #3b82f6;
        border-color: #3b82f6;
        color: #fff;
        box-shadow: 0 2px 10px rgba(59, 130, 246, 0.28);
    }

    .tag-pill.liked:hover {
        background-color: #2563eb;
        border-color: #2563eb;
        color: #fff;
    }

    .tag-pill:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
    }

    .tag-text {
        white-space: nowrap;
    }
</style>
