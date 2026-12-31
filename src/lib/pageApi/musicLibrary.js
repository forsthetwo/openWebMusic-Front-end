import request from "$utils/request.js";

/**
 * 缓存模块 — 用于 getAllMusicInfo 的结果缓存
 * 避免多次重复请求同一接口
 */
let musicInfoCache = null;
let musicInfoPromise = null;

/**
 * 清除音乐信息缓存
 * 在非幂等性操作（上传音乐、上传歌词等）后调用
 */
export const clearMusicInfoCache = () => {
    musicInfoCache = null;
    musicInfoPromise = null;
};

/**
 * 获取所有音乐信息（带缓存）
 * 优先返回缓存数据，无缓存时才发起 API 请求
 * @returns {Promise<Array>} 返回音乐信息列表的Promise
 */
export const getAllMusicInfo = async () => {
    if (musicInfoCache) {
        return musicInfoCache;
    }
    // 防止并发重复请求
    if (musicInfoPromise) {
        return musicInfoPromise;
    }
    musicInfoPromise = (async () => {
        try {
            const res = await request.get('music/getAllMusicInfo');
            musicInfoCache = res;
            console.log(res);
            return res;
        } catch (error) {
            console.error('获取音乐信息失败:', error);
            throw error;
        } finally {
            musicInfoPromise = null;
        }
    })();
    return musicInfoPromise;
};
/**
 * 获取所有歌单（按歌单名分组）
 * @returns {Promise<Object<string, Array>>} 返回Map，key为歌单名称，value为该歌单下的歌曲列表
 */
export const getAllPlayLists = async () => {
    try {
        return await request.get('playlist/all');
    } catch (error) {
        console.error('获取所有歌单失败:', error);
        throw error;
    }
};

/**
 * 按歌单名查询歌曲列表
 * @param {string} playListName 歌单名称
 * @returns {Promise<Array>} 返回该歌单下的歌曲列表
 */
export const getPlayListByName = async (playListName) => {
    try {
        return await request.get('playlist/query', {
            params: { playListName }
        });
    } catch (error) {
        console.error('查询歌单失败:', error);
        throw error;
    }
};

/**
 * 添加歌曲到歌单。如果play_list_name不重复则视为创建新歌单
 * @param {number} musicId 歌曲ID
 * @param {string} playListName 歌单名称
 * @param {string} [userId] 用户ID（可选）
 * @returns {Promise<string>} 返回操作结果信息
 */
export const addToPlayList = async (musicId, playListName, userId) => {
    try {
        const params = { musicId, playListName };
        if (userId) {
            params.userId = userId;
        }
        return await request.post('playlist/add', null, {
            params
        });
    } catch (error) {
        console.error('添加歌曲到歌单失败:', error);
        throw error;
    }
};

/**
 * 从歌单删除歌曲
 * @param {number} musicId 歌曲ID
 * @param {string} playListName 歌单名称
 * @returns {Promise<string>} 返回操作结果信息
 */
export const deleteFromPlayList = async (musicId, playListName) => {
    try {
        return await request.delete('playlist/delete', {
            params: { musicId, playListName }
        });
    } catch (error) {
        console.error('从歌单删除歌曲失败:', error);
        throw error;
    }
};

/**
 * 获取没有标签（tags 为 NULL 或为空字符串的歌曲）的列表
 * @returns {Promise<Array>} 返回歌曲列表
 */
export const getMusicWithoutTags = async () => {
    try {
        return await request.get('music/getMusicWithoutTags');
    } catch (error) {
        console.error('获取未添加标签的歌曲列表失败:', error);
        throw error;
    }
};

/**
 * 替换歌曲的标签内容。标签列表以逗号分隔，整个 tags 列被替换为该列表。
 * 非法输入（musicId无效、tag为空或包含空标签）会被拦截。
 * @param {number} musicId 歌曲ID
 * @param {string} tag 逗号分隔的标签列表
 * @returns {Promise} 请求结果
 */
export const replaceTag = async (musicId, tag) => {
    try {
        return await request.post('music/replaceTag', null, {
            params: { musicId, tag }
        });
    } catch (error) {
        console.error('替换标签失败:', error);
        throw error;
    }
};

/**
 * 获取所有标签（后端会将 tags 列按逗号拆分、去重）
 * @returns {Promise<Array<string>>} 返回标签列表
 */
export const getAllTags = async () => {
    try {
        return await request.get('music/getAllTags');
    } catch (error) {
        console.error('获取所有标签失败:', error);
        throw error;
    }
};

/**
 * 按标签查找音乐：返回包含任意一个标签的音乐列表
 * @param {Array<string>|string} tags 标签列表或逗号分隔的标签字符串
 * @returns {Promise<Array>} 返回匹配的音乐列表
 */
export const searchMusicByTags = async (tags) => {
    try {
        const tag = Array.isArray(tags) ? tags.join(',') : tags;
        return await request.get('music/searchMusicByTags', {
            params: { tag }
        });
    } catch (error) {
        console.error('按标签查找音乐失败:', error);
        throw error;
    }
};