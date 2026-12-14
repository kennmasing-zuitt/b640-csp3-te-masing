import { defineStore } from "pinia";
import { computed, reactive } from "vue";
import { api } from "../api.js";

export const useGlobalStore = defineStore("global", () => {
    const user = reactive({
        token: localStorage.getItem("token"),
        email: null,
        isAdmin: null,
    });

    const isLoggedIn = computed(() => Boolean(user.token));

    // Shared promise so loadUser() only calls the API once, and the router can wait for it.
    let ready = null;

    function clearUser() {
        localStorage.removeItem("token");
        user.token = null;
        user.email = null;
        user.isAdmin = null;
    }

    async function getUserDetails(token) {
        if (!token) {
            clearUser();
            return;
        }

        const { data } = await api.get("/users/details");

        user.token = token;
        user.email = data.email;
        user.isAdmin = data.isAdmin;
    }

    // Throws the axios error on a failed login (401/404), so the page can show it.
    async function login(email, password) {
        const { data } = await api.post("/users/login", { email, password });

        localStorage.setItem("token", data.access);

        try {
            await getUserDetails(data.access);
        } catch (error) {
            clearUser();
            throw error;
        }
    }

    function logout() {
        clearUser();
    }

    // Runs once at startup: turns a saved token back into a logged-in user.
    function loadUser() {
        ready ??= (async () => {
            if (!user.token) return;

            try {
                await getUserDetails(user.token);
            } catch (error) {
                // The server rejected the token (expired or invalid): log out.
                // No response means the API is down: keep the token and try again next load.
                if (error.response) clearUser();
            }
        })();

        return ready;
    }

    return {
        user,
        isLoggedIn,
        getUserDetails,
        login,
        logout,
        loadUser,
    };
});
