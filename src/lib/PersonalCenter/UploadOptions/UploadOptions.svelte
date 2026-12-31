<script>
    import { MusicUpload  }from "$lib/PersonalCenter/UploadOptions/upFlie.js"
    import UploadLyrics from "$lib/PersonalCenter/UploadOptions/UploadLyrics.svelte"
    let ca,cb;
    let showMusicList = false;

</script>

{#if showMusicList}
    <UploadLyrics onclose={()=>showMusicList = false} />
{/if}

<div class="upload-container">

    <button class="upload-card" onclick={()=>ca.click()}>
            <input bind:this={ca} onchange={MusicUpload}  style="display:none;" type="file"/>
            <span class="icon">🎵</span><br>
            <span class="label">上传单个歌曲</span>
    </button>
    <button  class="upload-card" onclick={()=>cb.click()}>
        <input bind:this={cb} onchange={MusicUpload} style="display:none;" type="file" webkitdirectory/>
        <span class="icon">📁</span><br>
        <span class="label">上传歌曲文件夹</span>
    </button>

    <button class="upload-card" onclick={()=>showMusicList = true}>
        <span class="icon">📝</span><br>
        <span class="label">上传单个歌词</span>
    </button>
</div>

<style>
    .upload-container {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 1rem;
        padding: 1rem;
        background-color: #f9f9f9;
        user-select: none;
    }

    .upload-card {
        max-width: 250px;
        background-color: white;
        border-radius: 12px;
        padding: 2.5rem 1.5rem;
        text-align: center;
        cursor: pointer;
        transition: box-shadow 0.2s ease, transform 0.1s ease;
        box-shadow: 0 0 0 rgba(0, 0, 0, 0);
    }

    .upload-card:hover {
        box-shadow: 0 1px 10px rgba(0, 0, 0, 0.06);
    }

    .icon {
        font-size: 2rem;
        margin-bottom: 0.5rem;
        color: #555;
    }

    .label {
        font-size: 0.95rem;
        color: #333;
    }
</style>