<script>
    let { isPlaylist = false, ontoggle } = $props();
</script>
<button class:active={isPlaylist}
            class="switch-btn"
            onclick={ontoggle}>
        <svg viewBox="0 0 48 48" fill="none">
            <!-- 歌词图标 -->
            <g class="icon lyric">
                <line x1="10" y1="14" x2="26" y2="14" stroke="white" stroke-width="3" stroke-linecap="round"/>
                <line x1="10" y1="22" x2="22" y2="22" stroke="white" stroke-width="3" stroke-linecap="round"/>
                <line x1="10" y1="30" x2="18" y2="30" stroke="white" stroke-width="3" stroke-linecap="round"/>
                <path d="M34 12V28.5 C33 27.8 31.8 27.4 30.5 27.4 C27.8 27.4 25.5 29.2 25.5 31.8 C25.5 34.4 27.8 36.2 30.5 36.2 C33.2 36.2 35.5 34.4 35.5 31.8V18 L40 17"
                      stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
            </g>

            <!-- 播放列表图标 -->
            <g class="icon playlist">
                <circle cx="12" cy="14" r="2" fill="white"/>
                <circle cx="12" cy="24" r="2" fill="white"/>
                <circle cx="12" cy="34" r="2" fill="white"/>
                <line x1="18" y1="14" x2="38" y2="14" stroke="white" stroke-width="3" stroke-linecap="round"/>
                <line x1="18" y1="24" x2="38" y2="24" stroke="white" stroke-width="3" stroke-linecap="round"/>
                <line x1="18" y1="34" x2="38" y2="34" stroke="white" stroke-width="3" stroke-linecap="round"/>
            </g>
        </svg>
</button>

<style>

    .switch-btn{
        width:36px;
        height:36px;
        border:none;
        cursor:pointer;
        border-radius:20px;
        background:rgba(255,255,255,.08);
        backdrop-filter:blur(12px);
        display:flex;
        justify-content:center;
        align-items:center;
        transition:.3s;
    }

    .switch-btn:hover{
        background:rgba(255,255,255,.15);
        transform:translateY(-2px);
    }

    svg{
        width:36px;
        height:36px;
    }
    .lyric{
        opacity:1;
    }

    .playlist{
        opacity:0;
        transform:rotate(-15deg) scale(.8);
    }

    .active .lyric{
        opacity:0;
        transform:rotate(15deg) scale(.8);
    }

    .active .playlist{
        opacity:1;
        transform:rotate(0) scale(1);
    }
    svg {
        width:36px;
        height:36px;
    }
    .icon line,
    .icon path {
        stroke:#333; /* 深灰色线条 */
    }
    .icon circle {
        fill:#333; /* 深灰色圆点 */
    }

</style>