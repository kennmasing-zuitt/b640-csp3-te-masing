<script setup>
    import { computed, nextTick, onMounted, ref, useId, useTemplateRef } from "vue";
    import { listOrders } from "../lib/admin.js";
    import { notyf } from "../lib/notify.js";
    import { errorText } from "../lib/products.js";
    import { setAsAdmin } from "../lib/users.js";
    import ModalDialog from "./ModalDialog.vue";

    // Two steps: choose a user (ids found in all orders, or "Other user ID…"), then confirm.
    const OTHER = "__other__";

    const emit = defineEmits(["close"]);

    const prefix = useId();
    const select = useTemplateRef("select");
    const otherInput = useTemplateRef("otherInput");
    const cancelButton = useTemplateRef("cancelButton");
    const choice = ref("");
    const otherId = ref("");
    const knownIds = ref([]);
    const loading = ref(true);
    const loadFailed = ref(false);
    const confirming = ref(false);
    const sending = ref(false);
    const error = ref("");
    const info = ref("");

    const other = computed(() => choice.value === OTHER);
    const id = computed(() => (other.value ? otherId.value.trim() : choice.value));
    const listNote = computed(() => {
        if (loading.value) return "";
        if (loadFailed.value) return "Couldn't load users. You can still enter an ID.";
        return knownIds.value.length ? "" : "No users with orders yet.";
    });

    onMounted(async () => {
        try {
            const orders = await listOrders();
            const time = (order) => new Date(order.orderedOn).getTime() || 0;
            const newestFirst = [...orders].sort((a, b) => time(b) - time(a));

            knownIds.value = [...new Set(newestFirst.map((order) => order.userId))].filter(Boolean);
        } catch {
            loadFailed.value = true;
        } finally {
            loading.value = false;
        }

        await nextTick();
        // The pop-up has no text field to focus yet; keep focus where the user already put it.
        if (!select.value?.closest(".cm-modal")?.contains(document.activeElement)) {
            select.value?.focus();
        }
    });

    function typing() {
        error.value = "";
        info.value = "";
    }

    async function picked() {
        typing();
        if (!other.value) return;

        await nextTick();
        otherInput.value?.focus();
    }

    async function askToConfirm() {
        if (!id.value || sending.value) return;

        typing();
        confirming.value = true;
        await nextTick();
        cancelButton.value?.focus();
    }

    async function backToForm() {
        confirming.value = false;
        await nextTick();
        (other.value ? otherInput.value : select.value)?.focus();
    }

    async function confirm() {
        if (sending.value) return;

        sending.value = true;
        error.value = "";
        info.value = "";

        try {
            const { message, name } = await setAsAdmin(id.value);

            if (message === "User is already an admin") {
                info.value = name ? `${name} is already an admin.` : message;
            } else {
                notyf.success(name ? `${name} is now an admin.` : message);
                emit("close");
                return;
            }
        } catch (err) {
            error.value = errorText(err, "Couldn't set the user as admin. Try again.");
        } finally {
            sending.value = false;
        }

        await backToForm();
    }
</script>

<template>
    <ModalDialog title="Set as Admin" :busy="sending" @close="emit('close')">
        <form v-if="!confirming" :aria-busy="sending || loading" @submit.prevent="askToConfirm">
            <div class="cm-field">
                <label class="label" :for="`${prefix}-user`">User</label>
                <div class="cm-select">
                    <select
                        :id="`${prefix}-user`"
                        ref="select"
                        v-model="choice"
                        :disabled="loading"
                        :aria-describedby="listNote ? `${prefix}-note` : undefined"
                        @change="picked"
                    >
                        <option v-if="loading" value="" disabled>Loading users…</option>
                        <template v-else>
                            <option value="" disabled>Choose a user</option>
                            <option v-for="known in knownIds" :key="known" :value="known">
                                {{ known }}
                            </option>
                            <option :value="OTHER">Other user ID…</option>
                        </template>
                    </select>
                    <i class="bi bi-chevron-down" aria-hidden="true"></i>
                </div>
                <p v-if="listNote" :id="`${prefix}-note`" class="cm-field-hint">{{ listNote }}</p>
            </div>
            <div v-if="other" class="cm-field">
                <label class="label" :for="`${prefix}-id`">User ID</label>
                <input
                    :id="`${prefix}-id`"
                    ref="otherInput"
                    v-model="otherId"
                    type="text"
                    autocomplete="off"
                    @input="typing"
                />
            </div>
            <p v-if="info" class="cm-note" role="status">
                <i class="bi bi-info-circle" aria-hidden="true"></i>
                {{ info }}
            </p>
            <p v-if="error" class="error-banner" role="alert">
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                {{ error }}
            </p>
            <div class="cm-form-actions">
                <button type="button" class="btn btn-secondary" @click="emit('close')">
                    Cancel
                </button>
                <button type="submit" class="btn btn-primary" :disabled="!id">Set as Admin</button>
            </div>
        </form>
        <div v-else :aria-busy="sending">
            <p class="cm-confirm-text">Make user {{ id }} an admin? This can't be undone here.</p>
            <div class="cm-form-actions">
                <button
                    ref="cancelButton"
                    type="button"
                    class="btn btn-secondary"
                    :disabled="sending"
                    @click="backToForm"
                >
                    Cancel
                </button>
                <button type="button" class="btn btn-primary" :disabled="sending" @click="confirm">
                    Confirm
                </button>
            </div>
        </div>
    </ModalDialog>
</template>
