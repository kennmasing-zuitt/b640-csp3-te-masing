<script setup>
    import { useId } from "vue";

    // Pill stepper in the pika-cha style: − value + in one rounded field. "Quantity" is for screen readers only.
    // disabled: blocks both buttons (e.g. while the cart saves). name: buttons read "… quantity of <name>".
    const model = defineModel({ type: Number, default: 1 });
    const props = defineProps({
        disabled: { type: Boolean, default: false },
        name: { type: String, default: "" },
    });
    const labelId = useId();
    const suffix = () => (props.name ? ` of ${props.name}` : "");

    function increment() {
        model.value++;
    }

    function decrement() {
        model.value--;
    }
</script>

<template>
    <div class="cm-qty-field">
        <span :id="labelId" class="visually-hidden">Quantity</span>
        <div class="cm-qty" role="group" :aria-labelledby="labelId">
            <button
                type="button"
                class="cm-qty-btn"
                :aria-label="`Decrease quantity${suffix()}`"
                :disabled="disabled || model <= 1"
                @click="decrement"
            >
                <i class="bi bi-dash" aria-hidden="true"></i>
            </button>
            <span class="cm-qty-value" aria-live="polite">{{ model }}</span>
            <button
                type="button"
                class="cm-qty-btn"
                :aria-label="`Increase quantity${suffix()}`"
                :disabled="disabled || model >= 5"
                @click="increment"
            >
                <i class="bi bi-plus" aria-hidden="true"></i>
            </button>
        </div>
    </div>
</template>
