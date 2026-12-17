// The newest active products by `createdOn` (newest first). A product with a missing or invalid date
// sorts last; equal dates keep the server's order. Does not change the list it is given.
export function pickFeatured(products, count = 3) {
    const time = (product) => {
        const value = new Date(product.createdOn).getTime();

        return Number.isNaN(value) ? -Infinity : value;
    };

    return (products ?? [])
        .filter((product) => product.isActive !== false)
        .sort((a, b) => time(b) - time(a) || 0)
        .slice(0, count);
}
