import PersonalCenter  from "$page/PersonalCenter.svelte";
import MusicLibrary from "$page/MusicLibrary.svelte";
import History from "$page/History.svelte";
import Settings from "$page/Settings.svelte";
import Discovery from "$page/Discovery.svelte";

import {goto} from "@mateothegreat/svelte5-router";
import SearchResults from "$lib/Search/SearchResults.svelte";

export default [
    { path: '/', component: ()=>{goto('/musicLibrary/album')} },
    { path: `/musicLibrary`, component: MusicLibrary },
    { path: '/history', component: History },
    { path: '/settings', component: Settings },
    { path: '/discovery', component: Discovery },
    { path: '/personalcenter', component: PersonalCenter },
    { path: '/search', component: SearchResults },
];
