import { writable } from 'svelte/store';

/**
 * 视图样式共享 store
 * 'grid' - 网格视图
 * 'list' - 列表视图
 */
export const viewStyleStore = writable('grid');