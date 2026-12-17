const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

// The server stores a plain number with no unit: show it as US dollars.
export const formatPrice = (value) => usd.format(Number(value));

// An order date as day, short month, year: "14 Dec 2026" (UTC, so every admin sees the same day).
export function formatOrderDate(value) {
    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? "" : day.format(date).replace("Sept", "Sep");
}
