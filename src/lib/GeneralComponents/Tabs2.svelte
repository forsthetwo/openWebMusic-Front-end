
<script>
    let {
        tabs,
        activeTab = $bindable(''),
        viewStyle = $bindable(''),
        disabled = false
    } = $props();

    function handleSelect(tab) {
        activeTab = tab.id;
    }

    function handleToggle() {
        viewStyle = viewStyle === 'grid' ? 'list' : 'grid';
    }
</script>

<div class="tab-bar">
    {#each tabs as tab (tab.id)}
        <button
                class:active-tab={tab.id === activeTab}
                disabled={disabled}
                onclick={() => handleSelect(tab)}
        >
            {tab.label}
        </button>
    {/each}

    {#if viewStyle}
        <button
                class="view-toggle"
                onclick={handleToggle}
                title="切换视图"
                disabled={disabled}
        >
            {#if viewStyle === 'grid'}
                <!-- 列表图标 -->
                <svg viewBox="0 0 24 24">
                    <line x1="4" y1="6" x2="20" y2="6"/>
                    <line x1="4" y1="12" x2="20" y2="12"/>
                    <line x1="4" y1="18" x2="20" y2="18"/>
                </svg>
            {:else}
                <!-- 网格图标 -->
                <svg viewBox="0 0 24 24">
                    <rect x="3" y="3" width="7" height="7"/>
                    <rect x="14" y="3" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/>
                    <rect x="14" y="14" width="7" height="7"/>
                </svg>
            {/if}
        </button>
    {/if}
</div>


<style>
    .tab-bar {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        font-size: 1.125rem;
        font-weight: 600;
        border-bottom: 1px solid #ddd;
        padding-bottom: 0.5rem;
    }

    .tab-bar button {
        background: none;
        border: none;
        padding: 0.5rem;
        cursor: pointer;
        color: #999;
        border-bottom: 2px solid transparent;
        transition: all 0.2s ease;
    }

    .tab-bar button.active-tab {
        color: #000;
        border-bottom-color: #000;
    }

    .view-toggle {
        margin-left: auto;
        background: none;
        border: none;
        font-size: 1.25rem;
        cursor: pointer;
        color: #888;
        padding: 0.25rem 0.5rem;
        transition: color 0.2s ease;
    }

    .view-toggle:hover {
        color: #000;
    }

    .icon {
        width: 20px;
        height: 20px;
        stroke: #888;
    }

    .view-toggle:hover .icon {
        stroke: #000;
    }
</style>
