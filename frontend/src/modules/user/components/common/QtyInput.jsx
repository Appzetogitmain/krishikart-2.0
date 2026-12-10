import { useEffect, useRef, useState } from 'react'
import { allowsHalf, minQty, normalizeQty, qtyInputMode } from '../../utils/quantity'

/**
 * Typed quantity box. Keeps what the customer is typing (so "0.5" can be typed: "0" and "0." are not
 * treated as zero yet) and reports a valid quantity for the unit (kg/ltr in steps of 0.5).
 *  - allowZero: typing 0 and leaving the box reports 0 (cart: remove the item); otherwise it goes to the minimum
 */
export default function QtyInput({ value, unit, onCommit, allowZero = false, className, ariaLabel = 'Quantity', onClick }) {
    const [text, setText] = useState(value === '' || value == null ? '' : String(value))
    const focused = useRef(false)

    useEffect(() => {
        if (!focused.current) setText(value === '' || value == null ? '' : String(value))
    }, [value])

    const handleChange = (e) => {
        const raw = e.target.value
        setText(raw)
        if (/[.,]$/.test(raw)) return // still typing a decimal
        const q = normalizeQty(raw, unit)
        if (q && q > 0 && q !== Number(value)) onCommit(q)
    }

    const handleBlur = () => {
        focused.current = false
        const q = normalizeQty(text, unit)
        if (q === null) { setText(value === '' || value == null ? '' : String(value)); return }
        if (q === 0) {
            if (allowZero) { onCommit(0); return }
            const m = minQty(unit)
            setText(String(m)); if (m !== Number(value)) onCommit(m); return
        }
        setText(String(q))
        if (q !== Number(value)) onCommit(q)
    }

    return (
        <input
            type="text"
            inputMode={qtyInputMode(unit)}
            pattern={allowsHalf(unit) ? '[0-9]*[.,]?[0-9]*' : '[0-9]*'}
            value={text}
            onChange={handleChange}
            onFocus={() => { focused.current = true }}
            onBlur={handleBlur}
            onClick={onClick}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
            aria-label={ariaLabel}
            className={className}
        />
    )
}
