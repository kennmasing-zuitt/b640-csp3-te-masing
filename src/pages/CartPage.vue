
<template>
    <div class="container my-5">
        <h1 class="text-center mb-4">Your Shopping Cart</h1>

        <div v-if="!cart || cart.cartItems.length === 0">
            <p class="text-center">Your cart is empty.</p>
        </div>

        <div v-else>
            <table class="table table-bordered table-striped">
                <thead class="table-dark">
                    <tr>
                        <th>Product Name</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>

                <tbody>
                    <tr
                        v-for="item in cart.cartItems"
                        :key="item.productId"
                    >
                        <td>{{ item.name }}</td>
                        <td>₱{{ item.price }}</td>
                        <td>
                            <span class="mx-3">{{ item.quantity }}</span>
                            <button @click="increment(item)">+</button>
                            <button @click="decrement(item)">−</button>
                        </td>
                        <td>₱{{ item.subtotal }}</td>
                    </tr>
                </tbody>
            </table>

            <div class="text-end mt-4">
                <h4>Total: ₱{{ cart.totalPrice }}</h4>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "../api.js";
import { getProduct } from "../lib/products.js";

const cart = ref(null);

function updateSubtotal(item) {
    item.subtotal = item.price * item.quantity;

    cart.value.totalPrice = cart.value.cartItems.reduce(
        (total, cartItem) => total + cartItem.subtotal,
        0
    );
}

function increment(item) {
    item.quantity++;
    updateSubtotal(item);
}

function decrement(item) {
    if (item.quantity > 1) {
        item.quantity--;
        updateSubtotal(item);
    }
}

async function getUserCart() {
    try {
        const response = await api.get("/cart/get-cart");
        const cartData = response.data.cart
        const cartItemsWithNames = await Promise.all(
            cartData.cartItems.map(async (item) => {
                try {
                    const product = await getProduct(item.productId);

                    return {
                        ...item,
                        name: product.name,
                        price: Number(product.price),
                        subtotal: Number(product.price) * Number(item.quantity)
                    };

                } catch (error) {
                    console.error("Error retrieving product:", error);

                    return {
                        ...item,
                        name: "Product unavailable",
                        price: 0
                    };
                }
            })
        );

                cart.value = {
                    ...cartData,
                    cartItems: cartItemsWithNames
                };

            } catch (error) {
                console.error(
                    "Error retrieving cart:",
                    error.response?.data || error
                );
            }
        }

onMounted(() => {
    getUserCart();
});
</script>
