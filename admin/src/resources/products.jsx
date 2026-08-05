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
      title: "Anh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={64} height={42} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 64, height: 42, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><PictureOutlined style={{ color: "#ccc" }} /></div>;
      },
    },
    { title: "Ten san pham", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Gia", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " d" },
    { title: "Ton kho", dataIndex: "stock", key: "stock" },
    { title: "Hien thi", dataIndex: "is_visible", key: "is_visible", render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
        <Button size="small" icon={<EditOutlined />} onClick={() => edit("products", r.id)}>Sua</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Quan ly dac san</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("products")} style={{ background: "#3B6047" }}>Them san pham</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function ProductFormFields() {
  return (
    <>
      <Divider orientation="left">Thong tin co ban</Divider>
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Form.Item label="Ten san pham" name="name" rules={[{ required: true }]}>
            <Input placeholder="Vd: Ruou Can Tay Nguyen" />
          </Form.Item>
        </Col>
        <Col xs={24} md={10}>
          <Form.Item label="Gia (VND)" name="price" rules={[{ required: true }]}>
            <PriceInput style={{ width: "100%" }} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={12} md={8}>
          <Form.Item label="So luong ton kho" name="stock">
            <InputNumber min={0} max={9999} style={{ width: "100%" }} placeholder="100" />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item label="Hien thi tren web" name="is_visible" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>
      <Divider orientation="left">Thu vien anh</Divider>
      <Form.Item name="images">
        <ImageManager />
      </Form.Item>
      <Divider orientation="left">Mo ta chi tiet</Divider>
      <Form.Item name="description">
        <HtmlEditor placeholder="Viet mo ta san pham..." />
      </Form.Item>
    </>
  );
}

export function ProductCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "create" });
  return (
    <Card title="Them san pham moi">
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], stock: 100 }}>
        <ProductFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu san pham</Button>
      </Form>
    </Card>
  );
}

export function ProductEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "edit" });
  return (
    <Card title="Chinh sua san pham">
      <Form {...formProps} layout="vertical">
        <ProductFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu thay doi</Button>
      </Form>
    </Card>
  );
}
