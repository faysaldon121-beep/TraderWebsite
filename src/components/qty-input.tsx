'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Quantity stepper that keeps a local string state so clearing the field to
 * type a new number never wipes the cart line mid-typing. Clamps on blur.
 */
export default function QtyInput({
  id,
  qty,
  max = 20,
  onChange,
}: {
  id: string;
  qty: number;
  max?: number;
  onChange: (id: string, qty: number) => void;
}) {
  const [text, setText] = useState(String(qty));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setText(String(qty));
  }, [qty]);

  function commit(value: string) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) {
      setText(String(qty));
      return;
    }
    const clamped = Math.min(Math.max(1, n), max);
    setText(String(clamped));
    if (clamped !== qty) onChange(id, clamped);
  }

  return (
    <div className="qty-stepper">
      <button type="button" onClick={() => onChange(id, Math.max(1, qty - 1))} aria-label="Decrease quantity">
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={text}
        onFocus={() => (focused.current = true)}
        onChange={(e) => {
          const v = e.target.value;
          if (v === '') {
            setText(''); // don't wipe the line while the user types
            return;
          }
          setText(v);
          commit(v);
        }}
        onBlur={() => {
          focused.current = false;
          if (text.trim() === '' || !Number.isFinite(Number(text))) setText(String(qty));
          else commit(text);
        }}
        aria-label="Quantity"
      />
      <button type="button" onClick={() => onChange(id, Math.min(max, qty + 1))} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
