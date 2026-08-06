import { Card, Typography, Space } from "antd";

const { Text } = Typography;

/**
 * FormSection — khối Card có icon + tiêu đề + mô tả cho một nhóm trường trong form.
 * Dùng để chia form dài thành các phần rõ ràng, thay vì Divider phẳng.
 */
export default function FormSection({ icon, title, description, extra, children, style, bodyStyle }) {
  return (
    <Card
      style={{ marginBottom: 20, ...style }}
      styles={{ body: { padding: "22px 24px", ...bodyStyle } }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <Space align="start" size={12}>
          {icon && (
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: "var(--fieul-green-soft, rgba(59,96,71,0.1))",
                color: "var(--fieul-green, #3B6047)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                flexShrink: 0,
              }}
            >
              {icon}
            </span>
          )}
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: "#1F2937" }}>{title}</div>
            {description && (
              <Text type="secondary" style={{ fontSize: 12.5 }}>
                {description}
              </Text>
            )}
          </div>
        </Space>
        {extra}
      </div>
      {children}
    </Card>
  );
}
