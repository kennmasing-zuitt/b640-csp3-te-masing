<script setup>
    import { nextTick, ref, useTemplateRef, watch } from "vue";
    import { RouterLink, useRoute, useRouter } from "vue-router";
    import { useThemeStore } from "../stores/theme.js";
    import { useGlobalStore } from "../stores/global.js";
    import { Notyf } from "notyf";
    import ModalDialog from "./ModalDialog.vue";

    const { user, logout } = useGlobalStore();

    const route = useRoute();
    const menu = useTemplateRef("menu");
    const toggler = useTemplateRef("toggler");
    const themeStore = useThemeStore();

    const router = useRouter();
    const notyf = new Notyf();

    // Logout asks first: the link sits next to the theme switch and is easy to hit by mistake.
    const confirmingLogout = ref(false);
    const cancelLogoutButton = useTemplateRef("cancelLogoutButton");

    async function askLogout() {
        confirmingLogout.value = true;
        await nextTick();
        cancelLogoutButton.value?.focus();
    }

    const handleLogout = () => {
        confirmingLogout.value = false;
        logout();
        notyf.success("Jaa Mata Ne!");
        router.push("/login");
    };

    watch(
        () => route.fullPath,
        () => {
            if (menu.value?.classList.contains("show")) toggler.value.click();
        },
    );
</script>

<template>
    <nav class="navbar navbar-expand-md cm-nav" aria-label="Main">
        <div class="container-max cm-nav-inner">
            <RouterLink class="navbar-brand cm-brand" to="/">
                <span class="cm-brand-name">Pika Cha</span>
                <span class="cm-brand-mark" aria-hidden="true">抹茶</span>
            </RouterLink>
            <div class="cm-nav-actions">
                <button
                    type="button"
                    class="theme-switch"
                    :aria-pressed="themeStore.isDark"
                    aria-label="Dark mode"
                    :title="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
                    @click="themeStore.toggle"
                >
                    <i
                        :class="themeStore.isDark ? 'bi bi-sun' : 'bi bi-moon-stars'"
                        aria-hidden="true"
                    ></i>
                </button>
                <button
                    ref="toggler"
                    class="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#main-nav"
                    aria-controls="main-nav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span class="navbar-toggler-icon"></span>
                </button>
            </div>
            <div id="main-nav" ref="menu" class="collapse navbar-collapse justify-content-end">
                <div class="navbar-nav">
                    <RouterLink class="nav-link" to="/">Home</RouterLink>
                    <RouterLink class="nav-link" to="/products">Products</RouterLink>
                    <RouterLink v-if="!user.token" class="nav-link" to="/register"
                        >Register</RouterLink
                    >
                    <RouterLink v-if="!user.token" class="nav-link" to="/login">Login</RouterLink>
                    <RouterLink v-else-if="user.isAdmin === false" class="nav-link" to="/cart"
                        >Cart</RouterLink
                    >
                    <RouterLink v-if="user.token" class="nav-link" to="/orders">Orders</RouterLink>
                    <RouterLink v-if="user.token" class="nav-link" to="/profile"
                        >Profile</RouterLink
                    >
                    <button
                        v-if="user.token"
                        type="button"
                        class="nav-link cm-logout"
                        @click="askLogout"
                    >
                        <i class="bi bi-box-arrow-right" aria-hidden="true"></i> Logout
                    </button>
                </div>
            </div>
        </div>
    </nav>
    <ModalDialog v-if="confirmingLogout" title="Log out?" @close="confirmingLogout = false">
        <p class="cm-confirm-text">Log out of Pika Cha?</p>
        <div class="cm-form-actions">
            <button
                ref="cancelLogoutButton"
                type="button"
                class="btn btn-secondary"
                @click="confirmingLogout = false"
            >
                Cancel
            </button>
            <button type="button" class="btn btn-primary" @click="handleLogout">Log out</button>
        </div>
    </ModalDialog>
</template>
