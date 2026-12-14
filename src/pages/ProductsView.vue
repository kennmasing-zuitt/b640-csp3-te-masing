<script setup>
    import { useGlobalStore } from "../stores/global.js";
    import AdminDashboard from "./AdminDashboard.vue";
    import ProductsPage from "./ProductsPage.vue";

    // /products: admins get the dashboard, everyone else the catalog (course page paths).
    const globalStore = useGlobalStore();
</script>

<template>
    <AdminDashboard v-if="globalStore.user.isAdmin" />
    <ProductsPage v-else />
</template>
