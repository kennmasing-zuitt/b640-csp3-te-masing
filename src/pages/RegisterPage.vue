<script setup>
    import { watch, ref } from "vue";
    import { Notyf } from "notyf";
    import heroBowl from "../assets/hero-bowl-light.jpg";
    import { useRouter } from "vue-router";
    import { api } from "../api.js";

    const router = useRouter();
    const notyf = new Notyf();

    const firstName = ref("");
    const lastName = ref("");
    const email = ref("");
    const mobileNumber = ref("");
    const password = ref("");
    const showPassword = ref(false);
    const errorMessage = ref("");

    const isEnabled = ref(false);
    const isSubmitting = ref(false);

    watch([firstName, lastName, email, mobileNumber, password], (currentValue) => {
        isEnabled.value =
            currentValue.every((input) => input.trim() !== "") &&
            mobileNumber.value.length === 11 &&
            password.value.length >= 8;
    });

    async function handleSubmit() {
        errorMessage.value = "";

        if (password.value.length < 8) {
            notyf.error("Password must be at least 8 characters.");
            return;
        }

        if (mobileNumber.value.length !== 11) {
            notyf.error("Mobile number must be 11 digits.");
            return;
        }

        if (isSubmitting.value) return;

        isSubmitting.value = true;

        try {
            const response = await api.post("/users/register", {
                firstName: firstName.value,
                lastName: lastName.value,
                email: email.value,
                mobileNo: mobileNumber.value,
                password: password.value,
            });

            if (response.status === 201) {
                notyf.success(response.data.message);

                firstName.value = "";
                lastName.value = "";
                email.value = "";
                mobileNumber.value = "";
                password.value = "";
                showPassword.value = false;

                router.push("/login");
            }
        } catch (e) {
            console.error(e);

            if (e.response) {
                errorMessage.value = e.response.data.message || "Registration Failed.";
                notyf.error(errorMessage.value);
            } else {
                errorMessage.value = "Unable to connect to the server.";
                notyf.error(errorMessage.value);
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
                <h1 class="h-anton cm-auth-title my-5 text-center">Register</h1>
                <p class="cm-auth-lead mb-4">Create an account.</p>

                <div class="mb-3">
                    <label for="registerFirstName" class="form-label"> First Name </label>
                    <input
                        id="registerFirstName"
                        v-model.trim="firstName"
                        type="text"
                        class="form-control"
                        placeholder="Enter First Name"
                        required
                    />
                </div>

                <div class="mb-3">
                    <label for="registerLastName" class="form-label"> Last Name </label>
                    <input
                        id="registerLastName"
                        v-model.trim="lastName"
                        type="text"
                        class="form-control"
                        placeholder="Enter Last Name"
                        required
                    />
                </div>

                <div class="mb-3">
                    <label for="registerEmail" class="form-label"> Email </label>
                    <input
                        id="registerEmail"
                        v-model.trim="email"
                        type="email"
                        class="form-control"
                        placeholder="Enter Email"
                        required
                    />
                </div>

                <div class="mb-3">
                    <label for="registerMobileNumber" class="form-label"> Mobile Number </label>
                    <input
                        id="registerMobileNumber"
                        v-model="mobileNumber"
                        type="tel"
                        class="form-control"
                        placeholder="Enter 11-digit Mobile Number"
                        maxlength="11"
                        pattern="[0-9]{11}"
                        required
                    />
                </div>

                <div class="mb-3">
                    <label for="registerPassword" class="form-label"> Password </label>
                    <div class="cm-password">
                        <input
                            id="registerPassword"
                            v-model="password"
                            :type="showPassword ? 'text' : 'password'"
                            class="form-control"
                            placeholder="Enter Password (minimum 8 characters)"
                            minlength="8"
                            autocomplete="new-password"
                            required
                        />
                        <button
                            type="button"
                            class="cm-password-toggle"
                            :aria-label="showPassword ? 'Hide password' : 'Show password'"
                            :aria-pressed="showPassword"
                            aria-controls="registerPassword"
                            @click="showPassword = !showPassword"
                        >
                            <i
                                :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
                                aria-hidden="true"
                            ></i>
                        </button>
                    </div>
                </div>

                <div v-if="errorMessage" class="error-banner mb-3" role="alert">
                    <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                    <span>{{ errorMessage }}</span>
                </div>

                <button
                    type="submit"
                    class="btn btn-primary btn-block cm-auth-submit"
                    :disabled="!isEnabled || isSubmitting"
                >
                    {{ isSubmitting ? "Registering..." : "Register" }}
                </button>
            </form>
            <p class="cm-auth-switch">
                Already have an account?
                <RouterLink to="/login">Click here</RouterLink> to log in.
            </p>
        </div>
    </section>
</template>
