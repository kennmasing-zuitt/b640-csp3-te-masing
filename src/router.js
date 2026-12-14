import { createRouter, createWebHistory } from "vue-router";
import HomePage from "./pages/HomePage.vue";
import AboutPage from "./pages/AboutPage.vue";
import ErrorPage from "./pages/ErrorPage.vue";
import RegisterPage from "./pages/RegisterPage.vue";
import LoginPage from "./pages/LoginPage.vue";
import AdminDashboard from "./pages/AdminDashboard.vue";
import ProductsPage from "./pages/ProductsPage.vue";
import ProductPage from "./pages/ProductPage.vue";

import { useGlobalStore } from "./stores/global.js";

export const router = createRouter({
    history: createWebHistory(),
    scrollBehavior(to, from, savedPosition) {
        return savedPosition || { top: 0 };
    },
    routes: [
        { path: "/", name: "Home", component: HomePage },
        { path: "/about", name: "About", component: AboutPage },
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
        { path: "/products", name: "Products", component: ProductsPage },
        { path: "/products/:productId", name: "Product", component: ProductPage },
        { path: "/admindashboard", name: "admin", component: AdminDashboard },
        { path: "/:pathMatch(.*)*", name: "Error", component: ErrorPage },
    ],
});

router.beforeEach(async (to) => {
    const globalStore = useGlobalStore();

    await globalStore.loadUser();

    if (to.meta.guestOnly && globalStore.isLoggedIn) {
        return "/products";
    }
});
