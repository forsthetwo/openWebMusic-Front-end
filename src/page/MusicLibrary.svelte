<!--音乐库页-->
<script>
    // 导入所需的组件
    import {onMount} from "svelte";
    import {Router, goto} from "@mateothegreat/svelte5-router";
    import {get, set} from 'idb-keyval';
    import {viewStyleStore} from "$lib/MusicLibrary/viewStyleStore.js";
    import AlbumView from '$lib/MusicLibrary/AlbumView.svelte';       // 专辑视图组件
    import PlaylistView from '$lib/MusicLibrary/PlaylistView.svelte'; // 歌单视图组件
    import AllMusicView from '$lib/MusicLibrary/AllMusicView.svelte'; // 所有音乐视图组件

    // 定义标签页选项
    let tabs = ['专辑', '歌单', '所有'];
    // 当前选中的标签名
    let activeTabName = $state('专辑');
    // 视图样式：'grid'网格视图 或 'list'列表视图
    let viewStyle = $state('grid');

    // 组件挂载时从 IndexedDB 恢复上次选择的视图样式
    onMount(async () => {
        const savedViewStyle = await get('musicLibrary_viewStyle');
        if (savedViewStyle === 'grid' || savedViewStyle === 'list') {
            viewStyle = savedViewStyle;
        }
    });

    // viewStyle 变化时，同步到共享 store 并持久化到 IndexedDB
    $effect(() => {
        const current = viewStyle;
        viewStyleStore.set(current);
        set('musicLibrary_viewStyle', current);
    });

    // 标签与路由路径映射
    const tabRouteMap = {
        '专辑': '/musicLibrary/album',
        '歌单': '/musicLibrary/playlist',
        '所有': '/musicLibrary/all'
    };

    // 子路由配置
    const routes = [
        { path: '/album', component: AlbumView },
        { path: '/playlist', component: PlaylistView },
        { path: '/all', component: AllMusicView },
    ];

    // 如果当前路径没有匹配的子路由（即刚好是 /musicLibrary），默认重定向到 /album
    $effect(() => {
        const currentPath = window.location.pathname;
        if (currentPath === '/musicLibrary' || currentPath === '/musicLibrary/') {
            goto('/musicLibrary/album');
        }
    });

    // 点击标签时通过 goto 切换路由
    function handleTabSelect(tabName) {
        activeTabName = tabName;
        const path = tabRouteMap[tabName];
        if (path) goto(path);
    }

    // 切换视图样式
    function handleToggleView() {
        viewStyle = viewStyle === 'grid' ? 'list' : 'grid';
    }

    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';
    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['MusicLibrary']);
    });

</script>

<!-- 主容器 -->
<div class="library-container" style={bgStyle}>
    <!-- 标签页组件 -->
    <div class="tabs-wrapper">
        <div class='tab-bar'>
            {#each tabs as tab}
                <button
                    class:active-tab={tab === activeTabName}
                    onclick={() => handleTabSelect(tab)}
                >
                    {tab}
                </button>
            {/each}
            <button class="view-toggle" onclick={handleToggleView} title="切换视图">
                {#if viewStyle === 'grid'}
                    <svg xmlns="http://www.w3.org/2000/svg" class="icon" viewBox="0 0 24 24" fill-opacity="0"
                         stroke="currentColor" stroke-width="2">
                        <line x1="4" y1="6" x2="20" y2="6"/>
                        <line x1="4" y1="12" x2="20" y2="12"/>
                        <line x1="4" y1="18" x2="20" y2="18"/>
                    </svg>
                {:else}
                    <svg xmlns="http://www.w3.org/2000/svg" class="icon" viewBox="0 0 24 24" fill-opacity="0"
                         stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="7" height="7"/>
                        <rect x="14" y="3" width="7" height="7"/>
                        <rect x="3" y="14" width="7" height="7"/>
                        <rect x="14" y="14" width="7" height="7"/>
                    </svg>
                {/if}
            </button>
        </div>
    </div>

    <div class="content-area">
        <Router basePath="/musicLibrary" {routes} />
    </div>
</div>

<style>
    /* 主容器样式 */
    .library-container {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        padding: 2rem 1.5rem 0 1.5rem;
        font-family: -apple-system, BlinkMacSystemFont, "San Francisco", "Helvetica Neue", sans-serif;
        box-sizing: border-box;
        background-color: #f5f5f5;
    }

    .library-container::-webkit-scrollbar {
        display: none; /* Chrome/Safari/WebKit */
    }

    /* 标签页包装器 - 固定高度 */
    .tabs-wrapper {
        flex-shrink: 0;
        height: 60px;
    }

    .tab-bar {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        font-size: 1.125rem;
        font-weight: 600;
        border-bottom: 1px solid #ddd;
        padding-bottom: 0.5rem;
    }

    .tab-bar button {
        background: none;
        border: none;
        padding: 0.5rem;
        cursor: pointer;
        color: #999;
        border-bottom: 2px solid transparent;
        transition: all 0.2s ease;
    }

    .tab-bar button.active-tab {
        color: #000;
        border-bottom-color: #000;
    }

    .view-toggle {
        margin-left: auto;
        background: none;
        border: none;
        font-size: 1.25rem;
        cursor: pointer;
        color: #888;
        padding: 0.25rem 0.5rem;
        transition: color 0.2s ease;
    }

    .view-toggle:hover {
        color: #000;
    }

    .icon {
        width: 20px;
        height: 20px;
        stroke: #888;
    }

    .view-toggle:hover .icon {
        stroke: #000;
    }

    /* 内容区域 - 自动占据剩余空间 */
    .content-area {
        flex: 1;
        overflow: auto;
    }

    .content-area::-webkit-scrollbar {
        display: none;
    }
</style>