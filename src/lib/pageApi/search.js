import request from "$utils/request.js";

/**
 * 搜索音乐
 * @param {string} keyword 搜索关键词
 * @returns {Promise<Array>} 返回搜索结果列表
 */
export const searchMusic = async (keyword) => {
    try {
        return await request.get('music/search', {
            params: { keyword }
        });
    } catch (error) {
        console.error('搜索音乐失败:', error);
        throw error;
    }
};
