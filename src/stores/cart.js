import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { api } from "../api.js";
import { useGlobalStore } from "./global.js";

// Cart count for the nav badge: total units, so 2 Uji + 1 Yame shows 3.
export const useCartStore = defineStore("cart", () => {
    const { user } = useGlobalStore();
    const count = ref(0);
    // The order just placed, for the Order placed panel on Order History. Read once, then gone.
    const placedOrder = ref(null);

    function takePlacedOrder() {
        const order = placedOrder.value;

        placedOrder.value = null;

        return order;
    }

    function setFromCart(cart) {
        count.value = (cart?.cartItems ?? []).reduce((sum, item) => sum + item.quantity, 0);
    }

    async function refresh() {
        const token = user.token;

        try {
            const { data } = await api.get("/cart/get-cart");

            if (user.token === token) setFromCart(data.cart);
        } catch (error) {
            // 404 means the shopper has no cart yet.
            if (error.response?.status === 404 && user.token === token) count.value = 0;
        }
    }

    // Shoppers only: login and a reload fetch the count; logout and admins show none.
    watch(
        () => [user.token, user.isAdmin],
        ([token, isAdmin]) => {
            if (token && isAdmin === false) refresh();
            else count.value = 0;
        },
        { immediate: true },
    );

    return { count, placedOrder, setFromCart, refresh, takePlacedOrder };
});
