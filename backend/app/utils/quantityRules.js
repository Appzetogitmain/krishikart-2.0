/**
 * How much of a product a customer may order (client, Dec 2026: "0.5 kg is not allowed").
 * Items sold by weight or volume (kg, litre) go in steps of 0.5 (0.5, 1, 1.5 ...);
 * everything else (pieces, boxes, dozens, grams, ml) stays in whole numbers.
 * Same rule as frontend/src/modules/user/utils/quantity.js.
 */
export const MAX_CART_ITEM_QTY = Number(process.env.MAX_CART_ITEM_QTY) || 10000;

const HALF_UNITS = new Set(["kg", "ltr"]);

export const allowsHalf = (unit) => HALF_UNITS.has(String(unit || "").trim().toLowerCase());

export const minQtyFor = (unit) => (allowsHalf(unit) ? 0.5 : 1);

/** true when q is a quantity this unit can be ordered in */
export const isValidQtyFor = (q, unit) => {
    if (typeof q !== "number" || !Number.isFinite(q) || q <= 0 || q > MAX_CART_ITEM_QTY) return false;
    return allowsHalf(unit) ? Number.isInteger(Math.round(q * 1e6) / 1e6 * 2) : Number.isInteger(q);
};

export const qtyErrorFor = (unit, name) => {
    const max = MAX_CART_ITEM_QTY.toLocaleString("en-IN");
    const what = name ? ` for ${name}` : "";
    return allowsHalf(unit)
        ? `Please enter a quantity${what} from 0.5 to ${max} ${unit} (in steps of 0.5).`
        : `Please enter a whole quantity${what} from 1 to ${max}.`;
};
