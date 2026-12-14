<script setup>
    import { RouterView } from "vue-router";
    import NavbarComponent from "./components/NavbarComponent.vue";
</script>

<template>
    <NavbarComponent />
    <main class="page"><RouterView /></main>
</template>
