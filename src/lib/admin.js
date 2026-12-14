import { api } from "../api.js";

// Admin calls. api.js adds the Bearer token; the server answers 403 to anyone who is not an admin.

// GET /products/all -> 200 [ { _id, name, description, price, isActive, createdOn } ]
export async function listAll() {
    const { data } = await api.get("/products/all");
    return data;
}

// GET /orders/all-orders -> 200 { orders: [ { _id, userId, productsOrdered, totalPrice, orderedOn, status } ] }
export async function listOrders() {
    const { data } = await api.get("/orders/all-orders");
    return data.orders;
}

// POST /products -> 201 product | 400 { error }
export async function createProduct(payload) {
    const { data } = await api.post("/products", payload);
    return data;
}

// PATCH /products/:id/update { name, description, price } -> 200 { success, message } | 400 / 404 { error }
export async function updateProduct(id, payload) {
    const { data } = await api.patch(`/products/${id}/update`, payload);
    return data;
}

// PATCH /products/:id/archive (no body) -> 200 { success, message } or { message: "Product already archived" } | 404 { error }
export async function archiveProduct(id) {
    const { data } = await api.patch(`/products/${id}/archive`);
    return data;
}

// PATCH /products/:id/activate (no body) -> 200 { success, message } or { message: "Product already active" } | 404 { message }
export async function activateProduct(id) {
    const { data } = await api.patch(`/products/${id}/activate`);
    return data;
}
