<script setup>
    import { ref, watch } from "vue";
    import { RouterLink, useRoute } from "vue-router";
    import TinImage from "../components/TinImage.vue";
    import { formatPrice } from "../lib/money.js";
    import { errorText, getProduct } from "../lib/products.js";
    import { useGlobalStore } from "../stores/global.js";
    import AddToCart from "../components/AddToCart.vue";

    const route = useRoute();
    const globalStore = useGlobalStore();

    const product = ref(null);
    const loading = ref(true);
    const error = ref("");

    // The newest request wins: a slow answer for an earlier id is dropped.
    let latest = 0;
    watch(
        () => route.params.productId,
        async (id) => {
            const mine = ++latest;
            loading.value = true;
            error.value = "";
            product.value = null;
            try {
                const found = await getProduct(id);
                if (mine === latest) product.value = found;
            } catch (err) {
                if (mine === latest) error.value = errorText(err, "Couldn't load this product.");
            } finally {
                if (mine === latest) loading.value = false;
            }
        },
        { immediate: true },
    );
</script>

<template>
    <section class="cm-product-page" :aria-busy="loading">
        <RouterLink class="label cm-back" to="/products">
            <span aria-hidden="true">←</span> Back to shop
        </RouterLink>
        <p v-if="error" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ error }}
        </p>
        <div v-else-if="product" class="cm-product-detail">
            <div class="cm-product-well cm-product-well-large">
                <TinImage :name="product.name" />
            </div>
            <div class="cm-product-info">
                <h1 class="h-anton cm-product-title">{{ product.name }}</h1>
                <p class="cm-product-description">{{ product.description }}</p>
                <p class="cm-product-price">{{ formatPrice(product.price) }}</p>
                <AddToCart
                    v-if="globalStore.isLoggedIn && !globalStore.user.isAdmin"
                    :key="product._id"
                    :product="product"
                />
                <div v-if="!globalStore.isLoggedIn" class="cm-guest-block">
                    <RouterLink class="btn btn-primary" to="/login">Log in</RouterLink>
                    <p class="text-muted-cm">You need an account to add to cart.</p>
                </div>
            </div>
        </div>
    </section>
</template>
