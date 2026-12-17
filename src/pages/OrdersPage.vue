<script setup>
    import { computed } from "vue";
    import { RouterLink, useRouter } from "vue-router";
    import { formatOrderDate, formatPrice } from "../lib/format.js";
    import { listAll, listOrders } from "../lib/admin.js";
    import { groupOrdersByUser } from "../lib/orders.js";
    import ErrorBanner from "../components/ErrorBanner.vue";
    import { useLoad } from "../lib/load.js";

    // Admin only (the router checks too): all orders grouped by userId, product names from /products/all.
    const router = useRouter();
    const groups = useLoad(
        [],
        async () => {
            try {
                const [orders, products] = await Promise.all([listOrders(), listAll()]);

                return groupOrdersByUser(orders, new Map(products.map((p) => [p._id, p])));
            } catch (err) {
                if (![401, 403].includes(err.response?.status)) throw err;

                await router.replace("/products");

                return [];
            }
        },
        "Couldn't load orders. Try again.",
    );

    const empty = computed(() => !groups.loading && !groups.error && groups.data.length === 0);
</script>

<template>
    <section class="cm-orders-page" :aria-busy="groups.loading">
        <RouterLink class="label cm-back" to="/products">
            <span aria-hidden="true">←</span> Back to dashboard
        </RouterLink>
        <h1 class="h-anton cm-orders-title">Order History</h1>
        <ErrorBanner v-if="groups.error" :text="groups.error" />
        <p v-else-if="empty" class="cm-empty">No orders yet.</p>
        <div v-else class="cm-orders">
            <article
                v-for="group in groups.data"
                :key="group.userId"
                class="cm-card cm-order-group"
            >
                <h2 class="cm-order-user">Orders for user {{ group.userId }}</h2>
                <section v-for="order in group.orders" :key="order.id" class="cm-order">
                    <div class="cm-order-head">
                        <h3 class="cm-order-date">{{ formatOrderDate(order.orderedOn) }}</h3>
                        <span class="cm-chip cm-chip-inactive">{{ order.status }}</span>
                    </div>
                    <ul class="cm-order-items">
                        <li v-for="(item, index) in order.items" :key="index">
                            <span>{{ item.name ?? item.productId }} × {{ item.quantity }}</span>
                            <span class="cm-order-amount">{{ formatPrice(item.subtotal) }}</span>
                        </li>
                    </ul>
                    <p class="cm-order-total">
                        <span class="label">Total</span>
                        <span class="cm-order-amount">{{ formatPrice(order.totalPrice) }}</span>
                    </p>
                </section>
            </article>
        </div>
    </section>
</template>
