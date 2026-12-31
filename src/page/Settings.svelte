<!--设置页-->
<script>
    import TabLayout from "$lib/GeneralComponents/TabLayout.svelte";
    import BackgroundSettings from "$lib/Settings/BackgroundSettings.svelte";
    import OpacitySettings from "$lib/Settings/OpacitySettings.svelte";
    import BehaviorSettings from "$lib/Settings/BehaviorSettings.svelte";
    import ShortcutSettings from "$lib/Settings/ShortcutSettings/ShortcutSettings.svelte";
    import { backgroundSettings, getBackgroundStyle } from "$lib/Settings/settingsStore.js";

    let bgStyle = $state('');

    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['Settings']);
    });

    // 设置选项卡
    const tabs = [
        { id: 'background', label: '背景设置', component: BackgroundSettings },
        { id: 'opacity', label: '透明度', component: OpacitySettings },
        { id: 'behavior', label: '行为', component: BehaviorSettings },
        { id: 'shortcut', label: '快捷键', component: ShortcutSettings }
    ];
</script>

<div class="settings" style={bgStyle}>
    <TabLayout
            {tabs}
            storageKey="settings-tabs"
            defaultTab="background"
    />
</div>

<style>
    .settings {
        width: 100%;
        height: 100%;
        padding: 24px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        transition: background-color 0.3s ease;
        background-color: #f9f9f9;
    }
</style>
