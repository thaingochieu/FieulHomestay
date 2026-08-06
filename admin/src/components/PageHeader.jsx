import { Button, Typography, Space } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

/**
 * PageHeader — tiêu đề trang nhất quán cho các trang Create/Edit/Show.
 * - onBack: nếu có, hiện nút quay lại danh sách.
 * - actions: các nút hành động chính (VD: nút Lưu) hiện bên phải.
 */
export default function PageHeader({ title, subtitle, onBack, actions }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
        marginBottom: 24,
      }}
    >
      <Space align="start" size={14}>
        {onBack && (
          <Button
            shape="circle"
            icon={<ArrowLeftOutlined />}
            onClick={onBack}
            style={{ marginTop: 3 }}
          />
        )}
        <div>
          <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
            {title}
          </Title>
          {subtitle && (
            <Text type="secondary" style={{ fontSize: 13.5 }}>
              {subtitle}
            </Text>
          )}
        </div>
      </Space>
      {actions && (
        <Space wrap size={10}>
          {actions}
        </Space>
      )}
    </div>
  );
}
