<script setup>
    import { computed, ref, useId } from "vue";
    import { createProduct, updateProduct } from "../lib/admin.js";
    import { notyf } from "../lib/notify.js";
    import { errorText } from "../lib/products.js";

    // One form for Add (no product) and Update (the product being edited).
    const props = defineProps({
        product: { type: Object, default: null },
    });
    const emit = defineEmits(["saved", "cancel"]);
    // The page reads this to keep the form open while a request is running.
    const sending = defineModel("sending", { type: Boolean, default: false });

    const id = useId();
    const name = ref(props.product?.name ?? "");
    const description = ref(props.product?.description ?? "");
    const price = ref(props.product?.price ?? 0);
    const formError = ref("");

    // v-model.number gives "" for an empty box, so check the type, not just >= 0.
    const isValid = computed(
        () =>
            name.value.trim() !== "" &&
            description.value.trim() !== "" &&
            typeof price.value === "number" &&
            Number.isFinite(price.value) &&
            price.value >= 0,
    );

    async function handleSubmit() {
        if (sending.value || !isValid.value) return;

        const payload = {
            name: name.value.trim(),
            description: description.value.trim(),
            price: price.value,
        };
        const adding = !props.product;
        let saved = false;

        formError.value = "";
        sending.value = true;

        try {
            if (adding) {
                await createProduct(payload);
            } else {
                await updateProduct(props.product._id, payload);
            }
            saved = true;
        } catch (error) {
            formError.value = errorText(
                error,
                adding ? "Failed to add product." : "Failed to update product.",
            );
            notyf.error(formError.value);
        } finally {
            sending.value = false;
        }

        if (saved) {
            notyf.success(adding ? "Product added!" : "Product updated!");
            emit("saved", { name: payload.name });
        }
    }
</script>

<template>
    <form :aria-busy="sending" @submit.prevent="handleSubmit">
        <div class="mb-3">
            <label class="form-label" :for="`${id}-name`">Product Name</label>
            <input :id="`${id}-name`" v-model="name" type="text" class="form-control" required />
        </div>
        <div class="mb-3">
            <label class="form-label" :for="`${id}-description`">Description</label>
            <textarea
                :id="`${id}-description`"
                v-model="description"
                class="form-control"
                required
            ></textarea>
        </div>
        <div class="mb-3">
            <label class="form-label" :for="`${id}-price`">Price</label>
            <input
                :id="`${id}-price`"
                v-model.number="price"
                type="number"
                class="form-control"
                min="0"
                step="any"
                required
            />
        </div>
        <p v-if="formError" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ formError }}
        </p>
        <div class="cm-form-actions">
            <button
                type="button"
                class="btn btn-secondary"
                :disabled="sending"
                @click="emit('cancel')"
            >
                Cancel
            </button>
            <button type="submit" class="btn btn-primary" :disabled="!isValid || sending">
                {{ product ? "Save changes" : "Add Product" }}
            </button>
        </div>
    </form>
</template>
