<script setup>
    import { onMounted } from "vue";
    import { useRouter } from "vue-router";
    import { notyf } from "../lib/notify.js";
    import { useGlobalStore } from "../stores/global.js";

    const router = useRouter();

    const { getUserDetails, user } = useGlobalStore();

    onMounted(async () => {
        const token = new URLSearchParams(window.location.hash.slice(1)).get("token");

        history.replaceState(history.state, "", window.location.pathname);

        try {
            if (!token) throw new Error("No token in the Google callback.");

            localStorage.setItem("token", token);

            await getUserDetails(token);

            notyf.success("Irasshaimase!");

            router.replace("/");
        } catch (e) {
            console.error(e);

            localStorage.removeItem("token");
            user.token = null;
            user.email = null;
            user.isAdmin = null;

            router.replace("/login?google=failed");
        }
    });
</script>

<template>
    <section class="cm-auth row">
        <p class="text-center my-5" role="status">Signing you in…</p>
    </section>
</template>
