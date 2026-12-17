import { get, patch, post, put } from "../api.js";

export const getCart = () => get("/cart/get-cart").then((data) => data.cart);

export const addToCart = (productId, quantity, subtotal) =>
    post("/cart/add-to-cart", { productId, quantity, subtotal });

export const updateCartQuantity = (productId, newQuantity) =>
    patch("/cart/update-cart-quantity", { productId, newQuantity });

export const removeFromCart = (productId) => patch(`/cart/${productId}/remove-from-cart`);

export const clearCart = () => put("/cart/clear-cart");

// POST /orders/checkout -> 201 { message } (no order in the body, and the cart is not emptied).
export const checkout = () => post("/orders/checkout");
