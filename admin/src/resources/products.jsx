import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import { Table, Button, Form, Input, InputNumber, Switch, Card, Typography } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";

const { Title } = Typography;

export function ProductList() {
  const { tableProps } = useTable({ resource: "products", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    { title: "Tên sản phẩm", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Giá", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Đơn vị", dataIndex: "unit", key: "unit" },
    { title: "Hiển thị", dataIndex: "is_visible", key: "is_visible",
      render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
      <Button size="small" icon={<EditOutlined />} onClick={() => edit("products", r.id)}>Sửa</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>🛍️ Quản lý Đặc sản</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("products")} style={{ background: "#3B6047" }}>Thêm sản phẩm</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function ProductFormFields() {
  return (
    <>
      <Form.Item label="Tên sản phẩm" name="name" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label="Mô tả" name="description">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item label="Giá (VNĐ)" name="price" rules={[{ required: true }]}>
        <InputNumber style={{ width: "100%" }} min={0} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
      </Form.Item>
      <Form.Item label="Đơn vị" name="unit">
        <Input placeholder="Vd: hộp, kg, chai" />
      </Form.Item>
      <Form.Item label="Tags (JSON array)" name="tags">
        <Input placeholder='["Đặc sản", "Tươi ngon"]' />
      </Form.Item>
      <Form.Item label="Hiển thị" name="is_visible" valuePropName="checked">
        <Switch />
      </Form.Item>
    </>
  );
}

export function ProductCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "create" });
  return (
    <Card title="Thêm sản phẩm mới">
      <Form {...formProps} layout="vertical">
        <ProductFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu sản phẩm</Button>
      </Form>
    </Card>
  );
}

export function ProductEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "edit" });
  return (
    <Card title="Chỉnh sửa sản phẩm">
      <Form {...formProps} layout="vertical">
        <ProductFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu thay đổi</Button>
      </Form>
    </Card>
  );
}
