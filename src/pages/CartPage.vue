<template>
    <section class="cm-cart-page">
        <div class="cm-cart-head">
            <h1 class="h-anton cm-cart-title">Your Shopping Cart</h1>
            <RouterLink v-if="!isEmpty" class="label cm-back" to="/products">
                <span aria-hidden="true">←</span> Keep shopping
            </RouterLink>
        </div>

        <div v-if="isEmpty" v-show="loaded" class="cm-cart-empty">
            <img class="cm-cart-empty-bowl" :src="emptyBowl" alt="" />
            <h2 class="h-anton cm-cart-empty-title">Nothing in the bowl yet</h2>
            <p class="cm-cart-empty-text">Your cart is empty.</p>
            <RouterLink ref="keepShopping" class="btn btn-primary" to="/products">
                Keep shopping
            </RouterLink>
        </div>

        <template v-else>
            <div class="cm-cart-layout">
                <div class="cm-cart-main">
                    <ul ref="list" class="cm-cart-list">
                        <li
                            v-for="item in cart.cartItems"
                            :key="item.productId"
                            class="cm-cart-row"
                        >
                            <span class="cm-product-well cm-cart-well"
                                ><TinImage :name="item.name"
                            /></span>
                            <div class="cm-cart-info">
                                <h2 :id="nameId(item)" class="h-anton cm-cart-name">
                                    {{ item.name }}
                                </h2>
                                <p class="cm-cart-each">{{ formatPrice(item.price) }} each</p>
                            </div>
                            <QuantityStepper
                                class="cm-cart-qty"
                                :name="item.name"
                                :disabled="locked"
                                :model-value="item.quantity"
                                @update:model-value="changeQuantity(item, $event)"
                            />
                            <p class="cm-cart-subtotal">{{ formatPrice(item.subtotal) }}</p>
                            <button
                                type="button"
                                class="label cm-text-button cm-cart-remove"
                                :aria-describedby="nameId(item)"
                                :disabled="locked"
                                @click="removeItem(item)"
                            >
                                <i class="bi bi-bag-x" aria-hidden="true"></i>
                                <span>Remove</span>
                            </button>
                        </li>
                    </ul>
                </div>
                <OrderSummary
                    :count="cartStore.count"
                    :total="cart.totalPrice"
                    :busy="locked"
                    :checking-out="checkingOut"
                    @clear="showClear = true"
                    @checkout="checkOut"
                />
            </div>
        </template>

        <ClearCartDialog
            v-if="showClear"
            :count="cartStore.count"
            :busy="updating"
            @close="showClear = false"
            @confirm="confirmClear"
        />
    </section>
</template>

<script setup>
    import { ref, computed, nextTick, onMounted, useId, useTemplateRef } from "vue";
    import { RouterLink, useRouter } from "vue-router";
    import { api } from "../api.js";
    import ClearCartDialog from "../components/ClearCartDialog.vue";
    import OrderSummary from "../components/OrderSummary.vue";
    import QuantityStepper from "../components/QuantityStepper.vue";
    import TinImage from "../components/TinImage.vue";
    import { getProduct, errorText } from "../lib/products.js";
    import { checkout, clearCart, removeFromCart, updateCartQuantity } from "../lib/cart.js";
    import { useCartStore } from "../stores/cart.js";
    import { formatPrice } from "../lib/money.js";
    import { notyf } from "../lib/notify.js";
    import emptyBowl from "../assets/empty-bowl.jpg";

    const cartStore = useCartStore();

    const cart = ref(null);
    const router = useRouter();
    const updating = ref(false);
    const checkingOut = ref(false);
    // Every cart control waits while a cart request or the checkout runs.
    const locked = computed(() => updating.value || checkingOut.value);
    const showClear = ref(false);
    const loaded = ref(false);
    const isEmpty = computed(() => !cart.value || cart.value.cartItems.length === 0);
    const list = useTemplateRef("list");
    const keepShopping = useTemplateRef("keepShopping");
    const idPrefix = useId();

    function nameId(item) {
        return `${idPrefix}-name-${item.productId}`;
    }

    // Keep the loaded names and prices; take quantity, subtotal and total from the saved cart.
    function syncRows(updatedCart) {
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
    }

    async function changeQuantity(item, newQuantity) {
        if (newQuantity < 1) {
            return;
        }

        updating.value = true;
        try {
            const { updatedCart } = await updateCartQuantity(item.productId, newQuantity);

            cartStore.setFromCart(updatedCart);

            syncRows(updatedCart);
        } catch (error) {
            notyf.error(errorText(error, "Couldn't update the quantity"));
        } finally {
            updating.value = false;
        }
    }

    async function removeItem(item) {
        if (locked.value) {
            return;
        }

        const index = cart.value.cartItems.findIndex((row) => row.productId === item.productId);
        let removed = false;

        updating.value = true;
        try {
            const { updatedCart } = await removeFromCart(item.productId);

            cart.value.cartItems.splice(index, 1);
            syncRows(updatedCart);
            cartStore.setFromCart(updatedCart);
            notyf.success(`${item.name} removed from your cart.`);
            removed = true;
        } catch (error) {
            notyf.error(errorText(error, "Couldn't remove the item"));

            // The row is stale (removed elsewhere): show the real cart.
            if (error.response?.status === 404) {
                await getUserCart();
            }
        } finally {
            updating.value = false;
        }

        if (removed) {
            // The clicked button is gone: next row's Remove, else the previous one, else the link.
            await nextTick();

            const buttons = list.value?.querySelectorAll(".cm-cart-remove") ?? [];

            (buttons[index] ?? buttons[index - 1] ?? keepShopping.value?.$el)?.focus();
        }
    }

    async function confirmClear() {
        if (locked.value) {
            return;
        }

        let reload = false;

        updating.value = true;
        try {
            await clearCart();

            cart.value.cartItems = [];
            cart.value.totalPrice = 0;
            cartStore.setFromCart({ cartItems: [] });
            showClear.value = false;
            notyf.success("Your cart is empty now.");
        } catch (error) {
            notyf.error(errorText(error, "Couldn't clear the cart"));

            // "No items in cart." / "Cart not found.": the page is stale, so close and reload.
            if (error.response?.status === 404) {
                showClear.value = false;
                reload = true;
            }
        } finally {
            updating.value = false;
        }

        if (reload) {
            await getUserCart();
        }

        // The Clear Cart button is gone with the rows: put focus on Keep shopping instead.
        if (!cart.value || cart.value.cartItems.length === 0) {
            await nextTick();
            keepShopping.value?.$el.focus();
        }
    }

    async function checkOut() {
        if (locked.value) {
            return;
        }

        let placed = false;
        // The cart as it is now, for the Order placed panel on Order History.
        const order = {
            lines: cart.value.cartItems.map((item) => ({
                key: item.productId,
                name: item.name,
                quantity: item.quantity,
                subtotal: item.subtotal,
            })),
            total: cart.value.totalPrice,
        };

        checkingOut.value = true;
        try {
            try {
                await checkout();
                placed = true;
            } catch (error) {
                notyf.error(errorText(error, "Couldn't place your order"));

                // "No Items to Checkout." / "Cart not found.": the page is stale, so show the real cart.
                if (error.response?.status === 404) {
                    await getUserCart();
                }
            }

            if (placed) {
                // The server keeps the cart after an order, so empty it. If that fails the order still
                // stands and checkout is never sent again; the badge shows what the server has.
                try {
                    await clearCart();

                    cart.value.cartItems = [];
                    cart.value.totalPrice = 0;
                    cartStore.setFromCart({ cartItems: [] });
                } catch {
                    await cartStore.refresh();
                }

                cartStore.placedOrder = order;

                // A blocked navigation leaves this page open: show the real cart, not the ordered one.
                if (await router.push({ name: "Orders" })) {
                    cartStore.placedOrder = null;
                    await getUserCart();
                }
            }
        } finally {
            checkingOut.value = false;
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
            if (error.response?.status === 404) {
                // No cart on the server: show the empty state.
                cart.value = null;
                cartStore.setFromCart(null);
            } else {
                notyf.error(errorText(error, "Couldn't load your cart"));
            }
        } finally {
            loaded.value = true;
        }
    }

    onMounted(() => {
        getUserCart();
    });
</script>
