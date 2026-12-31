import { writable } from 'svelte/store';

export let message = writable(null);
//type= info||warning||error
export function showMessage(content, type = 'info', duration = 3000) {
        message.set({ content, type });
        setTimeout(() => {
            message.set(null);
        }, duration);
}
