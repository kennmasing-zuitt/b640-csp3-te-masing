<script setup>
    import { RouterLink } from "vue-router";
    import { formatPrice } from "../lib/format.js";
    import TinImage from "./TinImage.vue";

    defineProps({
        product: { type: Object, required: true },
    });
</script>

<template>
    <div class="card cm-product-card">
        <div class="cm-product-well"><TinImage :name="product.name" /></div>
        <div class="card-body cm-product-body">
            <h3 class="card-title h-anton cm-product-name">{{ product.name }}</h3>
            <p class="card-text cm-product-description">{{ product.description }}</p>
            <div class="cm-product-foot">
                <span class="cm-product-price">{{ formatPrice(product.price) }}</span>
                <RouterLink
                    class="btn btn-secondary cm-details"
                    :to="{ name: 'Product', params: { productId: product._id } }"
                    >Details</RouterLink
                >
            </div>
        </div>
    </div>
</template>
