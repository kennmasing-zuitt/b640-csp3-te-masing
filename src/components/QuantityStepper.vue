<script setup>
    const model = defineModel({ type: Number, default: 1 });

    function increment() {
        model.value++;
    }

    function decrement() {
        model.value--;
    }
</script>

<template>
    <div class="d-flex align-items-center gap-2">
        <button
            type="button"
            aria-label="Decrease quantity"
            :disabled="model <= 1"
            @click="decrement"
        >
            <i class="bi bi-dash" aria-hidden="true"></i>
        </button>
        <span aria-live="polite">{{ model }}</span>
        <button
            type="button"
            aria-label="Increase quantity"
            :disabled="model >= 5"
            @click="increment"
        >
            <i class="bi bi-plus" aria-hidden="true"></i>
        </button>
    </div>
</template>
