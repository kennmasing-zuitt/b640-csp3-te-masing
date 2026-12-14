<template>
    <div class="container my-5">

        <h1 class="text-center">Admin Dashboard</h1>
        <div class="text-center mb-4">
            <button class="btn btn-primary me-1" @click="showAddProduct = !showAddProduct">Add New Product</button>
            <button class="btn btn-success" @click="showUserOrders">Show User Orders
            </button>
        </div>
        <div v-if="showAddProduct" class="card p-3 mb-4">
            <h3 class="mb-3">Add Product</h3>
            <form @submit.prevent="handleSubmit">
                <div class="mb-3">
                    <label class="form-label">Product Name</label>
                    <input
                        type="text"
                        class="form-control"
                        v-model="name"
                        required
                    >
                </div>
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea
                        class="form-control"
                        v-model="description"
                        required
                    ></textarea>
                </div>

                <div class="mb-3">
                    <label class="form-label">Price</label>
                    <input
                        type="number"
                        class="form-control"
                        v-model.number="price"
                        min="0"
                        required
                    >
                </div>

                <button type="submit" class="btn btn-primary" :disabled="!isEnabled">
                 Add Product
                </button>

            </form>
        </div>

        <div class="table-responsive mt-4">
            <table class="table table-bordered table-striped">
                <thead class="table-dark">
                    <tr>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Availability</th>
                    </tr>
                </thead>

                <tbody>

                    <tr v-for="product in products" :key="product._id">
                        <td>{{ product.name }}</td>
                        <td>{{ product.description }}</td>
                        <td>{{ product.price }}</td>
                        <td>
                            <span v-if="product.isActive">
                                Available
                            </span>
                            <span v-else>
                                Unavailable
                            </span>
                        </td>
                    </tr>
                    <tr v-if="products.length === 0">
                        <td colspan="4" class="text-center">
                            No products found.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { ref, onBeforeMount, watch } from "vue";
import { Notyf } from "notyf";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global";
import { api } from "../api";

const notyf = new Notyf();
const router = useRouter();
const { user } = useGlobalStore();

const name = ref("");
const description = ref("");
const price = ref(0);

const isEnabled = ref(false);
const showAddProduct = ref(false);


const products = ref([]);

async function getallProducts() {
    try {
        const response = await api.get("/products/all", {
            headers: {
                Authorization: `Bearer ${user.token}`
            }
        });

        products.value = response.data;

    } catch (error) {
        notyf.error("Failed to retrieve products.");
    }
}

async function handleSubmit() {
    try {
        const response = await api.post(
            "/products/",
            {
                name: name.value,
                description: description.value,
                price: price.value
            },
            {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            }
        );

        if (
            response.status === 201 ||
            response.status === 200
        ) {
            notyf.success("Product added!");

            name.value = "";
            description.value = "";
            price.value = 0;

            showAddProduct.value = false;

            await getallProducts();
        }

    } catch (error) {
        notyf.error(
            error.response?.data?.message ||
            "Failed to add product."
        );
    }
}

function showUserOrders() {
    router.push("/orders");
}

watch(
    [name, description, price],
    () => {
        isEnabled.value =
            name.value.trim() !== "" &&
            description.value.trim() !== "" &&
            price.value >= 0;
    }
);

onBeforeMount(() => {
    if (!user.token || !user.isAdmin) {
        router.push("/");
        return;
    }

    getallProducts();
});
</script>
<!-- ACTIVITY SOLUTION END -->
