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
