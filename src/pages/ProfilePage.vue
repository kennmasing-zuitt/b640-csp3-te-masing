<script setup>
    import { computed, ref, useId } from "vue";
    import ErrorBanner from "../components/ErrorBanner.vue";
    import { useLoad } from "../lib/load.js";
    import { notyf } from "../lib/notify.js";
    import { getDetails, updatePassword } from "../lib/users.js";

    const MIN_LENGTH = 8;

    const prefix = useId();
    const user = useLoad(null, getDetails, "Couldn't load your details. Try again.");

    const newPassword = ref("");
    const confirmPassword = ref("");
    const sending = ref(false);
    const formError = ref("");

    const details = computed(() => [
        { label: "Name", value: `${user.data.firstName ?? ""} ${user.data.lastName ?? ""}`.trim() },
        { label: "Email", value: user.data.email },
        { label: "Mobile number", value: user.data.mobileNo },
        { label: "Role", value: user.data.isAdmin ? "Admin" : "Shopper" },
    ]);

    // The reason shows as soon as the field has something in it.
    const newError = computed(() =>
        newPassword.value && newPassword.value.length < MIN_LENGTH
            ? `Use at least ${MIN_LENGTH} characters.`
            : "",
    );
    const confirmError = computed(() =>
        confirmPassword.value && confirmPassword.value !== newPassword.value
            ? "The two passwords don't match."
            : "",
    );
    const isValid = computed(
        () => newPassword.value.length >= MIN_LENGTH && confirmPassword.value === newPassword.value,
    );

    async function submit() {
        if (!isValid.value || sending.value) return;

        sending.value = true;
        formError.value = "";

        try {
            const data = await updatePassword(newPassword.value);

            notyf.success(data.message);
            newPassword.value = "";
            confirmPassword.value = "";
        } catch (err) {
            const data = err.response?.data;

            formError.value =
                err.response?.status === 400 && typeof data?.message === "string"
                    ? data.message
                    : "Couldn't change your password. Try again.";
        } finally {
            sending.value = false;
        }
    }
</script>

<template>
    <section class="cm-profile-page" :aria-busy="user.loading">
        <h1 class="h-anton cm-orders-title">Profile</h1>
        <ErrorBanner v-if="user.error" :text="user.error" />
        <div v-else-if="user.data" class="cm-profile-grid">
            <div class="cm-card cm-profile-card">
                <h2 class="h-anton cm-profile-subtitle">Your details</h2>
                <dl class="cm-profile-list">
                    <div v-for="item in details" :key="item.label" class="cm-profile-item">
                        <dt class="label">{{ item.label }}</dt>
                        <dd>{{ item.value }}</dd>
                    </div>
                </dl>
            </div>
            <form
                class="cm-card cm-profile-card"
                novalidate
                :aria-busy="sending"
                @submit.prevent="submit"
            >
                <h2 class="h-anton cm-profile-subtitle">Change password</h2>
                <div class="cm-field">
                    <label class="label" :for="`${prefix}-new`">New password</label>
                    <input
                        :id="`${prefix}-new`"
                        v-model="newPassword"
                        type="password"
                        autocomplete="new-password"
                        :aria-invalid="newError ? 'true' : undefined"
                        :aria-describedby="`${prefix}-new-note`"
                    />
                    <p
                        :id="`${prefix}-new-note`"
                        :class="newError ? 'cm-field-error' : 'cm-field-hint'"
                    >
                        {{ newError || `At least ${MIN_LENGTH} characters.` }}
                    </p>
                </div>
                <div class="cm-field">
                    <label class="label" :for="`${prefix}-confirm`">Confirm new password</label>
                    <input
                        :id="`${prefix}-confirm`"
                        v-model="confirmPassword"
                        type="password"
                        autocomplete="new-password"
                        :aria-invalid="confirmError ? 'true' : undefined"
                        :aria-describedby="confirmError ? `${prefix}-confirm-note` : undefined"
                    />
                    <p v-if="confirmError" :id="`${prefix}-confirm-note`" class="cm-field-error">
                        {{ confirmError }}
                    </p>
                </div>
                <ErrorBanner v-if="formError" :text="formError" />
                <button
                    type="submit"
                    class="btn btn-primary cm-auth-submit"
                    :disabled="!isValid || sending"
                >
                    Change password
                </button>
            </form>
        </div>
    </section>
</template>
