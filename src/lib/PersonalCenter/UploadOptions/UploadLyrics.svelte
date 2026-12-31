<script>
    import request from "$utils/request.js"
    import {showMessage} from "$lib/messagePrompt/messageStore.js";
    
    let { onclose } = $props()
    let musicList = $state([])

    // 获取没有歌词的音乐列表
    async function getMusicWithoutLyrics() {

            const response = await request.get('/music/getMusicWithoutLyrics');
        console.log(response)
            // 响应直接是数组结构
            if (Array.isArray(response)) {
                musicList = response;
                if (musicList.length === 0) {
                    alert('当前没有缺少歌词的音乐');
                    onclose?.()
                }
            } else {
                alert('获取音乐列表失败：数据格式错误');
                onclose?.()
            }
    }

    // 选择音乐并上传歌词
    function selectMusic(musicId) {
        // 创建临时文件输入
        const tempInput = document.createElement('input');
        tempInput.type = 'file';
        tempInput.style.display = 'none';
        tempInput.accept = '.lrc,.txt';
        
        tempInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    const formData = new FormData();
                    formData.append('file', file);
                    formData.append('musicId', musicId);
                    
                    await request.post('/upload/lyric', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });

                    showMessage('歌词上传完成', 'info', 2000);

                } catch (error) {
                    showMessage('歌词上传完成', 'error', 2000);
                }
            }
            document.body.removeChild(tempInput);
        };
        
        document.body.appendChild(tempInput);
        tempInput.click();
        onclose?.()
    }

    // 组件挂载时获取音乐列表
    getMusicWithoutLyrics()
</script>

<div class="music-list-modal" onclick={(e) => { if (e.target === e.currentTarget) onclose?.() }}>
    <div class="music-list-content">
        <h3>选择要上传歌词的音乐</h3>
        <div class="music-list">
            {#each musicList as music}
                <div class="music-item" onclick={() => selectMusic(music.musicId)}>
                    <span class="music-icon">🎵</span>
                    <span class="music-name">{music.songName}</span>
                    <span class="music-artist">{music.artist || ''}</span>
                </div>
            {/each}
        </div>
        <button class="close-btn" onclick={() => onclose?.()}>关闭</button>
    </div>
</div>

<style>
    .music-list-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }

    .music-list-content {
        background: white;
        padding: 2rem;
        border-radius: 12px;
        max-width: 600px;
        width: 90%;
        height: 80vh;
        max-height: 600px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .music-list-content h3 {
        margin: 0 0 1rem 0;
        font-size: 1.2rem;
        color: #333;
        flex-shrink: 0;
    }

    .music-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        margin-bottom: 1rem;
    }

    .music-item {
        display: flex;
        align-items: center;
        padding: 0.75rem;
        margin-bottom: 0.5rem;
        background: #f5f5f5;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.2s;
    }

    .music-item:hover {
        background: #e8e8e8;
    }

    .music-icon {
        font-size: 1.5rem;
        margin-right: 1rem;
    }

    .music-name {
        flex: 1;
        font-size: 1rem;
        color: #333;
    }

    .music-artist {
        font-size: 0.85rem;
        color: #888;
    }

    .close-btn {
        padding: 0.75rem 2rem;
        background: #f44336;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 1rem;
        align-self: center;
        flex-shrink: 0;
        transition: background 0.2s;
    }

    .close-btn:hover {
        background: #d32f2f;
    }
</style>