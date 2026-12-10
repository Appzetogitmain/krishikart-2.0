/**
 * How much of a product a customer may order (client, Dec 2026: "0.5 kg is not allowed").
 * kg / litre items go in steps of 0.5 (0.5, 1, 1.5 ...); pieces, boxes, dozens, grams and ml stay whole.
 * Same rule as backend/app/utils/quantityRules.js.
 */
const HALF_UNITS = new Set(['kg', 'ltr'])

export const allowsHalf = (unit) => HALF_UNITS.has(String(unit || '').trim().toLowerCase())

/** Smallest quantity that can be ordered */
export const minQty = (unit) => (allowsHalf(unit) ? 0.5 : 1)

/** + button: 0.5 -> 1 -> 2 -> 3 ... (kg/ltr); 1 -> 2 -> 3 ... (others) */
export const stepUp = (q, unit) => {
    const n = Number(q) || 0
    if (!allowsHalf(unit)) return Math.floor(n) + 1
    if (n < 0.5) return 0.5
    if (n < 1) return 1
    return n + 1
}

/** - button: ... 2 -> 1 -> 0.5 -> 0 (kg/ltr); ... 2 -> 1 -> 0 (others). 0 = remove. */
export const stepDown = (q, unit) => {
    const n = Number(q) || 0
    if (!allowsHalf(unit)) return Math.max(0, Math.ceil(n) - 1)
    if (n > 1) return n - 1
    if (n > 0.5) return 0.5
    return 0
}

/**
 * A typed quantity made valid for the unit (kg/ltr rounded to the nearest 0.5, others to whole numbers).
 * Returns 0 for zero, and null for anything that is not a number.
 */
export const normalizeQty = (value, unit) => {
    if (value === '' || value === null || value === undefined) return null
    const n = Number(String(value).replace(',', '.'))
    if (!Number.isFinite(n) || n < 0) return null
    if (n === 0) return 0
    if (allowsHalf(unit)) return Math.max(0.5, Math.round(n * 2) / 2)
    return Math.max(1, Math.floor(n))
}

/** Keyboard to show for the quantity box */
export const qtyInputMode = (unit) => (allowsHalf(unit) ? 'decimal' : 'numeric')
