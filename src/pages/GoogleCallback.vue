<script setup>
    import { onMounted } from "vue";
    import { useRouter } from "vue-router";
    import { notyf } from "../lib/notify.js";
    import { useGlobalStore } from "../stores/global.js";

    const router = useRouter();

    const { getUserDetails, logout } = useGlobalStore();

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

            logout();

            router.replace("/login?google=failed");
        }
    });
</script>

<template>
    <section class="cm-signing-in" role="status">
        <div class="spinner-border text-primary" aria-hidden="true"></div>
        <p class="m-0">Signing you in…</p>
    </section>
</template>
