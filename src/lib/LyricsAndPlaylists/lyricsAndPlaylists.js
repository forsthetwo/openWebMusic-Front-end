/**
 * 播放器状态管理模块
 *
 * 本模块使用 Svelte 的 writable store 管理播放器核心状态：
 * - 播放列表（playlist）
 * - 当前播放歌曲（currentsong）
 * - 显示模式（mode，歌词模式或播放列表模式）
 *
 * 同时提供 playerAPI 对象，封装了对播放列表和当前歌曲的操作方法。
 */

import {get, writable} from 'svelte/store';
import {playSong, stopSong, on} from "$lib/MusicPlayer/playMusic.js";

/** 播放列表，存储所有已添加到队列的歌曲数组 */
export const playlist = writable([]);

/** 当前正在播放的歌曲对象，初始为 null */
export const currentsong = writable(null);

/**
 * 当前显示模式
 * - 'lyrics'：显示歌词视图
 * - 'playlist'：显示播放列表视图
 */
export const mode = writable('lyrics');

/**
 * 播放器 API，提供对播放列表和当前歌曲的操作接口
 */

export const playerAPI = {
    /**
     * 将一首歌曲添加到播放列表末尾
     * 如果当前没有正在播放的歌曲，则自动将其设为当前播放歌曲
     * @param {Object} song - 要添加的歌曲对象
     */
    addSong(song) {
        console.log(song);
        playlist.update(arr => [...arr, song]);
        currentsong.update(cur => cur || song);
    },

    /**
     * 从播放列表中移除指定歌曲
     * 如果移除的是当前正在播放的歌曲，则自动切到下一首（或列表中的第一首）
     * @param {Object|string|number} song - 要移除的歌曲对象或歌曲 id
     */
    removeSong(song) {
        const songId = typeof song === 'object' ? song.id : song;
        const cur = get(currentsong);
        let arr = get(playlist);

        // 从列表中移除该歌曲
        arr = arr.filter(s => s.id !== songId);
        playlist.set(arr);

        // 如果移除的是当前播放的歌曲
        if (cur && cur.id === songId) {
            if (arr.length > 0) {
                // 有剩余歌曲，切到第一首
                currentsong.set(arr[0]);
                mode.set('lyrics');
            } else {
                // 列表空了，清空当前歌曲
                currentsong.set(null);
            }
        }
    },

    /**
     * 立即播放指定的歌曲
     * 如果有正在播放的歌曲，将其延后
     * 将新歌曲放在播放列表第一个位置并设为当前播放
     * 切换至歌词显示模式
     * @param {Object} song - 要播放的歌曲对象
     */
    playSong(song) {
        let arr, cur;
        playlist.subscribe(v => arr = v)();
        currentsong.subscribe(v => cur = v)();
        
      // 如果有当前播放歌曲且不是新歌曲本身
      if (cur && cur.id !== song.id) {
        // 从播放列表中同时移除当前歌曲和新歌曲（防止新歌曲已在列表中导致重复）
        arr = arr.filter(s => s.id !== cur.id && s.id !== song.id);
        // 将新歌曲放第一，旧当前歌曲放第二
        arr = [song, cur, ...arr];
      } else {
        // 如果没有当前播放歌曲，或者就是新歌曲本身，只把新歌曲放第一个
        arr = arr.filter(s => s.id !== song.id);
        arr = [song, ...arr];
      }
        
        // 更新播放列表
        playlist.set(arr);
        // 设置当前播放歌曲
        currentsong.set(song);
    },

    /**
     * 切换到播放列表中的下一首歌曲
     * 如果当前歌曲不是列表中最后一首，则播放下一首
     * 如果当前没有播放歌曲或已是最后一首，则不执行任何操作
     */
    next() {
        let arr, cur;
        playlist.subscribe(v => arr = v)();
        currentsong.subscribe(v => cur = v)();
        const idx = arr.findIndex(s => s.id === cur?.id);
        if (idx >= 0 && idx < arr.length - 1) {
            currentsong.set(arr[idx + 1]);
            mode.set('lyrics');
        }
    },

    /**
     * 清空播放列表中的所有歌曲
     */
    clearAll() {
        stopSong();
        playlist.set([]);
        currentsong.set(null);
    },

    /**
     * 切换到播放列表中的上一首歌曲
     * 如果当前歌曲不是列表中第一首，则播放上一首
     * 如果当前没有播放歌曲或已是第一首，则不执行任何操作
     */
    prev() {
        let arr, cur;
        playlist.subscribe(v => arr = v)();
        currentsong.subscribe(v => cur = v)();
        const idx = arr.findIndex(s => s.id === cur?.id);
        if (idx > 0) {
            currentsong.set(arr[idx - 1]);
            mode.set('lyrics');
        }
    }
};
//修改当前歌曲时立即播放
currentsong.subscribe(val => playSong(val));
// 播放完自动下一曲，并将当前歌曲从播放列表移除
on("ended", () => {
    const cur = get(currentsong);
    let arr = get(playlist);
    if (cur) {
        // 将当前播放完的歌曲从播放列表中移除
        arr = arr.filter(s => s.id !== cur.id);
        playlist.set(arr);
    }
    if (arr.length > 0) {
        // 如果列表还有歌曲，切到列表第一首（原下一首因移除操作变为第一首）
        currentsong.set(arr[0]);
        mode.set('lyrics');
    } else {
        // 列表空了，清空当前歌曲
        currentsong.set(null);
    }
})
