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
            <form @submit.prevent="handleSubmit">
                <div class="mb-3">
                    <label class="form-label">Product Name</label>
                    <input v-model="name" type="text" class="form-control" required />
                </div>
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea v-model="description" class="form-control" required></textarea>
                </div>

                <div class="mb-3">
                    <label class="form-label">Price</label>
                    <input
                        v-model.number="price"
                        type="number"
                        class="form-control"
                        min="0"
                        required
                    />
                </div>

                <button type="submit" class="btn btn-primary" :disabled="!isEnabled">
                    Add Product
                </button>
                <p v-if="formError" class="error-banner" role="alert">
                    <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                    {{ formError }}
                </p>
            </form>
        </div>

        <ProductTable class="mt-4" :products="products" />
    </div>
</template>

<script setup>
    import { ref, onBeforeMount, watch } from "vue";
    import { Notyf } from "notyf";
    import { useRouter } from "vue-router";
    import { useGlobalStore } from "../stores/global";
    import { api } from "../api";
    import ProductTable from "../components/ProductTable.vue";

    const notyf = new Notyf();
    const router = useRouter();
    const { user } = useGlobalStore();

    const name = ref("");
    const description = ref("");
    const price = ref(0);
    const formError = ref("");

    const isEnabled = ref(false);
    const showAddProduct = ref(false);

    const products = ref([]);

    async function getallProducts() {
        try {
            const response = await api.get("/products/all", {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            });

            products.value = response.data;
        } catch (error) {
            notyf.error(error.response?.data?.error || "Failed to retrieve products.");
        }
    }

    async function handleSubmit() {
        formError.value = "";
        try {
            const response = await api.post(
                "/products/",
                {
                    name: name.value,
                    description: description.value,
                    price: price.value,
                },
                {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                },
            );

            if (response.status === 201 || response.status === 200) {
                notyf.success("Product added!");

                name.value = "";
                description.value = "";
                price.value = 0;

                showAddProduct.value = false;

                await getallProducts();
                formError.value = "";
            }
        } catch (error) {
            formError.value = error.response?.data?.error || "Failed to add product.";
            notyf.error(formError.value);
        }
    }

    function showOrders() {
        router.push("/orders");
    }

    watch([name, description, price], () => {
        isEnabled.value =
            name.value.trim() !== "" && description.value.trim() !== "" && price.value >= 0;
    });

    onBeforeMount(() => {
        if (!user.token || !user.isAdmin) {
            router.push("/products");
            return;
        }

        getallProducts();
    });
</script>
