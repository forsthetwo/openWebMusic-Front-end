<script>
  import { currentsong } from './lyricsAndPlaylists.js';
  import { buildAudioUrl, readEmbeddedLyrics, fetchLRCFromBackend } from './lyrics.js';
  import { seekTo, on } from '$lib/MusicPlayer/playMusic.js';

  // 响应式状态
  let lyrics = $state([]);
  let loading = $state(false);
  let noLyrics = $state(false);
  let currentSong = $state(null);
  let currentTime = $state(0);
  let activeIndex = $state(-1);
  /** 如果是双语歌词（同时间戳多行），存储所有同一时间的行索引 */
  let activeIndices = $state(new Set());
  let lyricsWindowEl = $state(null);
  let lyricLineEls = $state([]);
  let translateY = $state(0);

  // 将 currentsong store 同步到 $state 变量
  currentsong.subscribe((val) => {
    currentSong = val;
  });

  // 监听播放器时间更新
  let unsubTimeupdate = $state(null);
  $effect(() => {
    if (currentSong?.id) {
      unsubTimeupdate = on('timeupdate', ({ currentTime: ct }) => {
        currentTime = ct;
      });
    } else {
      if (unsubTimeupdate) {
        unsubTimeupdate();
        unsubTimeupdate = null;
      }
      currentTime = 0;
      activeIndex = -1;
    }

    return () => {
      if (unsubTimeupdate) {
        unsubTimeupdate();
        unsubTimeupdate = null;
      }
    };
  });

  /** 所有活跃行（同时间戳组）中最小索引，用于 prev/next 判断 */
  let firstActiveIdx = $state(0);
  /** 所有活跃行组中最大索引，用于 prev/next 判断 */
  let lastActiveIdx = $state(0);

  // 根据当前时间计算当前歌词行索引（支持双语同时间高亮）
  $effect(() => {
    const time = currentTime;
    if (!lyrics || lyrics.length === 0) {
      activeIndex = -1;
      activeIndices = new Set();
      firstActiveIdx = 0;
      lastActiveIdx = 0;
      return;
    }

    // 找到当前时间对应的歌词行（从后往前找第一个 time <= currentTime 的）
    let idx = -1;
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (time >= lyrics[i].time) {
        idx = i;
        break;
      }
    }
    activeIndex = idx;

    // 如果找到了活跃行，检查是否有其他相同时间戳的行，一并高亮
    if (idx >= 0) {
      const activeTime = lyrics[idx].time;
      const indices = new Set();
      // 从 idx 往前找所有相同时间戳的行
      for (let i = idx; i >= 0 && lyrics[i].time === activeTime; i--) {
        indices.add(i);
      }
      // 从 idx+1 往后找所有相同时间戳的行
      for (let i = idx + 1; i < lyrics.length && lyrics[i].time === activeTime; i++) {
        indices.add(i);
      }
      activeIndices = indices;
      const sorted = [...indices].sort((a, b) => a - b);
      firstActiveIdx = sorted[0];
      lastActiveIdx = sorted[sorted.length - 1];
    } else {
      activeIndices = new Set();
      firstActiveIdx = 0;
      lastActiveIdx = 0;
    }
  });

  // 当前歌词行变化时，计算 transform 偏移使高亮行组固定在正中
  $effect(() => {
    const idx = activeIndex;
    const indices = activeIndices;
    const container = lyricsWindowEl;
    if (idx < 0 || !container || indices.size === 0) {
      translateY = 0;
      return;
    }

    requestAnimationFrame(() => {
      // 找到第一个和最后一个活跃行的索引
      const sortedIndices = [...indices].sort((a, b) => a - b);
      const firstIdx = sortedIndices[0];
      const lastIdx = sortedIndices[sortedIndices.length - 1];
      const firstLineEl = lyricLineEls[firstIdx];
      if (!firstLineEl) return;

      const containerHeight = container.clientHeight;

      // 计算从开头到最后一个活跃行底部的高度
      let groupTop = 0;
      let groupHeight = 0;
      for (let i = 0; i <= lastIdx; i++) {
        const el = lyricLineEls[i];
        if (el) {
          if (i < firstIdx) {
            groupTop += el.offsetHeight;
            const style = getComputedStyle(el);
            groupTop += parseFloat(style.marginTop) + parseFloat(style.marginBottom);
          } else {
            groupHeight += el.offsetHeight;
            const style = getComputedStyle(el);
            groupHeight += parseFloat(style.marginTop) + parseFloat(style.marginBottom);
          }
        }
      }

      // 目标：整个活跃行组位于容器正中间
      translateY = -groupTop + (containerHeight / 2 - groupHeight / 2);
    });
  });

  // 防止竞态条件
  let lastLoadId = 0;
  async function loadLyrics(song) {
    const loadId = ++lastLoadId;

    if (!song || !song.id) {
      if (loadId === lastLoadId) {
        lyrics = [];
        noLyrics = true;
        loading = false;
      }
      return;
    }

    loading = true;
    noLyrics = false;
    lyrics = [];
    activeIndex = -1;

    let parsedLyrics = null;

    const audioUrl = buildAudioUrl(song);
    if (audioUrl) {
      parsedLyrics = await readEmbeddedLyrics(audioUrl);
      console.log(parsedLyrics)
    }

    if (loadId !== lastLoadId) return;

    if (!parsedLyrics || parsedLyrics.length === 0) {
      parsedLyrics = await fetchLRCFromBackend(song.id);
      console.log(parsedLyrics);
    }

    if (loadId !== lastLoadId) return;

    if (parsedLyrics && parsedLyrics.length > 0) {
      lyrics = parsedLyrics;
      noLyrics = false;
    } else {
      lyrics = [];
      noLyrics = true;
    }

    loading = false;
  }

  // 监听当前歌曲变化
  $effect(() => {
    const song = currentSong;
    if (song?.id) {
      lyrics = [];
      noLyrics = false;
      loading = true;
      activeIndex = -1;
      loadLyrics(song);
    } else {
      lyrics = [];
      noLyrics = true;
      loading = false;
      activeIndex = -1;
    }
  });

  // 点击歌词跳转
  function handleLyricClick(index) {
    if (index >= 0 && index < lyrics.length) {
      seekTo(lyrics[index].time);
    }
  }

  // 判断歌词是否多行（包含换行符）
  function isMultiLine(text) {
    return text && text.includes('\n');
  }

  // 获取多行歌词的各行
  function getLines(text) {
    return text.split('\n');
  }
</script>

<div class="lyrics-container" aria-label="歌词">
  {#if loading}
    <div class="lyrics-status">加载歌词中...</div>
  {:else if noLyrics}
    <div class="lyrics-status no-lyrics">无歌词</div>
  {:else if lyrics.length > 0}
    <div class="lyrics-window" bind:this={lyricsWindowEl}>
      <div
        class="lyrics-track"
        style="transform: translateY({translateY}px)"
      >
        {#each lyrics as line, i}
          <button
            class="lyric-line"
            class:active={activeIndices.has(i)}
            class:primary-active={i === activeIndex}
            class:prev={activeIndices.size === 0 ? i < activeIndex : i < firstActiveIdx}
            class:next={activeIndices.size === 0 ? i > activeIndex : i > lastActiveIdx}
            class:multi-line={isMultiLine(line.text)}
            bind:this={lyricLineEls[i]}
            onclick={() => handleLyricClick(i)}
          >
            {#if isMultiLine(line.text)}
              {#each getLines(line.text) as subLine}
                <span class="lyric-sub-line">{subLine}</span>
              {/each}
            {:else}
              {line.text}
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .lyrics-container {
    height: 100%;
    overflow: hidden;
    padding: 0 1rem;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  .lyrics-status {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #999;
    font-size: 0.95rem;
  }

  .no-lyrics {
    color: #bbb;
  }

  .lyrics-window {
    height: 100%;
    width: 100%;
    overflow: hidden;
    position: relative;
  }

  .lyrics-track {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    transition: transform 0.6s cubic-bezier(0.25, 0.1, 0.25, 1);
    will-change: transform;
  }

  .lyric-line {
    text-align: center;
    padding: 0.35rem 0.2rem;
    font-size: 0.9rem;
    line-height: 1.5;
    color: #555;
    cursor: pointer;
    user-select: none;
    width: 100%;
    box-sizing: border-box;
    white-space: pre-wrap;
    word-break: break-word;
    transition:
      color 0.5s ease,
      opacity 0.5s ease,
      transform 0.5s ease,
      font-size 0.5s ease,
      text-shadow 0.5s ease;
    will-change: color, opacity, transform, font-size, text-shadow;
  }

  .lyric-line:hover {
    opacity: 0.7;
    color: #999;
  }

  /* 高亮行 — 居中，显眼 */
  .lyric-line.active {
    color: #007aff;
    font-size: 1rem;
    font-weight: 600;
    transform: scale(1.05);
    text-shadow: 0 0 10px rgba(0, 122, 255, 0.2);
    opacity: 1;
  }

  /* 已唱过的行 — 向上淡出 */
  .lyric-line.prev {
    opacity: 0.35;
    color: #888;
  }

  /* 未唱到的行 — 向下淡入 */
  .lyric-line.next {
    opacity: 0.5;
    color: #666;
  }

  /* 多行歌词的子行样式 */
  .lyric-line.multi-line {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.15rem;
    padding: 0.5rem 0.2rem;
  }

  .lyric-sub-line {
    display: block;
    line-height: 1.4;
  }

  .lyric-line.active .lyric-sub-line {
    color: #007aff;
  }
</style>