import { get } from "../api.js";

// GET /products/active -> 200 [ { _id, name, description, price, isActive, createdOn } ]
export const listActive = () => get("/products/active");

// GET /products/:id -> 200 product | 400 { error: "Invalid product ID" } | 404 { error: "Product not found" }
// The server does not check isActive here: an archived product still answers 200.
export const getProduct = (id) => get(`/products/${id}`);

// The server's text when it sends one: `error` (most routes), then `message` (activate 404, 403).
// Anything else, such as the error handler's { error: { message, ... } } object, gets the generic line.
export function errorText(err, fallback) {
    const data = err?.response?.data;

    return (
        [data?.error, data?.message].find((text) => typeof text === "string" && text) ?? fallback
    );
}
