import { useLogin } from "@refinedev/core";
import { Form, Input, Button, Card, Typography, Space } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export function LoginPage() {
  const { mutate: login, isLoading } = useLogin();

  const onFinish = (values) => login(values);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1B2A3B 0%, #243A30 60%, #3B6047 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <Card
        style={{ width: 400, borderRadius: 16, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}
        styles={{ body: { padding: "40px" } }}
      >
        <Space direction="vertical" size="large" style={{ width: "100%", textAlign: "center", marginBottom: 32 }}>
          <span style={{ fontSize: 48 }}>🏡</span>
          <div>
            <Title level={3} style={{ margin: 0, color: "#3B6047" }}>Nhà của Fieul</Title>
            <Text type="secondary">Quản trị homestay</Text>
          </div>
        </Space>

        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: "Nhập tên đăng nhập" }]}>
            <Input prefix={<UserOutlined style={{ color: "#3B6047" }} />} placeholder="Tên đăng nhập" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: "Nhập mật khẩu" }]}>
            <Input.Password prefix={<LockOutlined style={{ color: "#3B6047" }} />} placeholder="Mật khẩu" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              block
              style={{ height: 48, background: "#3B6047", borderColor: "#3B6047" }}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
