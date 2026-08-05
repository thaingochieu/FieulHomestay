import { useState, useEffect } from "react";
import { Input } from "antd";

/**
 * PriceInput — text input that formats number with thousand separators (vi-VN).
 * value: number, onChange: (number) => void
 */
export default function PriceInput({ value, onChange, suffix = "₫", placeholder = "0", ...props }) {
  const fmt = (n) => (n != null && n !== "" ? Number(n).toLocaleString("vi-VN") : "");
  const [text, setText] = useState(fmt(value));

  useEffect(() => {
    // Only update display if not focused (external change)
    setText(fmt(value));
  }, [value]);

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^\d]/g, "");
    setText(raw ? Number(raw).toLocaleString("vi-VN") : "");
    onChange?.(raw ? Number(raw) : undefined);
  };

  return (
    <Input
      {...props}
      value={text}
      onChange={handleChange}
      suffix={suffix}
      placeholder={placeholder}
    />
  );
}
