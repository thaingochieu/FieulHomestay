import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import { Table, Button, Form, Input, InputNumber, Switch, Card, Typography } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";

const { Title } = Typography;

export function TourList() {
  const { tableProps } = useTable({ resource: "tours", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    { title: "Tên tour", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Giá", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Thời lượng", dataIndex: "duration", key: "duration" },
    { title: "Hiển thị", dataIndex: "is_visible", key: "is_visible",
      render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
      <Button size="small" icon={<EditOutlined />} onClick={() => edit("tours", r.id)}>Sửa</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>🧭 Quản lý Tour</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("tours")} style={{ background: "#3B6047" }}>Thêm tour</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function TourFormFields() {
  return (
    <>
      <Form.Item label="Tên tour" name="name" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label="Mô tả" name="description">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item label="Giá (VNĐ)" name="price" rules={[{ required: true }]}>
        <InputNumber style={{ width: "100%" }} min={0} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
      </Form.Item>
      <Form.Item label="Thời lượng" name="duration">
        <Input placeholder="Vd: Nửa ngày" />
      </Form.Item>
      <Form.Item label="Tags (JSON array)" name="tags">
        <Input placeholder='["Thiên nhiên", "Leo núi"]' />
      </Form.Item>
      <Form.Item label="Hiển thị" name="is_visible" valuePropName="checked">
        <Switch />
      </Form.Item>
    </>
  );
}

export function TourCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "tours", action: "create" });
  return (
    <Card title="Thêm tour mới">
      <Form {...formProps} layout="vertical">
        <TourFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu tour</Button>
      </Form>
    </Card>
  );
}

export function TourEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "tours", action: "edit" });
  return (
    <Card title="Chỉnh sửa tour">
      <Form {...formProps} layout="vertical">
        <TourFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu thay đổi</Button>
      </Form>
    </Card>
  );
}
