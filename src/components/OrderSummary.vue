<script setup>
    import { useId } from "vue";
    import { formatPrice } from "../lib/format.js";

    // The cart's summary card. `count` = total units, `total` = the server's totalPrice,
    // `busy` = a cart request is running, `checkingOut` = the checkout request is running.
    defineProps({
        count: { type: Number, required: true },
        total: { type: Number, default: 0 },
        busy: { type: Boolean, default: false },
        checkingOut: { type: Boolean, default: false },
    });
    defineEmits(["clear", "checkout"]);

    const titleId = useId();
</script>

<template>
    <aside class="cm-cart-summary" :aria-labelledby="titleId">
        <h2 :id="titleId" class="label cm-cart-summary-title">Order summary</h2>
        <p class="cm-cart-summary-line">
            <span>Items</span>
            <span class="cm-cart-summary-value">{{ count }}</span>
        </p>
        <p class="cm-cart-summary-line cm-cart-summary-total">
            <span class="h-anton cm-cart-summary-total-label">Total</span>
            <span class="cm-cart-summary-total-value">{{ formatPrice(total) }}</span>
        </p>
        <button
            type="button"
            class="btn btn-primary cm-cart-checkout"
            :disabled="busy || checkingOut"
            :aria-busy="checkingOut"
            @click="$emit('checkout')"
        >
            Checkout
        </button>
        <button
            type="button"
            class="label cm-text-button cm-cart-clear"
            :disabled="busy"
            @click="$emit('clear')"
        >
            <i class="bi bi-dash-circle" aria-hidden="true"></i><span>Clear Cart</span>
        </button>
    </aside>
</template>
