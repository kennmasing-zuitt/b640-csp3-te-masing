import { api } from "../api.js";
import { getProduct, listActive } from "./products.js";

// Turns GET /orders/all-orders into what the Orders page shows: one group per userId, each with its
// orders newest first; groups are ordered by their newest order. Item names come from `productsById`
// (a Map from GET /products/all); a product missing there keeps `name: null` and the page shows its id.
export function groupOrdersByUser(orders, productsById) {
    const groups = new Map();

    for (const order of orders ?? []) {
        if (!groups.has(order.userId)) {
            groups.set(order.userId, { userId: order.userId, orders: [] });
        }

        groups.get(order.userId).orders.push({
            id: order._id,
            orderedOn: order.orderedOn,
            status: order.status,
            totalPrice: order.totalPrice,
            items: (order.productsOrdered ?? []).map((item) => ({
                productId: item.productId,
                name: productsById?.get(item.productId)?.name ?? null,
                quantity: item.quantity,
                subtotal: item.subtotal,
            })),
        });
    }

    const time = (order) => new Date(order.orderedOn).getTime() || 0;
    const list = [...groups.values()];

    for (const group of list) group.orders.sort((a, b) => time(b) - time(a));
    list.sort((a, b) => time(b.orders[0]) - time(a.orders[0]));

    return list;
}

// GET /orders/my-orders (shoppers only) -> 200 { orders } | 404 { message: "No orders found" }.
// A 404 just means no orders yet, so it gives an empty list. Other errors are thrown.
export async function getMyOrders() {
    try {
        const { data } = await api.get("/orders/my-orders");
        return data.orders ?? [];
    } catch (err) {
        if (err.response?.status === 404) return [];
        throw err;
    }
}

// Products for the ids in `orders`, as a Map id -> product. One /products/active call first, then
// one /products/:id per id it did not list (archived products still answer there). An id that
// cannot be loaded is left out of the Map.
export async function loadProductsById(orders) {
    const ids = new Set(
        (orders ?? []).flatMap((order) => (order.productsOrdered ?? []).map((i) => i.productId)),
    );
    const byId = new Map();

    if (ids.size === 0) return byId;

    try {
        for (const product of await listActive()) byId.set(product._id, product);
    } catch {
        // Fall through: every id is then asked for on its own.
    }

    await Promise.allSettled(
        [...ids]
            .filter((id) => !byId.has(id))
            .map(async (id) => byId.set(id, await getProduct(id))),
    );

    return byId;
}

// Turns GET /orders/my-orders into what the shopper's Order History shows. Orders are numbered by
// date (oldest = 1, equal dates keep the server's order) and listed newest first. `name` is null
// when the product is not in `productsById`; the page then shows the product id.
export function shapeMyOrders(orders, productsById) {
    const time = (order) => new Date(order.orderedOn).getTime() || 0;

    return (orders ?? [])
        .map((order, index) => ({ order, index }))
        .sort((a, b) => time(a.order) - time(b.order) || a.index - b.index)
        .map(({ order }, position) => ({
            id: order._id,
            number: position + 1,
            orderedOn: order.orderedOn,
            totalPrice: order.totalPrice,
            items: (order.productsOrdered ?? []).map((item) => ({
                productId: item.productId,
                name: productsById?.get(item.productId)?.name ?? null,
                quantity: item.quantity,
                subtotal: item.subtotal,
            })),
        }))
        .reverse();
}
