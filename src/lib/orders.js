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
