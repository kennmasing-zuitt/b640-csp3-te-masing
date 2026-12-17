import { get, patch, post } from "../api.js";

// Admin calls. api.js adds the Bearer token; the server answers 403 to anyone who is not an admin.

// GET /products/all -> 200 [ { _id, name, description, price, isActive, createdOn } ]
export const listAll = () => get("/products/all");

// GET /orders/all-orders -> 200 { orders: [ { _id, userId, productsOrdered, totalPrice, orderedOn, status } ] }
export const listOrders = () => get("/orders/all-orders").then((data) => data.orders);

// POST /products -> 201 product | 400 { error }
export const createProduct = (payload) => post("/products", payload);

// PATCH /products/:id/update { name, description, price } -> 200 { success, message } | 400 / 404 { error }
export const updateProduct = (id, payload) => patch(`/products/${id}/update`, payload);

// PATCH /products/:id/archive (no body) -> 200 { success, message } or { message: "Product already archived" } | 404 { error }
export const archiveProduct = (id) => patch(`/products/${id}/archive`);

// PATCH /products/:id/activate (no body) -> 200 { success, message } or { message: "Product already active" } | 404 { message }
export const activateProduct = (id) => patch(`/products/${id}/activate`);
