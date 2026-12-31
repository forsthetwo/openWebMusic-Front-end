<script>
    import {goto} from "@mateothegreat/svelte5-router";
    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';

    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['SideBar']);
    });

    let map = [
        ["音乐库", "/musicLibrary/album"],
        ["发现", "/discovery"],
        ["设置", "/settings"],
        ["历史记录", "/history"],
        ["个人中心", "/personalcenter"]
    ];
</script>

<nav class= "nav" style={bgStyle}>
    <div class="apple-sidebar">
        {#each map as [key, value]}
            <button class="apple-sidebar-item" onclick={() => goto(value)}>{key}</button>
        {/each}
    </div>
</nav>
<style>
    .nav{
        background-color: white;
    }
    .apple-sidebar {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
        max-width: 280px;
        min-width: 180px;
        padding: 12px;
        box-sizing: border-box;
    }

    .apple-sidebar-item {
        width: 100%;
        height: 56px;
        padding: 0 24px;
        font-size: 16px;
        font-weight: 500;
        color: #222;
        border-radius: 12px;
        margin: 8px 0;
        cursor: pointer;
        transition: background 0.2s;
        user-select: none;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: flex-start;
    }

    .apple-sidebar-item:hover {
        background: #e5e5ea;
    }
</style>