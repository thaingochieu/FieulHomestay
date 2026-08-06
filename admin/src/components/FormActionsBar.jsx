import { Button } from "antd";
import { SaveOutlined } from "@ant-design/icons";

/**
 * FormActionsBar — thanh nút Lưu / Hủy đặt cuối form, tách biệt rõ với nội dung
 * bằng khung viền + đổ bóng, thay vì một nút Button trơ lơ ở cuối trang.
 */
export default function FormActionsBar({ onCancel, saveText = "Lưu", saveButtonProps }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: 10,
        padding: "16px 24px",
        background: "#fff",
        border: "1px solid #e7e9ec",
        borderRadius: 12,
        boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
      }}
    >
      {onCancel && <Button onClick={onCancel}>Hủy</Button>}
      <Button
        type="primary"
        icon={<SaveOutlined />}
        {...saveButtonProps}
        style={{ background: "#3B6047" }}
      >
        {saveText}
      </Button>
    </div>
  );
}
