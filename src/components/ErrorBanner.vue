<script setup>
    defineProps({ text: { type: String, required: true } });
</script>

<template>
    <p class="error-banner" role="alert">
        <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
        {{ text }}
    </p>
</template>
