import { api } from "../api.js";

export async function addToCart(productId, quantity, subtotal) {
    const { data } = await api.post(`/cart/add-to-cart`, { productId, quantity, subtotal });

    return data;
}

export async function updateCartQuantity(productId, newQuantity) {
    const { data } = await api.patch(`/cart/update-cart-quantity`, { productId, newQuantity });

    return data;
}

export async function removeFromCart(productId) {
    const { data } = await api.patch(`/cart/${productId}/remove-from-cart`);

    return data;
}

export async function clearCart() {
    const { data } = await api.put(`/cart/clear-cart`);

    return data;
}

// POST /orders/checkout -> 201 { message } (no order in the body, and the cart is not emptied).
export async function checkout() {
    const { data } = await api.post(`/orders/checkout`);

    return data;
}
