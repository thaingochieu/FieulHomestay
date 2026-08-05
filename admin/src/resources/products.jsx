import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Switch, Card, Typography,
  Image, Tag, Row, Col, Divider,
} from "antd";
import { EditOutlined, PlusOutlined, PictureOutlined } from "@ant-design/icons";
import ImageManager from "../components/ImageManager";
import HtmlEditor from "../components/HtmlEditor";
import PriceInput from "../components/PriceInput";

const { Title } = Typography;

export function ProductList() {
  const { tableProps } = useTable({ resource: "products", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 70,
      render: (v) => <><Tag style={{ fontFamily: "monospace", marginRight: 2 }}>P{String(v).padStart(3,'0')}</Tag><span style={{color:'#aaa',fontSize:11}}>#{v}</span></> },
    {
      title: "Ảnh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={64} height={42} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 64, height: 42, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><PictureOutlined style={{ color: "#ccc" }} /></div>;
      },
    },
    { title: "Tên đặc sản", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Giá", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Tồn kho", dataIndex: "stock", key: "stock" },
    { title: "Hiển thị", dataIndex: "is_visible", key: "is_visible", render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
        <Button size="small" icon={<EditOutlined />} onClick={() => edit("products", r.id)}>Sửa</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Quản lý đặc sản</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("products")} style={{ background: "#3B6047" }}>Thêm đặc sản</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function ProductFormFields() {
  return (
    <>
      <Divider orientation="left">Thông tin cơ bản</Divider>
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Form.Item label="Tên đặc sản" name="name" rules={[{ required: true }]}>
            <Input placeholder="Vd: Rượu Cần Tây Nguyên" />
          </Form.Item>
        </Col>
        <Col xs={24} md={10}>
          <Form.Item label="Giá (VND)" name="price" rules={[{ required: true }]}>
            <PriceInput style={{ width: "100%" }} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={12} md={8}>
          <Form.Item label="Số lượng tồn kho" name="stock">
            <InputNumber min={0} max={9999} style={{ width: "100%" }} placeholder="100" />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item label="Hiển thị trên web" name="is_visible" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>
      <Divider orientation="left">Thư viện ảnh</Divider>
      <Form.Item name="images">
        <ImageManager />
      </Form.Item>
      <Divider orientation="left">Mô tả chi tiết</Divider>
      <Form.Item name="description">
        <HtmlEditor placeholder="Viết mô tả đặc sản..." />
      </Form.Item>
    </>
  );
}

export function ProductCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "create" });
  return (
    <Card title="Thêm đặc sản mới">
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], stock: 100 }}>
        <ProductFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu đặc sản</Button>
      </Form>
    </Card>
  );
}

export function ProductEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "edit" });
  return (
    <Card title="Chỉnh sửa đặc sản">
      <Form {...formProps} layout="vertical">
        <ProductFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu thay đổi</Button>
      </Form>
    </Card>
  );
}
