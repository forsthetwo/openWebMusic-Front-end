<!-- 所有音乐视图组件 -->
<script>
    import SongItem from "$lib/SongItem/SongItem.svelte";
    import {getAllMusicInfo} from "$lib/pageApi/musicLibrary.js";

    let allSongs = $state([]);
    getAllMusicInfo().then(res => { allSongs = res});

</script>

{#each allSongs as item}
    <SongItem id={item.musicId} resourceLink={item.resourceLink} title={item.songName} artist={item.artist} />
{/each}