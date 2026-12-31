import { parseBlob } from 'music-metadata';
import request from '$utils/request.js';

/**
 * 解析 LRC 格式歌词文本
 * @param {string} lrcText - LRC 格式的歌词字符串
 * @returns {Array<{time: number, text: string}>} 按时间排序的歌词数组
 */
export function parseLRC(lrcText) {
  if (!lrcText) return [];
  const lines = lrcText.split('\n');
  const result = [];
  // 支持 [mm:ss.xx] 和 <mm:ss.xx> 两种格式的时间标签
  // 注意：每次调用创建一个新的正则表达式对象，避免 lastIndex 污染
  const timeTagRegex = new RegExp('[\\[<](\\d{2}):(\\d{2})[\\.:](\\d{2,3})[\\]>]', 'g');

  for (const line of lines) {
    // 重置 lastIndex（安全起见，双保险）
    timeTagRegex.lastIndex = 0;
    const matches = [...line.matchAll(timeTagRegex)];
    if (matches.length === 0) continue;

    // 为每个时间标签提取该标签之后、下一个标签之前的文本
    for (let i = 0; i < matches.length; i++) {
      const match = matches[i];
      const minutes = parseInt(match[1]);
      const seconds = parseInt(match[2]);
      const milliseconds = parseInt(match[3].padEnd(3, '0'));
      const time = minutes * 60 + seconds + milliseconds / 1000;

      // 当前标签结束的位置
      const tagEnd = match.index + match[0].length;
      // 下一个标签开始的位置（如果是最后一个标签，则取到行尾）
      const nextTagStart = i < matches.length - 1 ? matches[i + 1].index : line.length;
      // 提取两个标签之间的文本，并去除可能的空字符（\u0000 来自 ID3 标签终止符）
      const text = line.substring(tagEnd, nextTagStart).trim().replace(/\u0000/g, '');

      if (text) {
        result.push({ time, text });
      }
    }
  }

  result.sort((a, b) => a.time - b.time);
  return result;
}

/**
 * 构建完整的音频 URL
 * @param {Object} song - 歌曲对象
 * @returns {string} 完整的音频 URL
 */
export function buildAudioUrl(song) {
  if (!song?.audioUrl) return null;
  if (song.audioUrl.startsWith('http')) return song.audioUrl;
  return window.location.protocol + '//' + window.location.host + '/api' + song.audioUrl;
}

/**
 * 提取歌词文本（兼容各种字段名）
 * @param {string|Object} lyric
 * @returns {string}
 */
function extractLyricText(lyric) {
  if (typeof lyric === 'string') return lyric;
  if (typeof lyric === 'object' && lyric !== null) {
    return lyric.text || lyric.lyricText || lyric.lyrics || lyric.value || lyric.data || lyric;
  }
  return '';
}

/**
 * 从 music-metadata 解析后的 common/native 对象中提取歌词
 * @param {Object} common - metadata.common
 * @param {Object} native - metadata.native
 * @returns {Array<{time: number, text: string}>|null}
 */
export function extractLyricsFromMetadata(common, native) {

  // 1. 优先尝试 synchronizedLyrics（同步歌词 / SYLT）
  if (common.synchronizedLyrics && common.synchronizedLyrics.length > 0) {
    const parsedLyrics = [];
    for (const sylt of common.synchronizedLyrics) {
      if (sylt.text != null && sylt.time != null) {
        parsedLyrics.push({
          time: sylt.time / 1000,
          // 清除可能的空字符（来自 ID3 标签终止符）
          text: (typeof sylt.text === 'string' ? sylt.text : String(sylt.text)).replace(/\u0000/g, '')
        });
      }
    }
    if (parsedLyrics.length > 0) {
      parsedLyrics.sort((a, b) => a.time - b.time);
      return parsedLyrics;
    }
  }

  // 2. 尝试 lyrics（非同步歌词 / USLT / LYRICS 标签）
  if (common.lyrics) {
    const lyricItems = Array.isArray(common.lyrics) ? common.lyrics : [common.lyrics];
    for (const lyric of lyricItems) {
      const text = extractLyricText(lyric);
      if (!text || !text.trim()) continue;

      const parsed = parseLRC(text);
      if (parsed.length > 0) return parsed;

      return [{ time: 0, text: text }];
    }
  }

  // 3. 检查 native 中的原始 ID3 帧（支持 v2.3 和 v2.4）
  const LYRIC_FRAME_IDS = ['USLT', 'LYRICS', 'LRC', 'SYLT'];
  if (native) {
    // 检查 ID3v2.3 和 ID3v2.4
    for (const version of ['ID3v2.4', 'ID3v2.3']) {
      if (native[version]) {
        const frames = native[version];
        const lyricFrame = frames.find(f => LYRIC_FRAME_IDS.includes(f.id));
        if (lyricFrame) {
          const text = extractLyricText(lyricFrame.value || lyricFrame.data || lyricFrame);
          if (text && typeof text === 'string' && text.trim()) {
            const parsed = parseLRC(text);
            if (parsed.length > 0) return parsed;
            return [{ time: 0, text: text }];
          }
        }
      }
    }
  }

  return null;
}

// /**
//  * 从 ID3 帧数据中按 encoding 读取 null-terminated 字符串
//  * @param {Uint8Array} bytes
//  * @param {number} start
//  * @param {number} maxEnd
//  * @param {number} encoding - 0=iso-8859-1, 1=utf-16le, 2=utf-16be, 3=utf-8
//  * @returns {{ text: string, end: number }}
//  */
// function readID3String(bytes, start, maxEnd, encoding) {
//   if (encoding === 0x01 || encoding === 0x02) {
//     let ptr = start;
//     const isBE = (encoding === 0x02);
//     while (ptr + 1 < maxEnd && !(bytes[ptr] === 0 && bytes[ptr + 1] === 0)) {
//       ptr += 2;
//     }
//     const rawBytes = bytes.slice(start, ptr);
//     const end = ptr + 2;
//     let text;
//     if (rawBytes.length >= 2 && rawBytes[0] === 0xFF && rawBytes[1] === 0xFE) {
//       text = new TextDecoder('utf-16le').decode(rawBytes);
//     } else if (rawBytes.length >= 2 && rawBytes[0] === 0xFE && rawBytes[1] === 0xFF) {
//       text = new TextDecoder('utf-16be').decode(rawBytes);
//     } else {
//       text = new TextDecoder(isBE ? 'utf-16be' : 'utf-16le').decode(rawBytes);
//     }
//     return { text, end };
//   } else {
//     let ptr = start;
//     while (ptr < maxEnd && bytes[ptr] !== 0) {
//       ptr++;
//     }
//     const rawBytes = bytes.slice(start, ptr);
//     const end = ptr + 1;
//     const text = encoding === 0x00
//       ? new TextDecoder('iso-8859-1').decode(rawBytes)
//       : new TextDecoder().decode(rawBytes);
//     return { text, end };
//   }
// }

// /**
//  * 判断 TXXX description 是否为歌词相关标识
//  * @param {string} desc
//  * @returns {boolean}
//  */
// function isLyricDescription(desc) {
//   const lower = desc.trim().toLowerCase();
//   return lower === 'lyrics' || lower === 'lrc' || lower === 'lyric' ||
//          lower === 'unsynced lyrics' || lower.startsWith('lyrics');
// }

/**
 * 手动解析纯 ID3v2 标签数据中的歌词帧（USLT/SYLT/TXXX）
 * @param {Uint8Array} id3Bytes - 完整的 ID3v2 标签数据（含 10 字节头）
 * @returns {{ lyrics: string|null, synchronizedLyrics: Array<{time: number, text: string}>|null }}
 */
export function parseID3Lyrics(id3Bytes) {
  if (!id3Bytes || id3Bytes.length < 10) return { lyrics: null, synchronizedLyrics: null };

  const headerId = String.fromCharCode(id3Bytes[0], id3Bytes[1], id3Bytes[2]);
  if (headerId !== 'ID3') return { lyrics: null, synchronizedLyrics: null };

  const majorVersion = id3Bytes[3]; // 2,3,4
  const flags = id3Bytes[5];
  const unsync = !!(flags & 0x80);
  const hasExtended = !!(flags & 0x40);
  const hasFooter = !!(flags & 0x10);

  // tag size is sync-safe 4 bytes at 6..9
  const id3Size = ((id3Bytes[6] & 0x7f) << 21) |
      ((id3Bytes[7] & 0x7f) << 14) |
      ((id3Bytes[8] & 0x7f) << 7) |
      (id3Bytes[9] & 0x7f);

  // body bounds
  const headerSize = 10;
  const footerSize = hasFooter ? 10 : 0;
  const dataEnd = Math.min(headerSize + id3Size, id3Bytes.length - footerSize);

  // optionally remove unsynchronisation for the whole tag body
  let body = id3Bytes.subarray(headerSize, dataEnd);
  if (unsync) body = removeUnsynchronisation(body);

  let offset = 0;
  // handle extended header if present (v2.3/v2.4 differ)
  if (hasExtended) {
    if (majorVersion === 4) {
      if (offset + 4 > body.length) return { lyrics: null, synchronizedLyrics: null };
      const extSize = readSyncSafe(body, offset);
      offset += extSize;
    } else if (majorVersion === 3) {
      if (offset + 4 > body.length) return { lyrics: null, synchronizedLyrics: null };
      const extSize = (body[offset] << 24) | (body[offset+1] << 16) | (body[offset+2] << 8) | body[offset+3];
      offset += extSize;
    } else {
      // v2.2 rarely has extended header; skip defensively
    }
  }

  let lyricsText = null;
  let syncedLyrics = null;

  // iterate frames
  while (offset < body.length) {
    // determine header size and parse frame id/size
    if (majorVersion === 2) {
      // v2.2: 3-byte id, 3-byte size
      if (offset + 6 > body.length) break;
      const frameId = String.fromCharCode(body[offset], body[offset+1], body[offset+2]);
      const frameSize = (body[offset+3] << 16) | (body[offset+4] << 8) | body[offset+5];
      offset += 6;
      if (frameSize <= 0 || offset + frameSize > body.length) {
        // invalid or truncated frame -> stop
        break;
      }
      const frameData = body.subarray(offset, offset + frameSize);
      processFrame(frameId, frameData);
      offset += frameSize;
    } else {
      // v2.3 or v2.4: 4-byte id, 4-byte size, 2 bytes flags
      if (offset + 10 > body.length) break;
      const frameId = String.fromCharCode(body[offset], body[offset+1], body[offset+2], body[offset+3]);
      let frameSize = 0;
      if (majorVersion === 4) {
        // v2.4: frame size is sync-safe
        frameSize = readSyncSafe(body, offset + 4);
      } else {
        // v2.3: frame size is big-endian uint32
        frameSize = (body[offset+4] << 24) | (body[offset+5] << 16) | (body[offset+6] << 8) | body[offset+7];
      }
      const frameHeaderSize = 10;
      offset += frameHeaderSize;
      if (frameSize <= 0 || offset + frameSize > body.length) {
        // if frameSize is 0 -> padding or end; break to avoid infinite loop
        if (frameSize === 0) break;
        // truncated frame -> stop parsing further frames
        break;
      }
      const frameData = body.subarray(offset, offset + frameSize);
      processFrame(frameId, frameData);
      offset += frameSize;
    }
  }

  return { lyrics: lyricsText, synchronizedLyrics: syncedLyrics };

  // ---------- 内部处理单帧的函数 ----------
  function processFrame(frameId, frameData) {
    // USLT: encoding(1) + language(3) + descriptor + text
    if ((frameId === 'USLT' || frameId === 'ULT') && !lyricsText) {
      if (frameData.length < 4) return;
      const encoding = frameData[0];
      // descriptor starts at 4
      const { text: desc, end } = readID3String(frameData, 4, frameData.length, encoding);
      const textBytes = frameData.subarray(end);
      if (textBytes.length === 0) return;
      lyricsText = decodeByEncoding(textBytes, encoding);
      return;
    }

    // TXXX: encoding(1) + description + value
    if (frameId === 'TXXX' && !lyricsText) {
      if (frameData.length < 1) return;
      const encoding = frameData[0];
      const { text: desc, end } = readID3String(frameData, 1, frameData.length, encoding);
      if (isLyricDescription(desc) && end < frameData.length) {
        const valueBytes = frameData.subarray(end);
        lyricsText = decodeByEncoding(valueBytes, encoding);
      }
      return;
    }

    // SYLT: encoding(1) + language(3) + timestampFormat(1) + contentType(1) + descriptor + data
    if (frameId === 'SYLT' && !syncedLyrics) {
      if (frameData.length < 6) return;
      const encoding = frameData[0];
      const timestampFormat = frameData[4]; // spec: 0..3; commonly 1 = milliseconds
      const contentType = frameData[5]; // 1 = lyrics?
      // don't strictly require contentType === 1; accept common values
      let ptr = 6;
      const { text: descriptor, end } = readID3String(frameData, ptr, frameData.length, encoding);
      ptr = end;
      const parsed = [];
      // Each entry: text (terminated) + 4-byte timestamp (big-endian)
      while (ptr < frameData.length) {
        const { text: entryText, end: afterText } = readID3String(frameData, ptr, frameData.length, encoding);
        ptr = afterText;
        if (ptr + 4 > frameData.length) break;
        const rawTs = (frameData[ptr] << 24) | (frameData[ptr+1] << 16) | (frameData[ptr+2] << 8) | frameData[ptr+3];
        ptr += 4;
        // convert timestamp according to timestampFormat
        // common heuristic: if timestampFormat === 1 treat as milliseconds
        let timeSec;
        if (timestampFormat === 1) {
          timeSec = rawTs / 1000;
        } else {
          // fallback: expose raw value as seconds if it's already small, else as ms->s
          timeSec = rawTs > 100000 ? rawTs / 1000 : rawTs;
        }
        if (entryText && entryText.length > 0) parsed.push({ time: timeSec, text: entryText });
      }
      if (parsed.length > 0) {
        parsed.sort((a,b) => a.time - b.time);
        syncedLyrics = parsed;
      }
    }
  }
}

/* ---------- 辅助函数 ---------- */

function readSyncSafe(buf, offset) {
  return ((buf[offset] & 0x7f) << 21) |
      ((buf[offset+1] & 0x7f) << 14) |
      ((buf[offset+2] & 0x7f) << 7) |
      (buf[offset+3] & 0x7f);
}

function removeUnsynchronisation(u8) {
  const out = [];
  for (let i = 0; i < u8.length; i++) {
    if (u8[i] === 0xFF && i + 1 < u8.length && u8[i+1] === 0x00) {
      out.push(0xFF);
      i++; // skip 0x00
    } else {
      out.push(u8[i]);
    }
  }
  return new Uint8Array(out);
}

function decodeByEncoding(u8, encodingByte) {
  // 0: ISO-8859-1, 1: UTF-16 with BOM, 2: UTF-16BE without BOM, 3: UTF-8
  if (encodingByte === 0) return new TextDecoder('iso-8859-1').decode(u8);
  if (encodingByte === 3) return new TextDecoder('utf-8').decode(u8);
  if (encodingByte === 1) {
    // UTF-16 with BOM: let TextDecoder handle BOM
    return new TextDecoder('utf-16').decode(u8);
  }
  if (encodingByte === 2) {
    // UTF-16BE without BOM: swap to LE then decode as utf-16
    const swapped = new Uint8Array(u8.length);
    for (let i = 0; i + 1 < u8.length; i += 2) {
      swapped[i] = u8[i+1];
      swapped[i+1] = u8[i];
    }
    if (u8.length % 2 === 1) swapped[u8.length - 1] = u8[u8.length - 1];
    return new TextDecoder('utf-16').decode(swapped);
  }
  return new TextDecoder().decode(u8);
}

/**
 * 从 buffer[start..end) 读取以终止符结束的字符串（根据 encoding）
 * 返回 { text, end } 其中 end 是下一个字节索引（相对于 frameData 的起点）
 * encoding: same as above (0..3)
 */
function readID3String(frameData, start, frameEnd, encoding) {
  if (start >= frameEnd) return { text: '', end: start };
  if (encoding === 0 || encoding === 3) {
    // single 0x00 terminator
    let i = start;
    while (i < frameEnd && frameData[i] !== 0x00) i++;
    const text = (encoding === 0) ? new TextDecoder('iso-8859-1').decode(frameData.subarray(start, i))
        : new TextDecoder('utf-8').decode(frameData.subarray(start, i));
    return { text, end: Math.min(frameEnd, i + 1) };
  } else {
    // UTF-16 variants: terminator is 0x00 0x00
    let i = start;
    while (i + 1 < frameEnd && !(frameData[i] === 0x00 && frameData[i+1] === 0x00)) i += 2;
    const slice = frameData.subarray(start, i);
    const text = (encoding === 1) ? new TextDecoder('utf-16').decode(slice)
        : (function() {
          // encoding === 2 (UTF-16BE)
          const swapped = new Uint8Array(slice.length);
          for (let j = 0; j + 1 < slice.length; j += 2) {
            swapped[j] = slice[j+1];
            swapped[j+1] = slice[j];
          }
          return new TextDecoder('utf-16').decode(swapped);
        })();
    return { text, end: Math.min(frameEnd, i + 2) };
  }
}

function isLyricDescription(desc) {
  if (!desc) return false;
  const s = desc.toLowerCase();
  return s.includes('lyrics') || s.includes('lyric') || s.includes('lyr') || s.includes('歌词') || s.includes('lrc');
}

/**
 * 从 WAV 文件的 RIFF 结构中手动提取 id3 chunk 并解析歌词
 * @param {ArrayBuffer} arrayBuffer
 * @returns {Promise<Array<{time: number, text: string}>|null>}
 */
export async function readWAVEmbeddedLyrics(arrayBuffer) {
  try {
    const view = new DataView(arrayBuffer);
    const decoder = new TextDecoder();
    const fileSize = arrayBuffer.byteLength;
    let offset = 12; // skip "RIFF" + size + "WAVE"

    while (offset + 8 <= fileSize) {
      const chunkId = decoder.decode(new Uint8Array(arrayBuffer, offset, 4));
      const chunkSize = view.getUint32(offset + 4, true); // RIFF chunks are little-endian

      if (chunkId === 'id3 ' || chunkId === 'ID3 ') {
        // read the chunk bytes (but we'll respect ID3 header size inside)
        const chunkStart = offset + 8;
        const chunkBytes = new Uint8Array(arrayBuffer, chunkStart, Math.max(0, Math.min(chunkSize, fileSize - chunkStart)));

        // quick check for "ID3" signature
        if (chunkBytes.length >= 3 &&
            String.fromCharCode(chunkBytes[0], chunkBytes[1], chunkBytes[2]) === 'ID3') {
          const parsed = parseID3Lyrics(chunkBytes);

          if (parsed.synchronizedLyrics && parsed.synchronizedLyrics.length > 0) return parsed.synchronizedLyrics;
          if (parsed.lyrics) {
            const lrcParsed = parseLRC(parsed.lyrics);
            if (lrcParsed.length > 0) return lrcParsed;
            return [{ time: 0, text: parsed.lyrics }];
          }
        }
      }

      // advance to next chunk (account for padding byte if size odd)
      offset += 8 + chunkSize;
      if (chunkSize % 2 !== 0) offset++;
      if (offset >= fileSize) break;
    }

    return null;
  } catch (e) {
    console.warn('读取WAV内嵌歌词失败:', e);
    return null;
  }
}

/**
 * 使用 music-metadata 读取音频文件内嵌歌词
 * @param {string} audioUrl
 * @returns {Promise<Array<{time: number, text: string}>|null>}
 */
export async function readEmbeddedLyrics(audioUrl) {
  try {
    const response = await fetch(audioUrl);
    if (!response.ok) return null;
    const blob = await response.blob();
    const headerSlice = await blob.slice(0, 12).arrayBuffer();
    const headerBytes = new Uint8Array(headerSlice);
    const isRIFF =
      String.fromCharCode(headerBytes[0], headerBytes[1], headerBytes[2], headerBytes[3]) === 'RIFF';
    const isWAVE =
      String.fromCharCode(headerBytes[8], headerBytes[9], headerBytes[10], headerBytes[11]) === 'WAVE';

    if (isRIFF && isWAVE) {
      const arrayBuffer = await blob.arrayBuffer();
      return readWAVEmbeddedLyrics(arrayBuffer);
    }

    const metadata = await parseBlob(blob, {
      skipPostHeaders: true,
      includeCovers: false,
      duration: false
    });
    return extractLyricsFromMetadata(metadata.common, metadata.native);
  } catch (e) {
    console.warn('读取内嵌歌词失败:', e);
    return null;
  }
}

/**
 * 从后端返回的 language 字段提取歌词文本
 * @param {string} languageBase64 - base64 编码的 language 字段
 * @returns {string|null} 提取的歌词文本（仅当包含有效 LRC 时间戳时返回）
 */
function extractLyricsFromLanguageField(languageBase64) {
  try {
    // Base64 解码
    const decoded = atob(languageBase64);
    // 解析 JSON
    const data = JSON.parse(decoded);
    
    // 检查 content 数组
    if (data.content && Array.isArray(data.content)) {
      for (const item of data.content) {
        if (item.lrcContent && Array.isArray(item.lrcContent)) {
          // lrcContent 中的每个条目可能是一个字符串数组或字符串
          // 需要正确地展平嵌套数组并拼接
          const lines = [];
          for (const entry of item.lrcContent) {
            if (Array.isArray(entry)) {
              // 如果条目是数组，它的每个元素都是完整的一行文本
              for (const subEntry of entry) {
                if (typeof subEntry === 'string' && subEntry.trim()) {
                  lines.push(subEntry.trim());
                }
              }
            } else if (typeof entry === 'string' && entry.trim()) {
              lines.push(entry.trim());
            } else if (typeof entry === 'object' && entry !== null) {
              const text = entry.text || entry.content || String(entry);
              if (text && text.trim()) {
                lines.push(text.trim());
              }
            }
          }

          if (lines.length > 0) {
            const lrcText = lines.join('\n');
            // 只返回包含有效 LRC 时间戳（[mm:ss.xx]）的文本
            // 如果是纯文本（无时间戳），返回 null 让后续逻辑尝试其他字段
            if (/\[\d{2}:\d{2}[\.:]\d{2,3}\]/.test(lrcText)) {
              return lrcText;
            }
            // 不包含时间戳的纯文本不作为 LRC 处理，返回 null
            return null;
          }
        }
      }
    }
    
    return null;
  } catch (e) {
    console.warn('解析 language 字段失败:', e);
    return null;
  }
}

/**
 * 检测是否为逐字歌词格式（包含 <mm:ss.xx> 时间标签）
 * @param {string} lrcText
 * @returns {boolean}
 */
function isWordByWordFormat(lrcText) {
  return /<\d{2}:\d{2}[\.:]\d{2,3}>/.test(lrcText);
}

/**
 * 解析逐字歌词格式
 * 逐字格式示例:
 * [00:00.97]<00:00.97>だ<00:01.52>ん<00:01.76>ご <00:02.22>...
 * 对于这种格式，以 [mm:ss.xx] 行时间戳为准生成条目，
 * <mm:ss.xx> 逐字时间戳仅用于时间同步，不生成独立条目
 * @param {string} lrcText
 * @returns {Array<{time: number, text: string}>}
 */
function parseWordByWordLRC(lrcText) {
  if (!lrcText) return [];
  const lines = lrcText.split('\n');
  const result = [];
  // 每次调用新建正则表达式，避免 lastIndex 污染
  const lineTimeRegex = new RegExp('\\[(\\d{2}):(\\d{2})[\\.:](\\d{2,3})\\]');

  for (const line of lines) {
    lineTimeRegex.lastIndex = 0;
    const match = line.match(lineTimeRegex);
    if (!match) continue;

    const minutes = parseInt(match[1]);
    const seconds = parseInt(match[2]);
    const milliseconds = parseInt(match[3].padEnd(3, '0'));
    const time = minutes * 60 + seconds + milliseconds / 1000;

    // 提取时间戳后方的文本内容
    const timestampEnd = match.index + match[0].length;
    let text = line.substring(timestampEnd);

    // 移除所有 <mm:ss.xx> 逐字时间标签
    text = text.replace(/<\d{2}:\d{2}[\.:]\d{2,3}>/g, '');

    // 规范化空白（多个空格合并为一个）
    text = text.trim().replace(/\s+/g, ' ');

    if (text) {
      result.push({ time, text });
    }
  }

  result.sort((a, b) => a.time - b.time);
  return result;
}

/**
 * 将嵌套的 lrcContent 数组正确展平为字符串数组
 * @param {Array} lrcContent - 可能包含嵌套数组的 lrcContent
 * @returns {string[]} 展平后的字符串数组
 */
function flattenLrcContent(lrcContent) {
  const result = [];
  for (const entry of lrcContent) {
    if (Array.isArray(entry)) {
      // 递归展平嵌套数组
      const subEntries = flattenLrcContent(entry);
      result.push(...subEntries);
    } else if (typeof entry === 'string' && entry.trim()) {
      result.push(entry.trim());
    } else if (typeof entry === 'object' && entry !== null) {
      const text = entry.text || entry.content || String(entry);
      if (text && text.trim()) {
        result.push(text.trim());
      }
    }
  }
  return result;
}

/**
 * 从后端获取 LRC 歌词文件
 * @param {string|number} songId
 * @returns {Promise<Array<{time: number, text: string}>|null>}
 */
export async function fetchLRCFromBackend(songId) {
  if (!songId) return null;
  try {
    // 增加超时时间，防止大数据量歌词传输被截断
    const data = await request.get(`/music/lyrics/${songId}`, { timeout: 15000 });
    if (data) {
      let lrcText = null;
      // 1. 首先尝试从 language 字段提取（支持特殊格式，仅当包含有效 LRC 时间戳时）
      if (data.language && typeof data.language === 'string') {
        lrcText = extractLyricsFromLanguageField(data.language);
      }

      // 2. 如果 language 字段没有提取到，尝试其他常见字段
      if (!lrcText) {
        if (typeof data === 'string') {
          lrcText = data;
        } else if (data.lyric || data.lyrics) {
          lrcText = data.lyric || data.lyrics;
        } else if (data.lrcText || data.lrc) {
          lrcText = data.lrcText || data.lrc;
        } else if (data.content && typeof data.content === 'string') {
          lrcText = data.content;
        } else if (data.data && typeof data.data === 'string') {
          lrcText = data.data;
        } else if (data.content && Array.isArray(data.content)) {
          // 处理 content 数组格式 - 使用递归展平避免嵌套数据丢失
          const lrcLines = [];
          for (const item of data.content) {
            if (typeof item === 'string') {
              lrcLines.push(item);
            } else if (item.lrcContent && Array.isArray(item.lrcContent)) {
              // 使用递归展平函数，正确处理嵌套数组
              const flattened = flattenLrcContent(item.lrcContent);
              lrcLines.push(flattened.join('\n'));
            } else {
              const text = item.text || item.content || String(item);
              if (text && text.trim()) {
                lrcLines.push(text.trim());
              }
            }
          }
          lrcText = lrcLines.join('\n');
        }
      }

      if (lrcText && typeof lrcText === 'string' && lrcText.trim()) {
        // 3. 检测是否为逐字歌词格式，使用不同的解析策略
        if (isWordByWordFormat(lrcText)) {
          const parsed = parseWordByWordLRC(lrcText);
          if (parsed.length > 0) {
            return parsed;
          }
          return [{ time: 0, text: lrcText }];
        }

        // 4. 普通 LRC 格式，使用标准解析
        const parsed = parseLRC(lrcText);
        if (parsed.length > 0) {
          return parsed;
        }
        return [{ time: 0, text: lrcText }];
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}