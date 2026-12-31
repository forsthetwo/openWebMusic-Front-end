/**
 * Svelte Action：将元素移动到指定的父级（默认是 document.body）
 *
 * 常用于弹窗、下拉菜单、工具提示等场景，
 * 避免被父元素的 overflow:hidden、z-index、transform、clip-path 等属性遮挡。
 */
export function portal(node, target = document.body) {
    // 将当前节点挂载到目标容器
    target.appendChild(node);

    return {
        destroy() {
            // 组件销毁时，从目标容器中移除
            if (node.parentNode) {
                node.parentNode.removeChild(node);
            }
        }
    };
}