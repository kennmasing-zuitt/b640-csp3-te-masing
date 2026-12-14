
import { defineStore } from "pinia";
import { reactive } from "vue";
import { api } from "../api.js";

export const useGlobalStore = defineStore("global", () => {
    let user = reactive({
        token: localStorage.getItem("token"),
        email: null,
        isAdmin: null,
    });

    async function getUserDetails(token) {
        if (!token) {
            user.token = null;
            user.email = null;
            user.isAdmin = null;
            return;
        }

        user.token = token;

        try {
            const response = await api.get("/users/details", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            user.email = response.data.email;
            user.isAdmin = response.data.isAdmin;

        } catch (error) {
            console.error("Failed to get user details:", error);
            user.email = null;
            user.isAdmin = null;
        }
    }

    return {
        user,
        getUserDetails,
    };
});
