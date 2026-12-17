<script setup>
    import heroBowl from "../assets/hero-bowl-light.jpg";
    import ErrorBanner from "../components/ErrorBanner.vue";
    import ProductCard from "../components/ProductCard.vue";
    import { useLoad } from "../lib/load.js";
    import { listActive } from "../lib/products.js";

    const products = useLoad([], listActive, "Couldn't load products. Try again.");
</script>

<template>
    <section class="hero-band cm-hero">
        <div class="cm-hero-copy">
            <h1 class="display">MATCHA</h1>
            <p class="cm-hero-tagline">Stone-ground, one bowl at a time.</p>
        </div>
        <img class="cm-hero-bowl" :src="heroBowl" alt="" />
    </section>
    <section class="cm-catalog" :aria-busy="products.loading">
        <ErrorBanner v-if="products.error" :text="products.error" />
        <div v-else-if="products.data.length" class="cm-product-grid">
            <ProductCard v-for="product in products.data" :key="product._id" :product="product" />
        </div>
    </section>
</template>
