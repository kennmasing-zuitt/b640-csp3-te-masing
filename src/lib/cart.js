import { api } from "../api.js";

export async function addToCart(productId, quantity, subtotal) {
    const { data } = await api.post(`/cart/add-to-cart`, { productId, quantity, subtotal });

    return data;
}
