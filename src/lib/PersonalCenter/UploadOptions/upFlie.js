import request from "$utils/request.js";
import { parseBlob } from 'music-metadata';
import { readWAVEmbeddedLyrics } from "$lib/LyricsAndPlaylists/lyrics.js";
import { showMessage } from "$lib/messagePrompt/messageStore.js";
import { clearMusicInfoCache } from "$lib/pageApi/musicLibrary.js";
const CHUNK_SIZE = 5 * 1024 * 1024; // 每块的大小为 5MB



// // 处理歌词文件上传（支持多文件，仅当前目录）
// const LyricsFileDispose = async (event) => {
//     const files = Array.from(event.target.files || []);
//     if (files.length === 0) return;
//
//     // 如果使用了webkitdirectory，则过滤出当前目录下的文件
//     const isDirectoryUpload = event.target.hasAttribute('webkitdirectory');
//     const filesToUpload = isDirectoryUpload
//         ? files.filter(file => {
//             // 检查文件是否在根目录下
//             // webkitRelativePath格式："目录名/文件名" 或 "文件名"
//             const path = file.webkitRelativePath || '';
//             const pathParts = path.split('/');
//             return pathParts.length <= 2; // 只在根目录下
//         })
//         : files;
//
//     if (filesToUpload.length === 0) {
//         console.warn('未在当前目录下找到歌词文件');
//         return;
//     }
//
//     const musicId = currentMusicId || 1; // 使用全局变量中的musicId，如果未设置则默认为1
//     const uploadPromises = filesToUpload.map(file =>
//         LyricsUpload(file, musicId)
//             .then(result => {
//                 console.log(`文件 ${file.name} 上传成功:`, result);
//                 return { success: true, file: file.name, result };
//             })
//             .catch(error => {
//                 console.error(`文件 ${file.name} 上传失败:`, error);
//                 return { success: false, file: file.name, error };
//             })
//     );
//
//     try {
//         const results = await Promise.all(uploadPromises);
//         const successCount = results.filter(r => r.success).length;
//         const errorCount = results.length - successCount;
//
//         console.log(`上传完成: 成功 ${successCount} 个, 失败 ${errorCount} 个`);
//         // 上传完成后清空当前音乐ID
//         currentMusicId = null;
//         return results;
//     } catch (error) {
//         console.error('处理上传时发生错误:', error);
//         // 发生错误时也清空当前音乐ID
//         currentMusicId = null;
//         throw error;
//     }
// };

// 上传歌词文件
const LyricsUpload = async (file, musicId) => {
    // 创建FormData对象
    const formData = new FormData();
    formData.append('file', file);
    formData.append('musicId', musicId);

    try {
        const response = await request.post('/upload/lyric', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        // 歌词上传成功，音乐信息可能已变更（歌词链接），清除缓存
        clearMusicInfoCache();
        return response.data;
    } catch (error) {
        console.error('上传歌词失败:', error);
        throw error;
    }
};

// 主入口：上传多个文件
async function MusicUpload(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const uploadTasks = Array.from(files).map(file => processFileUpload(file));
    await Promise.all(uploadTasks);

}

// 检测音频文件是否包含内嵌歌词
async function checkEmbeddedLyrics(file) {
    try {
        // 只对音频文件类型进行检测
        if (!file.type.startsWith('audio/')) return false;

        const arrayBuffer = await file.slice(0, file.size).arrayBuffer();
        const headerBytes = new Uint8Array(arrayBuffer.slice(0, 12));
        const isRIFF = String.fromCharCode(headerBytes[0], headerBytes[1], headerBytes[2], headerBytes[3]) === 'RIFF';
        const isWAVE = String.fromCharCode(headerBytes[8], headerBytes[9], headerBytes[10], headerBytes[11]) === 'WAVE';

        // WAV 文件：手动解析 RIFF 结构中的 ID3 chunk
        if (isRIFF && isWAVE) {
            const result = await readWAVEmbeddedLyrics(arrayBuffer);
            return result !== null && result.length > 0;
        }

        // 其他音频格式：使用 music-metadata 解析
        const blob = new Blob([arrayBuffer]);
        const metadata = await parseBlob(blob, {
            skipPostHeaders: true,
            includeCovers: false,
            duration: false
        });

        // 检查 common 中的同步歌词和普通歌词
        if (metadata.common.synchronizedLyrics?.length > 0) return true;
        if (metadata.common.lyrics) {
            const lyrics = Array.isArray(metadata.common.lyrics)
                ? metadata.common.lyrics
                : [metadata.common.lyrics];
            if (lyrics.some(l => l && (typeof l === 'string' ? l.trim() : l.text?.trim()))) return true;
        }

        // 检查 native 中的原始 ID3 帧（USLT/LYRICS/LRC/SYLT）
        const LYRIC_FRAME_IDS = ['USLT', 'LYRICS', 'LRC', 'SYLT'];
        if (metadata.native) {
            for (const tag of Object.values(metadata.native)) {
                if (Array.isArray(tag) && tag.some(f => LYRIC_FRAME_IDS.includes(f.id))) {
                    return true;
                }
            }
        }

        return false;
    } catch {
        return false;
    }
}

// 上传一个音乐文件
async function processFileUpload(file) {
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    const fileHash = await computeHash(file);
    const hasEmbeddedLyrics = await checkEmbeddedLyrics(file);

    // 检查文件是否已存在
    try {
        const checkResponse = await request.get(`/upload/check-exists?hash=${fileHash}`);
        if (checkResponse) {
            showMessage(`${file.name} 文件已经存在`, 'info', 2000);
            return;
        }
    } catch (error) {
        // 检查接口失败时，继续执行上传流程
        console.warn(`检查文件是否存在失败 ${file.name}:`, error);
    }

    try {
        const uploadedRanges = await getUploadedChunks(file.name);
        await uploadFileChunks(file, uploadedRanges, totalChunks, fileHash, hasEmbeddedLyrics);
        // 上传成功，清除音乐信息缓存，使下次加载时重新获取最新数据
        clearMusicInfoCache();
        showMessage(`${file.name} 上传成功`, 'info', 1000);
    } catch (error) {
        console.error(`上传文件时出错 ${file.name}:`, error);
        showMessage(`${file.name} 上传失败`, 'error', 2000);
    }
}

// 获取后端已上传的分片列表
async function getUploadedChunks(fileName) {
    return  await request.get(`/upload/uploaded?fileName=${fileName}`);
}

// 上传所有分片
async function uploadFileChunks(file, uploadedRanges, totalChunks, fileHash, hasEmbeddedLyrics) {
    const chunkUploadTasks = [];
    console.log(uploadedRanges)
    for (let i = 0; i < totalChunks; i++) {
        if (uploadedRanges.includes(i)) continue;

        const blob = file.slice(i * CHUNK_SIZE, Math.min((i + 1) * CHUNK_SIZE, file.size));
        const hash = await computeHash(blob);

        chunkUploadTasks.push(uploadChunk(blob, i, hash, fileHash, file.name, file.size, hasEmbeddedLyrics));
    }

    await Promise.all(chunkUploadTasks); // 并发上传所有未上传的分片
}

// 上传单个分片
function uploadChunk(blob, chunkIndex, hash, fileHash, fileName, fileSize, hasEmbeddedLyrics) {
    const formData = new FormData();
    formData.append("file", blob);
    formData.append("fileName", fileName);
    formData.append("chunkIndex", chunkIndex);
    formData.append("startByte", chunkIndex * CHUNK_SIZE);
    formData.append("endByte", Math.min((chunkIndex + 1) * CHUNK_SIZE, fileSize));
    formData.append("totalChunks", Math.ceil(fileSize / CHUNK_SIZE));
    formData.append("chunkHash", hash);
    formData.append("fileHash", fileHash);
    formData.append("hasEmbeddedLyrics", hasEmbeddedLyrics);

    return request.post("/upload/single", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    }).then(() => {
        console.log(`块 ${chunkIndex} 上传成功`);
    }).catch(error => {
        console.error(`上传区块时出错 ${chunkIndex}`, error);
    });
}

// 通用哈希计算函数（文件或分片）
async function computeHash(blobOrFile) {
    const arrayBuffer = await blobOrFile.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export { MusicUpload,};