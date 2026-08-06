import { useState, useEffect } from "react";
import { Input } from "antd";

/**
 * NumberInput — input số nguyên/thập phân với đơn vị hiển thị ở cuối (vd: "người", "giờ").
 * Cùng phong cách với PriceInput nhưng không định dạng phân cách nghìn.
 * value/onChange: number | undefined
 */
export default function NumberInput({ value, onChange, suffix, placeholder = "0", min, max, allowDecimal = false, ...props }) {
  const fmt = (n) => (n != null && n !== "" ? String(n) : "");
  const [text, setText] = useState(fmt(value));

  useEffect(() => {
    setText(fmt(value));
  }, [value]);

  const handleChange = (e) => {
    const pattern = allowDecimal ? /[^\d.]/g : /[^\d]/g;
    let raw = e.target.value.replace(pattern, "");
    if (allowDecimal) {
      // chỉ giữ 1 dấu chấm
      const firstDot = raw.indexOf(".");
      if (firstDot !== -1) {
        raw = raw.slice(0, firstDot + 1) + raw.slice(firstDot + 1).replace(/\./g, "");
      }
    }
    setText(raw);
    if (raw === "" || raw === ".") {
      onChange?.(undefined);
      return;
    }
    let num = Number(raw);
    if (!Number.isNaN(num)) {
      if (min != null && num < min) num = min;
      if (max != null && num > max) num = max;
      onChange?.(num);
    }
  };

  return (
    <Input
      {...props}
      value={text}
      onChange={handleChange}
      suffix={suffix}
      placeholder={placeholder}
      inputMode="numeric"
    />
  );
}
