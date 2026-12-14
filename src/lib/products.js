import { api } from "../api.js";

// GET /products/active -> 200 [ { _id, name, description, price, isActive, createdOn } ]
export async function listActive() {
    const { data } = await api.get("/products/active");
    return data;
}

// GET /products/:id -> 200 product | 400 { error: "Invalid product ID" } | 404 { error: "Product not found" }
// The server does not check isActive here: an archived product still answers 200.
export async function getProduct(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
}

// The server's text when it sends one: `error` (most routes), then `message` (activate 404, 403).
// Anything else, such as the error handler's { error: { message, ... } } object, gets the generic line.
export function errorText(err, fallback) {
    const data = err?.response?.data;

    for (const text of [data?.error, data?.message]) {
        if (typeof text === "string" && text) return text;
    }

    return fallback;
}
