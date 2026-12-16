<script setup>
    import { watch, ref } from "vue";
    import { Notyf } from "notyf";
    import heroBowl from "../assets/hero-bowl-light.jpg";
    import { useRouter } from "vue-router";
    import { useGlobalStore } from "../stores/global.js";
    import { api } from "../api.js";

    const notyf = new Notyf();
    const router = useRouter();

    const { getUserDetails, user } = useGlobalStore();

    const email = ref("");
    const password = ref("");
    const isEnabled = ref(false);
    const isSubmitting = ref(false);

    watch([email, password], (currentValue) => {
        isEnabled.value = currentValue.every((input) => input.trim() !== "");
    });

    async function handleSubmit() {
        if (isSubmitting.value) return;

        isSubmitting.value = true;

        try {
            const res = await api.post("/users/login", {
                email: email.value,
                password: password.value,
            });

            if (res.data.access) {
                localStorage.setItem("token", res.data.access);

                await getUserDetails(res.data.access);

                notyf.success("Irasshaimase!");

                email.value = "";
                password.value = "";

                router.push("/");
            }
        } catch (e) {
            console.error(e);

            localStorage.removeItem("token");
            user.token = null;
            user.email = null;
            user.isAdmin = null;

            if (e.response?.status === 401 || e.response?.status === 404) {
                notyf.error(e.response.data.message);
            } else {
                notyf.error("Login Failed.");
            }
        } finally {
            isSubmitting.value = false;
        }
    }
</script>

<template>
    <section class="cm-auth row">
        <div class="cm-auth-art col-12 col-md-6">
            <img class="img-fluid" :src="heroBowl" alt="" />
        </div>
        <div class="cm-auth-form col-12 col-md-6">
            <form @submit.prevent="handleSubmit">
                <h1 class="h-anton cm-auth-title my-5 text-center">Login</h1>

                <div class="mb-3">
                    <label for="userEmail" class="form-label"> Email address </label>

                    <input
                        id="userEmail"
                        v-model="email"
                        type="email"
                        class="form-control"
                        placeholder="Enter Email"
                        required
                    />
                </div>

                <div class="mb-3">
                    <label for="password" class="form-label"> Password </label>

                    <input
                        id="password"
                        v-model="password"
                        type="password"
                        class="form-control"
                        placeholder="Enter Password"
                        required
                    />
                </div>

                <button
                    type="submit"
                    class="btn btn-primary btn-block cm-auth-submit"
                    :disabled="!isEnabled || isSubmitting"
                >
                    {{ isSubmitting ? "Logging in..." : "Login" }}
                </button>
            </form>
            <p class="cm-auth-switch">
                Don't have an account yet?
                <RouterLink to="/register">Click here</RouterLink> to register.
            </p>
        </div>
    </section>
</template>
