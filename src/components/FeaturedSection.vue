<script setup>
    import { onMounted, ref } from "vue";
    import { pickFeatured } from "../lib/featured.js";
    import { listActive } from "../lib/products.js";
    import ProductCard from "./ProductCard.vue";

    // The 3 newest active products, one card per row. On an error or no products the section stays hidden.
    const featured = ref([]);

    onMounted(async () => {
        try {
            featured.value = pickFeatured(await listActive());
        } catch {
            featured.value = [];
        }
    });
</script>

<template>
    <section v-if="featured.length" class="cm-featured" aria-labelledby="featured-title">
        <h2 id="featured-title" class="h-anton cm-catalog-title">Featured Products</h2>
        <div class="cm-featured-list">
            <ProductCard v-for="product in featured" :key="product._id" :product="product" />
        </div>
    </section>
</template>
