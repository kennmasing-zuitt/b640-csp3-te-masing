import { createRouter, createWebHistory } from "vue-router";
import HomePage from "./pages/HomePage.vue";
import AboutPage from "./pages/AboutPage.vue";
import ErrorPage from "./pages/ErrorPage.vue";
import RegisterPage from "./pages/RegisterPage.vue";
import LoginPage from "./pages/LoginPage.vue";
import AdminDashboard from "./pages/AdminDashboard.vue"

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: "/", name: "Home", component: HomePage },
        { path: "/about", name: "About", component: AboutPage },
        { path: "/:pathMatch(.*)*", name: "Error", component: ErrorPage },
        { path: "/register", name: "Register", component: RegisterPage },
        { path: "/login", name: "Login", component: LoginPage },
        { path: "/admindashboard", name: "admin", component: AdminDashboard },
    ],
    
});
