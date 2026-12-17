<script setup>
    import { computed, ref, useTemplateRef, watch } from "vue";
    import { RouterLink, useRoute, useRouter } from "vue-router";
    import { useThemeStore } from "../stores/theme.js";
    import { useGlobalStore } from "../stores/global.js";
    import { useCartStore } from "../stores/cart.js";
    import { notyf } from "../lib/notify.js";
    import ConfirmDialog from "./ConfirmDialog.vue";

    const { user, logout } = useGlobalStore();
    const cart = useCartStore();

    const itemsLabel = computed(() => `${cart.count} ${cart.count === 1 ? "item" : "items"}`);
    const badge = computed(() => (cart.count > 99 ? "99+" : cart.count));

    const route = useRoute();
    // Below 992px the links live in a right-side drawer (Bootstrap offcanvas); from 992px up Bootstrap
    // makes the same element a static, inline row.
    const menu = useTemplateRef("menu");
    const closeMenuButton = useTemplateRef("closeMenuButton");

    function closeMenu() {
        if (menu.value?.classList.contains("show")) closeMenuButton.value?.click();
    }
    const themeStore = useThemeStore();

    const router = useRouter();

    // Logout asks first: the link sits next to the theme switch and is easy to hit by mistake.
    const confirmingLogout = ref(false);

    async function askLogout() {
        // From the drawer: open the dialog once it has closed, because on close Bootstrap moves focus back
        // to the menu button and would take it away from Cancel.
        if (menu.value?.classList.contains("show")) {
            await new Promise((resolve) => {
                menu.value.addEventListener("hidden.bs.offcanvas", resolve, { once: true });
                closeMenu();
            });
        }
        confirmingLogout.value = true;
    }

    const handleLogout = () => {
        confirmingLogout.value = false;
        logout();
        notyf.success("Jaa Mata Ne!");
        router.push("/login");
    };

    // A route change closes the drawer.
    watch(() => route.fullPath, closeMenu);
</script>

<template>
    <nav class="navbar navbar-expand-lg cm-nav" aria-label="Main">
        <div class="container-max cm-nav-inner">
            <RouterLink class="navbar-brand cm-brand" to="/">
                <span class="cm-brand-name">Pika Cha</span>
                <span class="cm-brand-mark" aria-hidden="true">抹茶</span>
            </RouterLink>
            <div class="cm-nav-actions">
                <RouterLink
                    v-if="cart.count"
                    class="cm-nav-count"
                    to="/cart"
                    :aria-label="`Cart, ${itemsLabel}`"
                >
                    <span aria-hidden="true">{{ badge }}</span>
                </RouterLink>
                <button
                    class="navbar-toggler"
                    type="button"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#main-nav"
                    aria-controls="main-nav"
                    aria-label="Open menu"
                >
                    <span class="navbar-toggler-icon"></span>
                </button>
            </div>
            <div
                id="main-nav"
                ref="menu"
                class="offcanvas offcanvas-end cm-drawer"
                tabindex="-1"
                aria-label="Main menu"
            >
                <div class="offcanvas-header">
                    <button
                        ref="closeMenuButton"
                        class="navbar-toggler"
                        type="button"
                        data-bs-dismiss="offcanvas"
                        aria-label="Close menu"
                    >
                        <span class="navbar-toggler-icon"></span>
                    </button>
                </div>
                <div class="offcanvas-body">
                    <div class="navbar-nav">
                        <RouterLink class="nav-link" to="/">Home</RouterLink>
                        <RouterLink class="nav-link" to="/products">Products</RouterLink>
                        <RouterLink v-if="!user.token" class="nav-link" to="/register"
                            >Register</RouterLink
                        >
                        <RouterLink v-if="!user.token" class="nav-link" to="/login"
                            >Login</RouterLink
                        >
                        <RouterLink
                            v-else-if="user.isAdmin === false"
                            class="nav-link cm-cart-link"
                            to="/cart"
                            :aria-label="cart.count ? `Cart, ${itemsLabel}` : undefined"
                        >
                            Cart
                            <span v-if="cart.count" class="cm-cart-count" aria-hidden="true">{{
                                badge
                            }}</span>
                        </RouterLink>
                        <RouterLink v-if="user.token" class="nav-link" to="/orders"
                            >Orders</RouterLink
                        >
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
                </div>
            </div>
        </div>
    </nav>
    <ConfirmDialog
        v-if="confirmingLogout"
        title="Log out?"
        text="Log out of Pika Cha?"
        confirm-label="Log out"
        @close="confirmingLogout = false"
        @confirm="handleLogout"
    />
</template>
