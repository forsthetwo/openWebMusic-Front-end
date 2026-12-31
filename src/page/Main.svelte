<script>
    import {onMount} from 'svelte';
    import {Router} from "@mateothegreat/svelte5-router";
    import mainRouter from "$page/mainRouter.js";
    import SideBar from "$lib/SideBar.svelte";
    import SearchBar from "$lib/SearchBar.svelte";
    import MusicPlayerBar from "$lib/MusicPlayer/MusicPlayerBar.svelte";
    import Message from "$lib/messagePrompt/Message.svelte";
    import LyricsAndPlaylists from "../lib/LyricsAndPlaylists/LyricsAndPlaylists.svelte";
    import {initKeyboardShortcuts, destroyKeyboardShortcuts} from "$lib/Settings/ShortcutSettings/keyboardShortcutHandler.js";

    onMount(() => {
        initKeyboardShortcuts();
        return () => {
            destroyKeyboardShortcuts();
        };
    });
</script>
<main>
    <Message/>
    <header>
        <SearchBar/>
    </header>
    <div class="app-content">
        <SideBar/>
        <div class="main-content">
            <div class="content">
                <Router routes={mainRouter}/>
                <LyricsAndPlaylists/>
            </div>
            <MusicPlayerBar/>
        </div>
    </div>
</main>
<style>
    main {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .main-content {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        width: 100%;

    }

    .app-content {
        display: flex;
        width: 100%;
        height: 100%;
    }
    .content {
        display: flex;
        width: 100%;
        height: 80vh;
    }

    nav {
        box-sizing: border-box;
        flex: 0 1 12%;
        background: #f5f5f7;
        border-radius: 16px;
        padding: 12px 0;
        width: 2560px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        list-style: none;
        margin: 0;
        height: 100%;

    }

    header {
        width: 100%;
        height: 80px;
    }
</style>