<script>
    import { onDestroy, onMount } from 'svelte';
    import { searchMusic } from "$lib/pageApi/search.js";
    import { getMusicWithoutTags, replaceTag } from "$lib/pageApi/musicLibrary.js";
    import { backgroundSettings, getBackgroundStyle } from '$lib/Settings/settingsStore.js';
    import { showMessage } from '$lib/messagePrompt/messageStore.js';

    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['SongTags']);
    });

    // 未添加标签的歌曲列表
    let untaggedSongs = $state([]);
    let untaggedLoading = $state(false);
    let untaggedError = $state(null);

    // 搜索相关
    let searchKeyword = $state('');
    let searchResults = $state([]);
    let searchLoading = $state(false);
    let searchTimer = null;

    // 标签编辑
    let editingSong = $state(null);
    let tagList = $state([]);
    let tagInput = $state('');
    let tagSaving = $state(false);

    onMount(() => {
        loadUntagged();
    });

    onDestroy(() => {
        if (searchTimer) {
            clearTimeout(searchTimer);
        }
    });

    // ---------- 工具函数 ----------
    // 兼容后端返回 ResultResponse 包装的数据
    function extractList(res) {
        if (Array.isArray(res)) return res;
        if (res && Array.isArray(res.result)) return res.result;
        if (res && Array.isArray(res.data)) return res.data;
        return [];
    }

    function songTitle(song) {
        return song?.songName || song?.title || '';
    }

    function songArtist(song) {
        return song?.artist || '';
    }

    function songId(song) {
        return song?.musicId ?? song?.id;
    }

    // 解析逗号分隔的标签字符串，去除空白并去重（保持顺序）
    function parseTags(input) {
        const seen = new Set();
        const tags = [];
        for (const part of String(input || '').split(',')) {
            const t = part.trim();
            if (t && !seen.has(t)) {
                seen.add(t);
                tags.push(t);
            }
        }
        return tags;
    }

    function songTags(song) {
        return parseTags(song?.tags);
    }

    // ---------- 数据加载 ----------
    async function loadUntagged() {
        untaggedLoading = true;
        untaggedError = null;
        try {
            const res = await getMusicWithoutTags();
            untaggedSongs = extractList(res);
        } catch (e) {
            untaggedError = e?.message || '获取未添加标签的歌曲列表失败';
            console.error('获取未添加标签的歌曲列表失败:', e);
        } finally {
            untaggedLoading = false;
        }
    }

    async function doSearch(keyword) {
        searchLoading = true;
        try {
            const res = await searchMusic(keyword);
            searchResults = extractList(res);
        } catch (e) {
            searchResults = [];
            showMessage('搜索失败：' + (e?.message || '未知错误'), 'error');
        } finally {
            searchLoading = false;
        }
    }

    function handleSearchInput() {
        if (searchTimer) {
            clearTimeout(searchTimer);
        }
        const kw = searchKeyword.trim();
        if (!kw) {
            searchResults = [];
            return;
        }
        searchTimer = setTimeout(() => {
            doSearch(kw);
        }, 300);
    }

    // ---------- 标签编辑 ----------
    function openTagDialog(song) {
        editingSong = song;
        // 编辑时会用本地标签列表暂存，保存时整体替换
        tagList = songTags(song);
        tagInput = '';
    }

    function closeTagDialog() {
        editingSong = null;
        tagList = [];
        tagInput = '';
    }

    // 删除某个标签（已有标签后面的 x）
    function removeTag(index) {
        tagList = tagList.filter((_, i) => i !== index);
    }

    // 将输入框中的标签加入列表
    function addTagToList() {
        const tag = tagInput.trim();
        if (!tag) return;
        if (tagList.includes(tag)) {
            showMessage('该标签已存在', 'info');
            tagInput = '';
            return;
        }
        tagList = [...tagList, tag];
        tagInput = '';
    }

    // 保存：将标签列表整体替换到歌曲（逗号分隔）
    async function submitReplaceTags() {
        if (!editingSong) return;
        if (tagList.length === 0) {
            showMessage('至少需要一个标签', 'info');
            return;
        }
        const tag = tagList.join(', ');
        const targetId = songId(editingSong);
        tagSaving = true;
        try {
            await replaceTag(targetId, tag);
            showMessage('标签已更新', 'info');
            // 同步更新搜索结果中的歌曲数据，避免显示旧标签
            searchResults = searchResults.map(s => (s && (s.musicId ?? s.id) === targetId) ? { ...s, tags: tag } : s);
            closeTagDialog();
            // 重新加载未添加标签的歌曲列表
            await loadUntagged();
            // 如果有搜索关键词，重新搜索，让搜索结果包含最新的标签信息
            const kw = searchKeyword.trim();
            if (kw) {
                await doSearch(kw);
            }
        } catch (e) {
            showMessage('更新标签失败：' + (e?.message || '未知错误'), 'error');
        } finally {
            tagSaving = false;
        }
    }
</script>

<div class="songtags-container" style={bgStyle}>
    <!-- 搜索框 -->
    <div class="search-bar">
        <input
            type="text"
            class="search-input"
            placeholder="搜索歌曲..."
            bind:value={searchKeyword}
            oninput={handleSearchInput}
            onkeydown={(e) => {
                if (e.key === 'Enter') {
                    const kw = searchKeyword.trim();
                    if (kw) doSearch(kw);
                }
            }}
        />
    </div>

    <div class="content">
        <!-- 左侧：未添加标签的歌曲 -->
        <div class="left-panel">
            <h2 class="panel-title">未添加标签的歌曲</h2>
            {#if untaggedLoading}
                <div class="panel-status">加载中...</div>
            {:else if untaggedError}
                <div class="panel-status error">{untaggedError}</div>
            {:else if untaggedSongs.length === 0}
                <div class="panel-status">暂无未添加标签的歌曲</div>
            {:else}
                <ul class="song-list">
                    {#each untaggedSongs as song}
                        <li>
                            <button type="button" class="song-row" onclick={() => openTagDialog(song)}>
                                <span class="song-row-title">{songTitle(song)}</span>
                                <span class="song-row-artist">{songArtist(song)}</span>
                            </button>
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>

        <!-- 右侧：搜索结果 -->
        <div class="right-panel">
            <h2 class="panel-title">搜索结果</h2>
            {#if searchKeyword.trim()}
                {#if searchLoading}
                    <div class="panel-status">搜索中...</div>
                {:else if searchResults.length === 0}
                    <div class="panel-status">未找到与 "{searchKeyword.trim()}" 相关的歌曲</div>
                {:else}
                    <ul class="song-list">
                        {#each searchResults as song}
                            <li>
                                <button type="button" class="song-row" onclick={() => openTagDialog(song)}>
                                    <span class="song-row-title">{songTitle(song)}</span>
                                    <span class="song-row-artist">{songArtist(song)}</span>
                                </button>
                            </li>
                        {/each}
                    </ul>
                {/if}
            {:else}
                <div class="panel-status">输入关键词可搜索歌曲</div>
            {/if}
        </div>
    </div>

    <!-- 标签编辑对话框 -->
    {#if editingSong}
        <div
            class="dialog-overlay"
            role="presentation"
            onclick={(e) => {
                if (e.target === e.currentTarget) closeTagDialog();
            }}
            onkeydown={(e) => {
                if (e.key === 'Escape') closeTagDialog();
            }}
        ></div>
        <div class="dialog" role="dialog" aria-modal="true">
            <h3 class="dialog-title">编辑标签 - {songTitle(editingSong)}</h3>
            <div class="dialog-song">
                <div class="dialog-song-title">{songTitle(editingSong)}</div>
                {#if songArtist(editingSong)}
                    <div class="dialog-song-artist">{songArtist(editingSong)}</div>
                {/if}
            </div>
            <div class="dialog-field">
                <span class="dialog-field-label">当前标签：</span>
                {#if tagList.length > 0}
                    <ul class="tag-list">
                        {#each tagList as tag, index}
                            <li>
                                <span class="tag-item">{tag}</span>
                                <button
                                    type="button"
                                    class="tag-remove"
                                    onclick={() => removeTag(index)}
                                    title="删除标签"
                                >×</button>
                            </li>
                        {/each}
                    </ul>
                {:else}
                    暂无
                {/if}
            </div>
            <div class="dialog-field">
                <span class="dialog-field-label">添加标签：</span>
                <div class="tag-input-row">
                    <input
                        type="text"
                        bind:value={tagInput}
                        placeholder="输入要添加的标签"
                        onkeydown={(e) => {
                            if (e.key === 'Enter') {
                                addTagToList();
                            }
                        }}
                    />
                    <button
                        type="button"
                        class="dialog-btn add"
                        onclick={addTagToList}
                        disabled={tagSaving}
                        title="添加标签"
                    >＋</button>
                </div>
            </div>
            <div class="dialog-actions">
                <button type="button" class="dialog-btn cancel" onclick={closeTagDialog}>关闭</button>
                <button type="button" class="dialog-btn save" onclick={submitReplaceTags} disabled={tagSaving || tagList.length === 0}>保存</button>
            </div>
        </div>
    {/if}
</div>

<style>
    .songtags-container {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 1rem;
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "San Francisco", "Helvetica Neue", sans-serif;
    }

    .search-bar {
        width: 100%;
        display: flex;
        justify-content: center;
    }

    .search-input {
        width: 40%;
        padding: 10px 16px;
        border-radius: 9999px;
        border: 1px solid #d1d5db;
        font-size: 14px;
        outline: none;
        box-sizing: border-box;
    }

    .search-input:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
    }

    .content {
        flex: 1;
        min-height: 0;
        display: flex;
        gap: 1rem;
        margin-top: 1rem;
    }

    .left-panel,
    .right-panel {
        flex: 1;
        min-width: 0;
        background-color: rgba(255, 255, 255, 0.7);
        border-radius: 12px;
        padding: 1rem;
        overflow-y: auto;
    }

    .panel-title {
        margin: 0 0 0.75rem;
        font-size: 1rem;
        font-weight: 600;
        color: #111;
    }

    .panel-status {
        padding: 1rem 0;
        text-align: center;
        color: #9ca3af;
        font-size: 14px;
    }

    .panel-status.error {
        color: #ef4444;
    }

    .song-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .song-row {
        display: flex;
        flex-direction: column;
        width: 100%;
        text-align: left;
        background: none;
        border: none;
        padding: 10px 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .song-row:hover {
        background-color: #f2f2f7;
    }

    .song-row-title {
        font-size: 15px;
        font-weight: 500;
        color: #111;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .song-row-artist {
        font-size: 13px;
        color: #666;
        margin-top: 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* 对话框 */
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
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .dialog-title {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 600;
        color: #111;
    }

    .dialog-song-title {
        font-size: 15px;
        font-weight: 600;
        color: #111;
    }

    .dialog-song-artist {
        font-size: 13px;
        color: #666;
        margin-top: 2px;
    }

    .dialog-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 14px;
        color: #333;
    }

    .dialog-field-label {
        font-weight: 500;
    }

    .dialog-field input {
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid #d1d5db;
        font-size: 14px;
        outline: none;
    }

    .dialog-field input:focus {
        border-color: #3b82f6;
    }

    .tag-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .tag-list li {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 6px;
        border-radius: 9999px;
        background-color: #f3f4f6;
    }

    .tag-item {
        font-size: 13px;
        color: #333;
    }

    .tag-remove {
        background: none;
        border: none;
        color: #9ca3af;
        font-size: 14px;
        line-height: 1;
        cursor: pointer;
        padding: 0 4px;
        transition: color 0.15s ease;
    }

    .tag-remove:hover {
        color: #ef4444;
    }

    .tag-input-row {
        display: flex;
        gap: 0.5rem;
        align-items: center;
    }

    .tag-input-row input {
        flex: 1;
        min-width: 0;
        height: 36px;
        box-sizing: border-box;
    }

    .dialog-btn.add {
        width: 40px;
        height: 36px;
        flex-shrink: 0;
        border-radius: 8px;
        background: #3b82f6;
        color: #fff;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .dialog-btn.add:hover:not(:disabled) {
        background: #2563eb;
    }

    .dialog-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 0.5rem;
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

    .dialog-btn.save {
        background: #3b82f6;
        color: #fff;
    }

    .dialog-btn.save:hover:not(:disabled) {
        background: #2563eb;
    }

    .dialog-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
</style>
