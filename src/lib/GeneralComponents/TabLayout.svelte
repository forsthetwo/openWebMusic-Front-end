
<script>
    import { onMount } from 'svelte';
    import Tabs2 from './Tabs2.svelte';
    import {get, set} from "idb-keyval";

    let {
        tabs,
        storageKey,
        defaultTab = '',
        initialViewStyle = '',
        showViewToggle = false
    } = $props();

    // 当前选中的 Tab
    let activeTab = $state(defaultTab);

    // 当前视图模式
    let viewStyle = $state(initialViewStyle);

    // 初始化状态
    let initialized = $state(false);

    // 获取当前组件
    let currentTab = $derived(
        tabs.find(tab => tab.id === activeTab) ?? tabs[0]
    );

    // 恢复上次选中的 Tab
    onMount(async () => {
        try {
            const savedTab = await get(storageKey);

            if (tabs.some(tab => tab.id === savedTab)) {
                activeTab = savedTab;
            }
        } catch (error) {
            console.error('恢复 Tab 状态失败:', error);
        } finally {
            initialized = true;
        }
    });

    // 自动持久化当前选中的 Tab
    $effect(() => {
        if (!initialized) return;

        set(storageKey, activeTab);
    });
</script>

<div class="tab-layout">
    {#if showViewToggle}
        <Tabs2
                {tabs}
                bind:activeTab
                bind:viewStyle
                disabled={!initialized}
        />
    {:else}
        <Tabs2
                {tabs}
                bind:activeTab
                disabled={!initialized}
        />
    {/if}

    {#if initialized && currentTab}
        <div class="tab-content">
            <currentTab.component />
        </div>
    {/if}
</div>

<style>
    .tab-layout {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
    }

    .tab-content {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }
</style>
