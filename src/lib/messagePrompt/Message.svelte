<script>
    import { message } from '$lib/messagePrompt/messageStore.js';
</script>

{#if $message}
    <div class="message {`active ${$message.type}`}">
        {$message.content}
    </div>
{/if}


<style>
    .message {
        padding: 10px 20px;
        border-radius: 5px;
        position: fixed;
        top: 60px;
        left: 50%;
        transform: translateX(-50%);
        max-width: 300px;
        color: #fff;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.5s ease-in-out;
        z-index: 100;
    }

    .info {
        background-color: #9ed9fb;
    }

    .warning {
        background-color: #fbd091;
    }

    .error {
        background-color: #F44336;
    }

    .active {
        opacity: 1;
    }
</style>


