import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Switch, Card, Typography,
  Image, Tag, Row, Col, Divider, Select,
} from "antd";
import { EditOutlined, PlusOutlined, PictureOutlined } from "@ant-design/icons";
import ImageManager from "../components/ImageManager";
import HtmlEditor from "../components/HtmlEditor";
import PriceInput from "../components/PriceInput";

const { Title } = Typography;

export function TourList() {
  const { tableProps } = useTable({ resource: "tours", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 70,
      render: (v) => <><Tag style={{ fontFamily: "monospace", marginRight: 2 }}>T{String(v).padStart(3,'0')}</Tag><span style={{color:'#aaa',fontSize:11}}>#{v}</span></> },
    {
      title: "Anh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={64} height={42} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 64, height: 42, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><PictureOutlined style={{ color: "#ccc" }} /></div>;
      },
    },
    { title: "Ten tour", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Gia", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " d" },
    { title: "Thoi gian", dataIndex: "duration", key: "duration" },
    { title: "Hien thi", dataIndex: "is_visible", key: "is_visible", render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
        <Button size="small" icon={<EditOutlined />} onClick={() => edit("tours", r.id)}>Sua</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Quan ly tour</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("tours")} style={{ background: "#3B6047" }}>Them tour</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function TourFormFields() {
  return (
    <>
      <Divider orientation="left">Thong tin co ban</Divider>
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Form.Item label="Ten tour" name="name" rules={[{ required: true }]}>
            <Input placeholder="Vd: Tour Kham Pha Ban Lang" />
          </Form.Item>
        </Col>
        <Col xs={24} md={10}>
          <Form.Item label="Gia / nguoi (VND)" name="price" rules={[{ required: true }]}>
            <PriceInput style={{ width: "100%" }} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={12} md={8}>
          <Form.Item label="Thoi gian" name="duration">
            <Input placeholder="Vd: 1 ngay, 4 gio" />
          </Form.Item>
        </Col>
        <Col xs={12} md={8}>
          <Form.Item label="So nguoi toi da" name="max_guests">
            <InputNumber min={1} max={100} style={{ width: "100%" }} placeholder="10" />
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
      <Divider orientation="left">Dich vu / Dac diem</Divider>
      <Form.Item name="amenities">
        <Select mode="tags" style={{ width: "100%" }} placeholder="Go dich vu roi Enter (Hu dan, Bua trua, Di chuyen...)" tokenSeparators={[","]} />
      </Form.Item>
      <Divider orientation="left">Mo ta chi tiet</Divider>
      <Form.Item name="description">
        <HtmlEditor placeholder="Viet mo ta tour..." />
      </Form.Item>
    </>
  );
}

export function TourCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "tours", action: "create" });
  return (
    <Card title="Them tour moi">
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], amenities: [] }}>
        <TourFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu tour</Button>
      </Form>
    </Card>
  );
}

export function TourEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "tours", action: "edit" });
  return (
    <Card title="Chinh sua tour">
      <Form {...formProps} layout="vertical">
        <TourFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu thay doi</Button>
      </Form>
    </Card>
  );
}
