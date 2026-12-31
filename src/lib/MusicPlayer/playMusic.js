import {addHistory} from '../History/historyStore.js';

// 音乐播放器状态
let currentAudio = null;
let currentSong = null;
let isPlaying = false;
let volume = 0.5; // 默认音量50%

/*
* // 播放控制
    playSong({
        id: song.id,
        title: song.title,
        artist: song.artist,
        audioUrl: song.audioUrl  // 确保歌曲对象包含音频URL
    });   // 播放歌曲，song 需要包含 id 和 audioUrl 属性
pauseSong()         // 暂停播放
resumeSong()        // 继续播放
stopSong()          // 停止播放

// 播放进度控制
seekTo(time)        // 跳转到指定时间（秒）
getCurrentTime()    // 获取当前播放时间
getDuration()       // 获取歌曲总时长

// 音量控制
setVolume(level)    // 设置音量 (0-1)
getVolume()         // 获取当前音量

// 状态获取
isPlaying()         // 是否正在播放
getCurrentSong()    // 获取当前播放的歌曲

// 事件监听
on(event, callback) // 监听播放事件
off(event, callback) // 取消监听
* on('play', (song) => {
    console.log('开始播放:', song.title);
});

on('pause', () => {
    console.log('播放已暂停');
});

on('timeupdate', ({ currentTime, duration }) => {
    console.log(`播放进度: ${currentTime.toFixed(1)} / ${duration.toFixed(1)}`);
});
* */

// 事件监听器数组
const listeners = {
    play: [],
    pause: [],
    stop: [],
    timeupdate: [],
    ended: [],    // 添加 ended 事件监听器数组
    error: []     // 添加 error 事件监听器数组
};

// 创建音频元素
function createAudioElement(src) {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.src = '';
        currentAudio = null;
    }
    
    const audio = new Audio(src);
    audio.volume = volume;
    
    // 添加事件监听
    audio.addEventListener('play', () => {
        isPlaying = true;
        notifyListeners('play', currentSong);
    });
    
    audio.addEventListener('pause', () => {
        isPlaying = false;
        notifyListeners('pause', currentSong);
    });
    
    audio.addEventListener('timeupdate', () => {
        notifyListeners('timeupdate', {
            currentTime: audio.currentTime,
            duration: audio.duration || 0
        });
    });
    
    audio.addEventListener('ended', () => {
        notifyListeners('ended', currentSong);
    });
    
    audio.addEventListener('error', (e) => {
        console.error('播放错误:', e);
        notifyListeners('error', { error: e, song: currentSong });
    });
    
    return audio;
}

// 通知所有监听器
function notifyListeners(event, data) {
    if (listeners[event]) {
        listeners[event].forEach(callback => callback(data));
    }
}

// 播放音乐
export function playSong(song) {
    if (!song || !song.audioUrl) {
        // console.error('无效的歌曲或音频URL');
        return;
    }
    
    // 如果是同一首歌且正在播放，不做任何操作
    if (currentSong && currentSong.id === song.id && isPlaying) {
        return;
    }
    
    // 如果是同一首歌但已暂停，从头开始播放
    if (currentSong && currentSong.id === song.id && !isPlaying) {
        currentAudio.currentTime = 0; // 重置播放进度
        currentAudio.play().catch(e => console.error('播放失败:', e));
        return;
    }
    
    // 新歌曲，创建新的音频元素
    currentSong = { ...song };
    currentAudio = createAudioElement(song.audioUrl);
    
    // 记录到播放历史
    addHistory(currentSong);

    // 尝试播放
    currentAudio.play().catch(e => {
        console.error('播放失败:', e);
        notifyListeners('error', { error: e, song: currentSong });
    });
}

// 暂停播放
export function pauseSong() {
    if (currentAudio && isPlaying) {
        currentAudio.pause();
    }
}

// 继续播放
export function resumeSong() {
    if (currentAudio && !isPlaying) {
        currentAudio.play().catch(e => console.error('继续播放失败:', e));
    }
}

// 停止播放
export function stopSong() {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        isPlaying = false;
        notifyListeners('stop', currentSong);
    }
}

// 设置音量 (0-1)
export function setVolume(value) {
    volume = Math.max(0, Math.min(1, value));
    if (currentAudio) {
        currentAudio.volume = volume;
    }
}

// 获取当前音量
export function getVolume() {
    return volume;
}

// 获取当前播放状态
export function isPlayingSong() {
    return isPlaying;
}

// 获取当前播放的歌曲
export function getCurrentSong() {
    return currentSong;
}

// 获取当前播放时间
export function getCurrentTime() {
    return currentAudio ? currentAudio.currentTime : 0;
}

// 获取歌曲总时长
export function getDuration() {
    return currentAudio ? currentAudio.duration : 0;
}

// 跳转到指定时间
export function seekTo(time) {
    if (!currentAudio || typeof time !== 'number' || time < 0) {
        console.warn('无法跳转：音频未初始化或时间无效');
        return;
    }

    const attemptSeek = () => {
        // 限制 seek 的时间不得超过音频总时长
        const targetTime = Math.min(time, currentAudio.duration || Infinity);
        currentAudio.currentTime = targetTime;
        console.log(`跳转成功：${targetTime}s`);
    };

    // 如果 metadata 已加载，直接跳转
    if (currentAudio.readyState >= 1) {
        attemptSeek();
    } else {
        console.log('等待音频元数据加载后跳转...');
        // 否则等待 loadedmetadata 再跳转（只触发一次）
        currentAudio.addEventListener('loadedmetadata', attemptSeek, {once: true});
    }
}


// 添加事件监听器
export function on(event, callback) {
    if (listeners[event]) {
        listeners[event].push(callback);
    }
    
    // 返回取消监听函数
    return () => {
        if (listeners[event]) {
            listeners[event] = listeners[event].filter(cb => cb !== callback);
        }
    };
}

// 移除事件监听器
export function off(event, callback) {
    if (listeners[event]) {
        listeners[event] = listeners[event].filter(cb => cb !== callback);
    }
}

// 初始化播放器
export function initPlayer() {
    // 可以在这里添加初始化逻辑
    console.log('音乐播放器已初始化');
}

// 清理资源
export function cleanup() {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.src = '';
        currentAudio = null;
    }
    currentSong = null;
    isPlaying = false;
    
    // 清空所有监听器
    Object.keys(listeners).forEach(event => {
        listeners[event] = [];
    });
}

// 导出默认实例
export default {
    playSong,
    pauseSong,
    resumeSong,
    stopSong,
    setVolume,
    getVolume,
    isPlaying: isPlayingSong,
    getCurrentSong,
    getCurrentTime,
    getDuration,
    seekTo,
    on,
    off,
    initPlayer,
    cleanup }