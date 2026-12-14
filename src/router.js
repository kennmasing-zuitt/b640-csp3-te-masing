import { createRouter, createWebHistory } from "vue-router";
import HomePage from "./pages/HomePage.vue";
import AboutPage from "./pages/AboutPage.vue";
import ErrorPage from "./pages/ErrorPage.vue";
import RegisterPage from "./pages/RegisterPage.vue";
import LoginPage from "./pages/LoginPage.vue";

import { useGlobalStore } from "./stores/global.js";

export const router = createRouter({
    history: createWebHistory(),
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
