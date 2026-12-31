<!--个人中心页-->
<script>
    import UploadOptions from "$lib/PersonalCenter/UploadOptions/UploadOptions.svelte";
    import {backgroundSettings, getBackgroundStyle} from '$lib/Settings/settingsStore.js';
    import SongTags from "$lib/PersonalCenter/SongTags/SongTags.svelte";
    import TabLayout from "$lib/GeneralComponents/TabLayout.svelte";
    import LikeTags from "$lib/PersonalCenter/LikeTags/LikeTags.svelte";

    const tabs = [

        {
            id: 'upload',
            label: '上传',
            component: UploadOptions
        },
        {
            id: 'tags',
            label: '歌曲标签',
            component: SongTags
        },
        {
            id: 'my',
            label: '喜欢的标签',
            component: LikeTags
        },
    ];

    let bgStyle = $state('');
    backgroundSettings.subscribe(settings => {
        bgStyle = getBackgroundStyle(settings['PersonalCenter']);
    });

</script>

<div class="personal-center" style={bgStyle}>
    <TabLayout
            {tabs}
            storageKey="library-tabs"
            defaultTab="all"
            initialViewStyle="grid"
            showViewToggle
    />
</div>

<style>
    .personal-center {
        width: 100%;
        height: 100%;
        padding: 2rem 1.5rem;
        font-family: -apple-system, BlinkMacSystemFont, "San Francisco", "Helvetica Neue", sans-serif;
        background-color: #f9f9f9;
        box-sizing: border-box;
    }


</style>