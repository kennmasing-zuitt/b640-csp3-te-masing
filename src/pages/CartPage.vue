<template>
    <div class="container my-5">
        <h1 class="text-center mb-4">Your Shopping Cart</h1>

        <div v-if="!cart || cart.cartItems.length === 0" class="text-center">
            <h2 class="h4">Nothing in the bowl yet</h2>
            <p>Your cart is empty.</p>
        </div>

        <div v-else>
            <table class="table table-bordered table-striped">
                <thead>
                    <tr>
                        <th>Product Name</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="item in cart.cartItems" :key="item.productId">
                        <td>{{ item.name }}</td>
                        <td>{{ formatPrice(item.price) }}</td>
                        <td>
                            <button
                                type="button"
                                class="btn btn-sm btn-outline-secondary"
                                aria-label="Decrease quantity"
                                :disabled="updating || item.quantity <= 1"
                                @click="changeQuantity(item, item.quantity - 1)"
                            >
                                −
                            </button>
                            <span class="mx-3">{{ item.quantity }}</span>
                            <button
                                type="button"
                                class="btn btn-sm btn-outline-secondary"
                                aria-label="Increase quantity"
                                :disabled="updating"
                                @click="changeQuantity(item, item.quantity + 1)"
                            >
                                +
                            </button>
                        </td>
                        <td>{{ formatPrice(item.subtotal) }}</td>
                    </tr>
                </tbody>
            </table>

            <div class="text-end mt-4">
                <h4>Total: {{ formatPrice(cart.totalPrice) }}</h4>
            </div>
        </div>
    </div>
</template>

<script setup>
    import { ref, onMounted } from "vue";
    import { api } from "../api.js";
    import { getProduct, errorText } from "../lib/products.js";
    import { updateCartQuantity } from "../lib/cart.js";
    import { formatPrice } from "../lib/money.js";
    import { notyf } from "../lib/notify.js";

    const cart = ref(null);
    const updating = ref(false);

    async function changeQuantity(item, newQuantity) {
        if (newQuantity < 1) {
            return;
        }

        updating.value = true;
        try {
            const { updatedCart } = await updateCartQuantity(item.productId, newQuantity);

            for (const row of cart.value.cartItems) {
                const saved = updatedCart.cartItems.find(
                    (cartItem) => cartItem.productId === row.productId,
                );

                if (saved) {
                    row.quantity = saved.quantity;
                    row.subtotal = saved.subtotal;
                }
            }
            cart.value.totalPrice = updatedCart.totalPrice;
        } catch (error) {
            notyf.error(errorText(error, "Couldn't update the quantity"));
        } finally {
            updating.value = false;
        }
    }

    async function getUserCart() {
        try {
            const response = await api.get("/cart/get-cart");
            const cartData = response.data.cart;
            const cartItemsWithNames = await Promise.all(
                cartData.cartItems.map(async (item) => {
                    try {
                        const product = await getProduct(item.productId);

                        return {
                            ...item,
                            name: product.name,
                            price: Number(product.price),
                        };
                    } catch (error) {
                        console.error("Error retrieving product:", error);

                        return {
                            ...item,
                            name: "Product unavailable",
                            price: item.subtotal / item.quantity,
                        };
                    }
                }),
            );

            cart.value = {
                ...cartData,
                cartItems: cartItemsWithNames,
            };
        } catch (error) {
            if (error.response?.status !== 404) {
                notyf.error(errorText(error, "Couldn't load your cart"));
            }
        }
    }

    onMounted(() => {
        getUserCart();
    });
</script>
