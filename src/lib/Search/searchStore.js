import { writable } from 'svelte/store';

/**
 * 搜索状态 store
 * keyword: 当前搜索关键词
 * results: 搜索结果列表
 * loading: 是否正在加载
 * error: 错误信息
 */
export const searchStore = writable({
    keyword: '',
    results: [],
    loading: false,
    error: null
});

/**
 * 更新搜索关键词（清空结果，用于输入清空时）
 * @param {string} keyword
 */
export const setKeyword = (keyword) => {
    searchStore.update(state => ({
        ...state,
        keyword,
        results: keyword ? state.results : [],
        error: null
    }));
};

/**
 * 设置搜索结果
 * @param {Array} results
 */
export const setResults = (results) => {
    searchStore.update(state => ({
        ...state,
        results,
        loading: false,
        error: null
    }));
};

/**
 * 设置加载状态
 * @param {boolean} loading
 */
export const setLoading = (loading) => {
    searchStore.update(state => ({
        ...state,
        loading
    }));
};

/**
 * 设置错误信息
 * @param {string} error
 */
export const setError = (error) => {
    searchStore.update(state => ({
        ...state,
        error,
        loading: false
    }));
};

/**
 * 清空搜索状态
 */
export const clearSearch = () => {
    searchStore.set({
        keyword: '',
        results: [],
        loading: false,
        error: null
    });
};