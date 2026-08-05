import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import { Table, Space, Button, Form, Input, InputNumber, Switch, Card, Typography } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";

const { Title } = Typography;

export function RoomList() {
  const { tableProps } = useTable({ resource: "rooms", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    { title: "Tên phòng", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Giá", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Sức chứa", dataIndex: "capacity", key: "capacity" },
    { title: "Hiển thị", dataIndex: "is_visible", key: "is_visible",
      render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
      <Button size="small" icon={<EditOutlined />} onClick={() => edit("rooms", r.id)}>Sửa</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>🏠 Quản lý phòng</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("rooms")} style={{ background: "#3B6047" }}>Thêm phòng</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function RoomFormFields() {
  return (
    <>
      <Form.Item label="Tên phòng" name="name" rules={[{ required: true }]}>
        <Input placeholder="Vd: Nhà Sàn Chàm" />
      </Form.Item>
      <Form.Item label="Mô tả" name="description">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item label="Giá (VNĐ)" name="price" rules={[{ required: true }]}>
        <InputNumber style={{ width: "100%" }} min={0} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
      </Form.Item>
      <Form.Item label="Sức chứa" name="capacity">
        <Input placeholder="Vd: 2-4 khách" />
      </Form.Item>
      <Form.Item label="Tags (JSON array)" name="tags">
        <Input placeholder='["View núi", "Bếp lửa"]' />
      </Form.Item>
      <Form.Item label="Hiển thị" name="is_visible" valuePropName="checked">
        <Switch />
      </Form.Item>
    </>
  );
}

export function RoomCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "rooms", action: "create" });
  return (
    <Card title="Thêm phòng mới">
      <Form {...formProps} layout="vertical">
        <RoomFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu phòng</Button>
      </Form>
    </Card>
  );
}

export function RoomEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "rooms", action: "edit" });
  return (
    <Card title="Chỉnh sửa phòng">
      <Form {...formProps} layout="vertical">
        <RoomFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu thay đổi</Button>
      </Form>
    </Card>
  );
}
