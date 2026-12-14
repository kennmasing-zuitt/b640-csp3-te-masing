<template>
    <div class="container my-5">
        <h1 class="text-center">Admin Dashboard</h1>
        <div class="text-center mb-4">
            <button class="btn btn-primary me-1" @click="showAddProduct = !showAddProduct">
                Add Product
            </button>
            <button class="btn btn-secondary" @click="showOrders">Orders</button>
        </div>
        <div v-if="showAddProduct" class="card p-3 mb-4">
            <h3 class="mb-3">Add Product</h3>
            <ProductForm
                v-model:sending="saving"
                @saved="onAdded"
                @cancel="showAddProduct = false"
            />
        </div>

        <div role="status">
            <SavedBanner v-if="notice" :text="notice" />
        </div>

        <ProductTable class="mt-4" :products="products" @update="openEdit" />

        <ModalDialog v-if="editing" title="Edit Product" :busy="saving" @close="closeEdit">
            <ProductForm
                v-model:sending="saving"
                :product="editing"
                @saved="onUpdated"
                @cancel="closeEdit"
            />
        </ModalDialog>
    </div>
</template>

<script setup>
    import { ref, onBeforeMount } from "vue";
    import { useRouter } from "vue-router";
    import { useGlobalStore } from "../stores/global";
    import ModalDialog from "../components/ModalDialog.vue";
    import ProductForm from "../components/ProductForm.vue";
    import ProductTable from "../components/ProductTable.vue";
    import SavedBanner from "../components/SavedBanner.vue";
    import { listAll } from "../lib/admin.js";
    import { notyf } from "../lib/notify.js";
    import { errorText } from "../lib/products.js";

    const router = useRouter();
    const { user } = useGlobalStore();

    const showAddProduct = ref(false);
    // The product open in the Edit Product pop-up; null when it is closed.
    const editing = ref(null);
    // A form request is running: the pop-up cannot be closed meanwhile.
    const saving = ref(false);
    const notice = ref("");

    const products = ref([]);

    async function getAllProducts() {
        try {
            products.value = await listAll();
        } catch (error) {
            notyf.error(errorText(error, "Failed to retrieve products."));
        }
    }

    async function onAdded() {
        showAddProduct.value = false;
        await getAllProducts();
    }

    function openEdit(product) {
        notice.value = "";
        editing.value = product;
    }

    function closeEdit() {
        if (!saving.value) editing.value = null;
    }

    async function onUpdated({ name }) {
        editing.value = null;
        notice.value = `${name} saved.`;
        await getAllProducts();
    }

    function showOrders() {
        router.push("/orders");
    }

    onBeforeMount(() => {
        if (!user.token || !user.isAdmin) {
            router.push("/products");
            return;
        }

        getAllProducts();
    });
</script>
