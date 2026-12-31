<!--搜索框-->
<script>
    import {onDestroy, onMount} from 'svelte';
    import {goto} from '@mateothegreat/svelte5-router';
    import {setError, setKeyword, setLoading, setResults} from '$lib/Search/searchStore.js';
    import request from "$utils/request.js";
    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';

    let { placeholder = "搜索", value = "" } = $props();

    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['SearchBar']);
    });

    let inputElement;
    let debounceTimer;

    onMount(() => {
        // 将 input 元素引用暴露到 window 上，供 KeyboardShortcutHandler 使用
        window.__searchInput = inputElement;

        return () => {
            window.__searchInput = null;
        };
    });

    // 监听搜索框值变化，进行搜索
    function handleInput(e) {
        value = e.target.value;
        setKeyword(value);

        // 清除之前的定时器
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }

        // 如果关键词为空，清空结果并返回
        if (!value.trim()) {
            setResults([]);
            return;
        }

        // 跳转到搜索页面
        goto('/search');

        // 防抖处理，300ms 后发起搜索
        debounceTimer = setTimeout(async () => {
            setLoading(true);
            try {
                const results = await searchMusic(value.trim());
                console.log(results);
                setResults(results);
            } catch (err) {
                setError(err.message || '搜索失败');
            }
        }, 300);
    }
    async function searchMusic(keyword){
        try {
            return await request.get('music/search', {
                params: {keyword}
            });
        } catch (error) {
            console.error('搜索音乐失败:', error);
            throw error;
        }
    }
    // 组件销毁时清除定时器
    onDestroy(() => {
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }
    });
</script>

<div class="search-bar-container" style={bgStyle}>
<div class="search-wrapper"
     tabindex="0"
     role="button"
     onclick={() => inputElement.focus()}
     onkeydown={(e) => e.key === 'Enter' && inputElement.focus()}
>
    <svg xmlns="http://www.w3.org/2000/svg" class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
    <input
            bind:this={inputElement}
            class="search-input"
            type="text"
            bind:value
            {placeholder}
            oninput={handleInput}
    />
</div>
</div>

<style>
    .search-bar-container {
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        backdrop-filter: blur(10px);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
        user-select: none;
    }

    .search-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 40%;
        padding: 12px 20px;
        border-radius: 9999px;
        background-color: #f3f4f6;
    }

    .search-input {
        flex: 1;
        font-size: 16px;
        background: transparent;
        color: #1f2937;
        border: none;
        outline: none;
    }

    .search-wrapper:focus-within {
        box-shadow: 0 0 0 3px #3b82f6;
        transition: box-shadow 0.2s ease-in-out;
    }

    .search-icon {
        color: #6b7280;
        width: 20px;
        height: 20px;
    }
</style>
