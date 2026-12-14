<script setup>
    import { onMounted, ref } from "vue";
    import heroBowl from "../assets/hero-bowl-light.jpg";
    import ProductCard from "../components/ProductCard.vue";
    import { errorText, listActive } from "../lib/products.js";

    const products = ref([]);
    const loading = ref(true);
    const error = ref("");

    onMounted(async () => {
        try {
            products.value = await listActive();
        } catch (err) {
            error.value = errorText(err, "Couldn't load products. Try again.");
        } finally {
            loading.value = false;
        }
    });
</script>

<template>
    <section class="hero-band cm-hero">
        <div class="cm-hero-copy">
            <h1 class="display">MATCHA</h1>
            <p class="cm-hero-tagline">Stone-ground, one bowl at a time.</p>
        </div>
        <img class="cm-hero-bowl" :src="heroBowl" alt="" />
    </section>
    <section class="cm-catalog" :aria-busy="loading">
        <h2 class="h-anton cm-catalog-title">Shop all</h2>
        <p v-if="error" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ error }}
        </p>
        <div v-else-if="products.length" class="cm-product-grid">
            <ProductCard v-for="product in products" :key="product._id" :product="product" />
        </div>
    </section>
</template>
