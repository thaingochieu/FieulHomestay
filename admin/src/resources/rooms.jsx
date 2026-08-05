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

export function RoomList() {
  const { tableProps } = useTable({ resource: "rooms", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60,
      render: (v) => <><Tag style={{ fontFamily: "monospace", marginRight: 2 }}>R{String(v).padStart(3,'0')}</Tag><span style={{color:'#aaa',fontSize:11}}>#{v}</span></> },
    {
      title: "Anh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={64} height={42} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 64, height: 42, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PictureOutlined style={{ color: "#ccc" }} />
            </div>;
      },
    },
    { title: "Ten phong", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Gia", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " d" },
    { title: "Suc chua", dataIndex: "capacity", key: "capacity" },
    { title: "Hien thi", dataIndex: "is_visible", key: "is_visible", render: v => <Switch checked={!!v} disabled size="small" /> },
    { title: "", key: "actions", render: (_, r) =>
        <Button size="small" icon={<EditOutlined />} onClick={() => edit("rooms", r.id)}>Sua</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Quan ly phong</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("rooms")} style={{ background: "#3B6047" }}>Them phong</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function RoomFormFields() {
  return (
    <>
      <Divider orientation="left">Thong tin co ban</Divider>
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Form.Item label="Ten phong" name="name" rules={[{ required: true }]}>
            <Input placeholder="Vd: Nha San Cham" />
          </Form.Item>
        </Col>
        <Col xs={24} md={10}>
          <Form.Item label="Gia / dem (VND)" name="price" rules={[{ required: true }]}>
            <PriceInput style={{ width: "100%" }} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={12} md={6}>
          <Form.Item label="Nguoi lon" name="adults">
            <InputNumber min={1} max={20} style={{ width: "100%" }} placeholder="2" />
          </Form.Item>
        </Col>
        <Col xs={12} md={6}>
          <Form.Item label="Tre em" name="children">
            <InputNumber min={0} max={10} style={{ width: "100%" }} placeholder="0" />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="Tags" name="tags">
            <Select mode="tags" style={{ width: "100%" }} placeholder="View nui, Bep lua..." />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="Hien thi tren web" name="is_visible" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>
      <Divider orientation="left">Thu vien anh</Divider>
      <Form.Item name="images">
        <ImageManager />
      </Form.Item>
      <Divider orientation="left">Tien ich</Divider>
      <Form.Item name="amenities">
        <Select mode="tags" style={{ width: "100%" }} placeholder="Go tien ich roi Enter (WiFi, Dieu hoa, View ruong...)" tokenSeparators={[","]} />
      </Form.Item>
      <Divider orientation="left">Mo ta chi tiet</Divider>
      <Form.Item name="description">
        <HtmlEditor placeholder="Viet mo ta phong..." />
      </Form.Item>
    </>
  );
}

export function RoomCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "rooms", action: "create" });
  return (
    <Card title="Them phong moi">
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], amenities: [], adults: 2, children: 0 }}>
        <RoomFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu phong</Button>
      </Form>
    </Card>
  );
}

export function RoomEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "rooms", action: "edit" });
  return (
    <Card title="Chinh sua phong">
      <Form {...formProps} layout="vertical">
        <RoomFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu thay doi</Button>
      </Form>
    </Card>
  );
}
