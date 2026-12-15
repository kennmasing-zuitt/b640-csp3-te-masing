<script setup>
    import { computed, onMounted, ref } from "vue";
    import { RouterLink, useRouter } from "vue-router";
    import { formatOrderDate } from "../lib/date.js";
    import { formatPrice } from "../lib/money.js";
    import { listAll, listOrders } from "../lib/admin.js";
    import { groupOrdersByUser } from "../lib/orders.js";
    import { errorText } from "../lib/products.js";

    // Admin only (the router checks too): all orders grouped by userId, product names from /products/all.
    const router = useRouter();
    const groups = ref([]);
    const loading = ref(true);
    const error = ref("");

    onMounted(async () => {
        try {
            const [orders, products] = await Promise.all([listOrders(), listAll()]);
            const byId = new Map(products.map((product) => [product._id, product]));

            groups.value = groupOrdersByUser(orders, byId);
        } catch (err) {
            const status = err.response?.status;

            if (status === 401 || status === 403) {
                await router.replace("/products");
                return;
            }

            error.value = errorText(err, "Couldn't load orders. Try again.");
        } finally {
            loading.value = false;
        }
    });

    const empty = computed(() => !loading.value && !error.value && groups.value.length === 0);
</script>

<template>
    <section class="cm-orders-page" :aria-busy="loading">
        <RouterLink class="label cm-back" to="/products">
            <span aria-hidden="true">←</span> Back to dashboard
        </RouterLink>
        <h1 class="h-anton cm-orders-title">Order History</h1>
        <p v-if="error" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ error }}
        </p>
        <p v-else-if="empty" class="cm-empty">No orders yet.</p>
        <div v-else class="cm-orders">
            <article v-for="group in groups" :key="group.userId" class="cm-card cm-order-group">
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
