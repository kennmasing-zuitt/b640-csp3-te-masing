<script setup>
    import { nextTick, onMounted, useTemplateRef, watch } from "vue";
    import ModalDialog from "./ModalDialog.vue";

    // A yes/no pop-up. `busy` = request running.
    const props = defineProps({
        title: { type: String, required: true },
        text: { type: String, required: true },
        cancelLabel: { type: String, default: "Cancel" },
        confirmLabel: { type: String, required: true },
        busy: { type: Boolean, default: false },
    });
    const emit = defineEmits(["close", "confirm"]);

    const keepButton = useTemplateRef("keepButton");

    // ModalDialog only focuses text fields; start on the safe choice.
    onMounted(() => keepButton.value?.focus());

    // Disabling the focused button drops focus to the page; after a failed request put it back.
    watch(
        () => props.busy,
        async (busy) => {
            if (busy) return;

            await nextTick();
            keepButton.value?.focus();
        },
    );
</script>

<template>
    <ModalDialog :title="title" :busy="busy" @close="emit('close')">
        <div :aria-busy="busy">
            <p class="cm-confirm-text">{{ text }}</p>
            <div class="cm-form-actions">
                <button
                    ref="keepButton"
                    type="button"
                    class="btn btn-secondary"
                    :disabled="busy"
                    @click="emit('close')"
                >
                    {{ cancelLabel }}
                </button>
                <button
                    type="button"
                    class="btn btn-primary"
                    :disabled="busy"
                    @click="emit('confirm')"
                >
                    {{ confirmLabel }}
                </button>
            </div>
        </div>
    </ModalDialog>
</template>
