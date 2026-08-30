import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel?: string;
};

/**
 * Number field that never "sticks" a leading zero:
 * shows an empty box when the value is 0 and lets you type freely.
 */
export function NumberInput({
  value,
  onChange,
  placeholder = "0",
  className,
  min = 0,
  max,
  step,
  ariaLabel,
}: Props) {
  const [text, setText] = useState(value ? String(value) : "");

  useEffect(() => {
    const parsed = text.trim() === "" ? 0 : Number(text);
    if (parsed !== value) setText(value ? String(value) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={ariaLabel}
      value={text}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        if (raw.trim() === "") {
          onChange(0);
          return;
        }
        const n = Number(raw);
        if (!Number.isNaN(n)) {
          let v = n;
          if (min !== undefined) v = Math.max(min, v);
          if (max !== undefined) v = Math.min(max, v);
          onChange(v);
        }
      }}
      onBlur={() => setText(value ? String(value) : "")}
      className={cn(
        "rounded-md border border-input bg-background px-2 py-2 text-sm tabular-nums",
        "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        className,
      )}
    />
  );
}
