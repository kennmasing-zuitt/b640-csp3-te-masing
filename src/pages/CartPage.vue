<template>
    <section class="cm-cart-page">
        <div class="cm-cart-head">
            <h1 class="h-anton cm-cart-title">Your Shopping Cart</h1>
            <RouterLink class="label cm-back" to="/products">
                <span aria-hidden="true">←</span> Keep shopping
            </RouterLink>
        </div>

        <div v-if="!cart || cart.cartItems.length === 0" class="cm-cart-empty">
            <h2 class="h4">Nothing in the bowl yet</h2>
            <p>Your cart is empty.</p>
        </div>

        <template v-else>
            <ul class="cm-cart-list">
                <li v-for="item in cart.cartItems" :key="item.productId" class="cm-cart-row">
                    <span class="cm-product-well cm-cart-well"><TinImage :name="item.name" /></span>
                    <div class="cm-cart-info">
                        <h2 class="h-anton cm-cart-name">{{ item.name }}</h2>
                        <p class="cm-cart-each">{{ formatPrice(item.price) }} each</p>
                    </div>
                    <QuantityStepper
                        class="cm-cart-qty"
                        :name="item.name"
                        :disabled="updating"
                        :model-value="item.quantity"
                        @update:model-value="changeQuantity(item, $event)"
                    />
                    <p class="cm-cart-subtotal">{{ formatPrice(item.subtotal) }}</p>
                    <div>
                        <button @click="removeItem(item)" :disabled="updating">Delete</button>
                    </div>
                </li>
            </ul>

            <p class="cm-cart-total">
                Total: <span class="cm-cart-total-amount">{{ formatPrice(cart.totalPrice) }}</span>
            </p>
            <button @click="clearCart">Clear</button>
        </template>
    </section>
</template>

<script setup>
    import { ref, onMounted } from "vue";
    import { RouterLink } from "vue-router";
    import { api } from "../api.js";
    import QuantityStepper from "../components/QuantityStepper.vue";
    import TinImage from "../components/TinImage.vue";
    import { getProduct, errorText } from "../lib/products.js";
    import { updateCartQuantity } from "../lib/cart.js";
    import { useCartStore } from "../stores/cart.js";
    import { formatPrice } from "../lib/money.js";
    import { notyf } from "../lib/notify.js";

    const cartStore = useCartStore();

    const cart = ref(null);
    const updating = ref(false);

    async function changeQuantity(item, newQuantity) {
        if (newQuantity < 1) {
            return;
        }

        updating.value = true;
        try {
            const { updatedCart } = await updateCartQuantity(item.productId, newQuantity);

            cartStore.setFromCart(updatedCart);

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

        async function clearCart() {
        try {
            updating.value = true;

            const response = await api.put("/cart/clear-cart");

            cart.value = {
                ...cart.value,
                cartItems: [],
                totalPrice: 0,
            };
            cartStore.setFromCart(cart.value);
            localStorage.removeItem("cart");

            notyf.success("Cart cleared successfully!");

        } catch (error) {
            notyf.error(errorText(error, "Couldn't clear your cart"));
        } finally {
            updating.value = false;
        }
    }

    async function removeItem(item) {
                    if (updating.value) return;

                    try {
                        updating.value = true;

                        const response = await api.patch(
                            `/cart/${item.productId}/remove-from-cart`
                        );

                        const updatedCart = response.data.updatedCart;

                        cart.value = {
                            ...cart.value,
                            cartItems: cart.value.cartItems.filter(
                                (row) => row.productId !== item.productId
                            ),
                            totalPrice: updatedCart.totalPrice,
                        };

                        cartStore.setFromCart(updatedCart);

                        notyf.success("Item removed successfully!");

                    } catch (error) {
                        console.error("Remove item error:", error);

                        notyf.error(
                            errorText(error, "Couldn't remove item")
                        );
                    } finally {
                        updating.value = false;
                    }
            }

    async function getUserCart() {
        try {
            const response = await api.get("/cart/get-cart");
            const cartData = response.data.cart;

            cartStore.setFromCart(cartData);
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
