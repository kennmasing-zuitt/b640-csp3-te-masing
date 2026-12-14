<script setup>
    defineProps({ text: { type: String, required: true } });
</script>

<template>
    <p class="cm-alert cm-alert-success">
        <i class="bi bi-check-circle" aria-hidden="true"></i>
        {{ text }}
    </p>
</template>
