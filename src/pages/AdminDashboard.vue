<template>
    <div class="cm-dashboard">
        <div class="cm-dashboard-head">
            <h1 class="h-anton cm-dashboard-title">Admin Dashboard</h1>
            <div class="cm-dashboard-actions">
                <button class="btn btn-primary" @click="showAddProduct = !showAddProduct">
                    Add Product
                </button>
                <button class="btn btn-secondary" @click="showOrders">Orders</button>
                <button class="btn btn-secondary" @click="showSetAdmin = true">Set as Admin</button>
            </div>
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
        <p v-if="actionError" class="error-banner" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            {{ actionError }}
        </p>

        <ProductTable
            class="mt-4"
            :products="products"
            :busy="busy"
            @update="openEdit"
            @disable="setActive($event, false)"
            @activate="setActive($event, true)"
        />

        <ModalDialog v-if="editing" title="Edit Product" :busy="saving" @close="closeEdit">
            <ProductForm
                v-model:sending="saving"
                :product="editing"
                @saved="onUpdated"
                @cancel="closeEdit"
            />
        </ModalDialog>

        <SetAdminDialog v-if="showSetAdmin" @close="showSetAdmin = false" />
    </div>
</template>

<script setup>
    import { nextTick, reactive, ref, onBeforeMount } from "vue";
    import { useRouter } from "vue-router";
    import { useGlobalStore } from "../stores/global";
    import ModalDialog from "../components/ModalDialog.vue";
    import ProductForm from "../components/ProductForm.vue";
    import ProductTable from "../components/ProductTable.vue";
    import SavedBanner from "../components/SavedBanner.vue";
    import SetAdminDialog from "../components/SetAdminDialog.vue";
    import { activateProduct, archiveProduct, listAll } from "../lib/admin.js";
    import { notyf } from "../lib/notify.js";
    import { errorText } from "../lib/products.js";

    const router = useRouter();
    const { user } = useGlobalStore();

    const showAddProduct = ref(false);
    const showSetAdmin = ref(false);
    // The product open in the Edit Product pop-up; null when it is closed.
    const editing = ref(null);
    // A form request is running: the pop-up cannot be closed meanwhile.
    const saving = ref(false);
    const notice = ref("");
    const actionError = ref("");
    // _id -> true while that row's Disable / Activate request runs (one request per row).
    const busy = reactive({});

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
        actionError.value = "";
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

    async function setActive(product, active) {
        if (busy[product._id]) return;

        busy[product._id] = true;
        notice.value = "";
        actionError.value = "";

        try {
            await (active ? activateProduct(product._id) : archiveProduct(product._id));
            notice.value = active
                ? `${product.name} is back in the shop.`
                : `${product.name} is hidden from the shop. Turn it back on any time.`;
            await getAllProducts();
        } catch (error) {
            actionError.value = errorText(
                error,
                `Couldn't ${active ? "activate" : "disable"} ${product.name}. Try again.`,
            );
            notyf.error(actionError.value);
        } finally {
            delete busy[product._id];
            // The disabled button lost focus: put it back on the row's button.
            await nextTick();
            document.getElementById(`status-button-${product._id}`)?.focus();
        }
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
