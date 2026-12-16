<script setup>
    import { watch, ref, onMounted } from "vue";
    import { Notyf } from "notyf";
    import heroBowl from "../assets/hero-bowl-light.jpg";
    import { useRoute, useRouter } from "vue-router";
    import { useGlobalStore } from "../stores/global.js";
    import { api } from "../api.js";

    const notyf = new Notyf();
    const router = useRouter();
    const route = useRoute();

    const googleLoginUrl = `${api.defaults.baseURL}/users/google`;

    onMounted(() => {
        if (route.query.google === "failed") {
            notyf.error("Google login failed.");
            router.replace({ query: {} });
        }
    });

    const { getUserDetails, user } = useGlobalStore();

    const email = ref("");
    const password = ref("");
    const showPassword = ref(false);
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

                    <div class="cm-password">
                        <input
                            id="password"
                            v-model="password"
                            :type="showPassword ? 'text' : 'password'"
                            class="form-control"
                            placeholder="Enter Password"
                            autocomplete="current-password"
                            required
                        />
                        <button
                            type="button"
                            class="cm-password-toggle"
                            :aria-label="showPassword ? 'Hide password' : 'Show password'"
                            :aria-pressed="showPassword"
                            aria-controls="password"
                            @click="showPassword = !showPassword"
                        >
                            <i
                                :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
                                aria-hidden="true"
                            ></i>
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    class="btn btn-primary btn-block cm-auth-submit"
                    :disabled="!isEnabled || isSubmitting"
                >
                    {{ isSubmitting ? "Logging in..." : "Login" }}
                </button>
            </form>
            <p class="cm-auth-or"><span>or</span></p>
            <a class="btn btn-secondary cm-google" :href="googleLoginUrl">
                <svg class="cm-google-mark" viewBox="0 0 48 48" aria-hidden="true">
                    <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                </svg>
                <span>Continue with Google</span>
            </a>
            <p class="cm-auth-switch">
                Don't have an account yet?
                <RouterLink to="/register">Click here</RouterLink> to register.
            </p>
        </div>
    </section>
</template>
