<script setup>
    import { useGlobalStore } from "../stores/global.js";
    import MyOrdersPage from "./MyOrdersPage.vue";
    import OrdersPage from "./OrdersPage.vue";

    // /orders: admins get all orders, every other logged-in user gets their own.
    const globalStore = useGlobalStore();
</script>

<template>
    <OrdersPage v-if="globalStore.user.isAdmin" />
    <MyOrdersPage v-else />
</template>
