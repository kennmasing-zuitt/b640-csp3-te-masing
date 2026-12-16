<script setup>
    import { computed, nextTick, onMounted, useTemplateRef, watch } from "vue";
    import ModalDialog from "./ModalDialog.vue";

    // Confirm before emptying the cart. `count` = total units in the cart; `busy` = request running.
    const props = defineProps({
        count: { type: Number, required: true },
        busy: { type: Boolean, default: false },
    });
    const emit = defineEmits(["close", "confirm"]);

    const keepButton = useTemplateRef("keepButton");
    const text = computed(() =>
        props.count === 1 ? "This removes 1 item." : `This removes all ${props.count} items.`,
    );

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
    <ModalDialog title="Clear your cart?" :busy="busy" @close="emit('close')">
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
                    Keep items
                </button>
                <button
                    type="button"
                    class="btn btn-primary"
                    :disabled="busy"
                    @click="emit('confirm')"
                >
                    Clear Cart
                </button>
            </div>
        </div>
    </ModalDialog>
</template>
