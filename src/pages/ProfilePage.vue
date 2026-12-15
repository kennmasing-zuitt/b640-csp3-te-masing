<script setup>
    import { computed, onMounted, ref, useId } from "vue";
    import { notyf } from "../lib/notify.js";
    import { errorText } from "../lib/products.js";
    import { getDetails, updatePassword } from "../lib/users.js";

    const MIN_LENGTH = 8;

    const prefix = useId();
    const user = ref(null);
    const loading = ref(true);
    const loadError = ref("");

    const newPassword = ref("");
    const confirmPassword = ref("");
    const sending = ref(false);
    const formError = ref("");

    onMounted(async () => {
        try {
            user.value = await getDetails();
        } catch (err) {
            loadError.value = errorText(err, "Couldn't load your details. Try again.");
        } finally {
            loading.value = false;
        }
    });

    const details = computed(() => [
        {
            label: "Name",
            value: `${user.value.firstName ?? ""} ${user.value.lastName ?? ""}`.trim(),
        },
        { label: "Email", value: user.value.email },
        { label: "Mobile number", value: user.value.mobileNo },
        { label: "Role", value: user.value.isAdmin ? "Admin" : "Shopper" },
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
    <section class="cm-profile-page" :aria-busy="loading">
        <h1 class="h-anton cm-orders-title">Profile</h1>
        <p v-if="loadError" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ loadError }}
        </p>
        <div v-else-if="user" class="cm-profile-grid">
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
                <p v-if="formError" class="error-banner" role="alert">
                    <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                    {{ formError }}
                </p>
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
