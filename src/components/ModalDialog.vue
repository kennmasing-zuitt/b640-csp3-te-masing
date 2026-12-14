<script setup>
    import { onBeforeUnmount, onMounted, ref, useId } from "vue";

    // A pop-up over a scrim: focus moves in, Tab stays inside, Esc closes, focus goes back to the
    // button that opened it, and the page behind does not scroll. `busy` blocks closing mid-request.
    const props = defineProps({
        title: { type: String, required: true },
        busy: { type: Boolean, default: false },
    });
    const emit = defineEmits(["close"]);

    const titleId = useId();
    const dialog = ref(null);
    const opener = document.activeElement;
    const FOCUSABLE = "button:not([disabled]), input, textarea, [href]";

    onMounted(() => {
        document.body.style.overflow = "hidden";
        dialog.value.querySelector("input, textarea")?.focus();
    });

    onBeforeUnmount(() => {
        document.body.style.overflow = "";
        if (opener?.isConnected) opener.focus();
    });

    function close() {
        if (!props.busy) emit("close");
    }

    function onKeydown(event) {
        if (event.key === "Escape") {
            event.stopPropagation();
            close();
            return;
        }

        if (event.key !== "Tab") return;

        const items = [...dialog.value.querySelectorAll(FOCUSABLE)];
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
</script>

<template>
    <div class="cm-modal-scrim">
        <div
            ref="dialog"
            class="cm-modal"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            @keydown="onKeydown"
        >
            <div class="cm-modal-head">
                <h2 :id="titleId" class="h-anton cm-modal-title">{{ title }}</h2>
                <button
                    class="cm-modal-close"
                    type="button"
                    aria-label="Close"
                    :disabled="busy"
                    @click="close"
                >
                    <i class="bi bi-x-lg" aria-hidden="true"></i>
                </button>
            </div>
            <slot></slot>
        </div>
    </div>
</template>
