<script setup>
    import { onMounted, ref } from "vue";
    import { pickFeatured } from "../lib/featured.js";
    import { listActive } from "../lib/products.js";
    import PeekCarousel from "./PeekCarousel.vue";

    // The 5 newest active products. With none, or on an API error, a short line instead.
    const featured = ref([]);
    const loaded = ref(false);

    onMounted(async () => {
        try {
            featured.value = pickFeatured(await listActive(), 5);
        } catch {
            featured.value = [];
        }

        loaded.value = true;
    });
</script>

<template>
    <PeekCarousel v-if="featured.length" :products="featured" />
    <p v-else-if="loaded" class="cm-peek-empty">No products yet.</p>
</template>
