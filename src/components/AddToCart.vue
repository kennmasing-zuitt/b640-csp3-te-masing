<script setup>
    import { computed, ref } from "vue";
    import QuantityStepper from "./QuantityStepper.vue";
    import { addToCart } from "../lib/cart.js";
    import { notyf } from "../lib/notify.js";
    import { errorText } from "../lib/products.js";

    const props = defineProps({
        product: {
            type: Object,
            required: true,
        },
    });

    const quantity = ref(1);
    const subtotal = computed(() => quantity.value * props.product.price);
    const adding = ref(false);

    async function handleAddToCart() {
        adding.value = true;
        try {
            const res = await addToCart(props.product._id, quantity.value, subtotal.value);

            if (res?.cart) {
                notyf.success("Added to Cart.");
            }
        } catch (e) {
            notyf.error(errorText(e, "Couldn't add to cart"));
        } finally {
            adding.value = false;
        }
    }
</script>

<template>
    <div class="container-fluid">
        <div class="row">
            <div class="col-12 col-md-6 text-start">
                <QuantityStepper v-model="quantity" />
            </div>
            <div class="col-12 col-md-6 text-end">
                <button
                    type="button"
                    class="btn btn-primary"
                    :disabled="adding"
                    @click="handleAddToCart"
                >
                    Add to Cart
                </button>
            </div>
        </div>
    </div>
</template>
