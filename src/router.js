import { createRouter, createWebHistory } from "vue-router";
import HomePage from "./pages/HomePage.vue";
import ErrorPage from "./pages/ErrorPage.vue";
import RegisterPage from "./pages/RegisterPage.vue";
import LoginPage from "./pages/LoginPage.vue";
import GoogleCallback from "./pages/GoogleCallback.vue";
import ProductsView from "./pages/ProductsView.vue";
import ProductPage from "./pages/ProductPage.vue";
import OrdersView from "./pages/OrdersView.vue";
import CartPage from "./pages/CartPage.vue";
import ProfilePage from "./pages/ProfilePage.vue";

import { useGlobalStore } from "./stores/global.js";

export const router = createRouter({
    history: createWebHistory(),
    scrollBehavior(to, from, savedPosition) {
        return savedPosition || { top: 0 };
    },
    routes: [
        { path: "/", name: "Home", component: HomePage },
        {
            path: "/register",
            name: "Register",
            component: RegisterPage,
            meta: {
                guestOnly: true,
            },
        },
        {
            path: "/login",
            name: "Login",
            component: LoginPage,
            meta: {
                guestOnly: true,
            },
        },
        { path: "/login/google", name: "GoogleCallback", component: GoogleCallback },
        { path: "/products", name: "Products", component: ProductsView },
        { path: "/products/:productId", name: "Product", component: ProductPage },
        {
            path: "/orders",
            name: "Orders",
            component: OrdersView,
            meta: {
                loginRequired: true,
            },
        },
        {
            path: "/cart",
            name: "CartPage",
            component: CartPage,
            meta: {
                shopperOnly: true,
            },
        },
        {
            path: "/profile",
            name: "Profile",
            component: ProfilePage,
            meta: {
                loginRequired: true,
            },
        },
        { path: "/:pathMatch(.*)*", name: "Error", component: ErrorPage },
    ],
});

router.beforeEach(async (to) => {
    const globalStore = useGlobalStore();

    await globalStore.loadUser();

    if (to.meta.guestOnly && globalStore.isLoggedIn) {
        return "/products";
    }

    if (to.meta.adminOnly && !globalStore.user.isAdmin) {
        return "/products";
    }

    if (to.meta.loginRequired && !globalStore.isLoggedIn) {
        return "/login";
    }

    if (to.meta.shopperOnly && !globalStore.isLoggedIn) {
        return "/login";
    }

    if (to.meta.shopperOnly && globalStore.user.isAdmin) {
        return "/products";
    }
});
