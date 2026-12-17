<script setup>
    import { pickFeatured } from "../lib/featured.js";
    import { useLoad } from "../lib/load.js";
    import { listActive } from "../lib/products.js";
    import PeekCarousel from "./PeekCarousel.vue";

    // The 5 newest active products. With none, or on an API error, a short line instead.
    const featured = useLoad([], async () => pickFeatured(await listActive(), 5), "");
</script>

<template>
    <PeekCarousel v-if="featured.data.length" :products="featured.data" />
    <p v-else-if="!featured.loading" class="cm-peek-empty">No products yet.</p>
</template>
