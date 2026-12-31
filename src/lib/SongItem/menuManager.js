let currentMenuId = null;
const subscribers = new Set();

export const menuManager = {
    openMenu(id) {
        if (currentMenuId !== id) {
            const previousId = currentMenuId;
            currentMenuId = id;
            this.notify(previousId, currentMenuId);
        }
    },
    
    closeMenu() {
        if (currentMenuId !== null) {
            const previousId = currentMenuId;
            currentMenuId = null;
            this.notify(previousId, null);
        }
    },
    
    subscribe(callback) {
        subscribers.add(callback);
        return () => subscribers.delete(callback);
    },
    
    notify(previousId, newId) {
        subscribers.forEach(callback => callback(previousId, newId));
    },
    
    getCurrentMenuId() {
        return currentMenuId;
    }
};

// 点击文档其他区域关闭菜单
document.addEventListener('click', (event) => {
    if (!event.target.closest('.menu-container') && !event.target.closest('.menu-trigger')) {
        menuManager.closeMenu();
    }
});
