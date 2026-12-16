<script setup>
    import { onMounted, reactive, ref, useId } from "vue";
    import { RouterLink } from "vue-router";
    import { formatOrderDate } from "../lib/date.js";
    import { formatPrice } from "../lib/money.js";
    import { getMyOrders, loadProductsById, shapeMyOrders } from "../lib/orders.js";
    import { errorText } from "../lib/products.js";
    import OrderPlaced from "../components/OrderPlaced.vue";
    import { useCartStore } from "../stores/cart.js";

    // A shopper's own orders, newest first. Each row opens to show its items and total.
    const prefix = useId();
    const orders = ref([]);
    const loading = ref(true);
    const error = ref("");
    // order id -> true while its details are open
    const open = reactive({});
    // Set only right after checkout; a reload or a later visit shows the plain history.
    const placed = useCartStore().takePlacedOrder();

    onMounted(async () => {
        try {
            const raw = await getMyOrders();

            orders.value = shapeMyOrders(raw, await loadProductsById(raw));
        } catch (err) {
            error.value = errorText(err, "Couldn't load your orders. Try again.");
        } finally {
            loading.value = false;
        }
    });
</script>

<template>
    <section class="cm-orders-page" :aria-busy="loading">
        <OrderPlaced v-if="placed" :lines="placed.lines" :total="placed.total" />
        <h1 class="h-anton cm-orders-title">Order History</h1>
        <p v-if="error" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ error }}
        </p>
        <div v-else-if="!loading && orders.length === 0" class="cm-card cm-orders-empty">
            <p class="cm-empty">No orders yet.</p>
            <RouterLink class="btn btn-primary" to="/products">Browse products</RouterLink>
        </div>
        <ul v-else class="cm-my-orders">
            <li v-for="order in orders" :key="order.id" class="cm-card cm-my-order">
                <button
                    type="button"
                    class="cm-order-toggle"
                    :aria-expanded="Boolean(open[order.id])"
                    :aria-controls="`${prefix}-${order.id}`"
                    @click="open[order.id] = !open[order.id]"
                >
                    <span>
                        Order #{{ order.number }} - Purchased on:
                        {{ formatOrderDate(order.orderedOn) }}
                    </span>
                    <i
                        :class="open[order.id] ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"
                        aria-hidden="true"
                    ></i>
                </button>
                <div v-if="open[order.id]" :id="`${prefix}-${order.id}`" class="cm-my-order-body">
                    <ul class="cm-order-items">
                        <li v-for="(item, index) in order.items" :key="index">
                            <span>{{ item.name ?? item.productId }} × {{ item.quantity }}</span>
                            <span class="cm-order-amount">{{ formatPrice(item.subtotal) }}</span>
                        </li>
                    </ul>
                    <p class="cm-order-total">
                        <span class="label">Total:</span>
                        <span class="cm-order-amount">{{ formatPrice(order.totalPrice) }}</span>
                    </p>
                </div>
            </li>
        </ul>
    </section>
</template>
