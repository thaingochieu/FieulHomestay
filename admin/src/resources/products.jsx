import { useTable, useForm } from "@refinedev/antd";
import { useNavigation, useDelete } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Switch, Card, Typography,
  Image, Tag, Row, Col, Space, Popconfirm,
} from "antd";
import {
  EditOutlined, DeleteOutlined, PlusOutlined, PictureOutlined, InfoCircleOutlined,
  FileTextOutlined, EyeOutlined, BulbOutlined,
} from "@ant-design/icons";
import ImageManager from "../components/ImageManager";
import HtmlEditor from "../components/HtmlEditor";
import PriceInput from "../components/PriceInput";
import PageHeader from "../components/PageHeader";
import FormSection from "../components/FormSection";
import FormActionsBar from "../components/FormActionsBar";

const { Title, Text } = Typography;

export function ProductList() {
  const { tableProps, tableQueryResult } = useTable({ resource: "products", syncWithLocation: true });
  const { create, edit } = useNavigation();
  const { mutate: deleteProduct } = useDelete();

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
    {
      title: "", key: "actions", width: 130,
      render: (_, r) => (
        <Space size={6}>
          <Button size="small" icon={<EditOutlined />} onClick={() => edit("products", r.id)}>Sửa</Button>
          <Popconfirm
            title={`Xóa đặc sản "${r.name}"?`}
            description="Sản phẩm sẽ bị gỡ khỏi cửa hàng ngay lập tức."
            okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}
            onConfirm={() => deleteProduct({ resource: "products", id: r.id }, { onSuccess: () => tableQueryResult.refetch() })}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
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
    <Row gutter={24}>
      <Col xs={24} lg={16}>
        <FormSection
          icon={<InfoCircleOutlined />}
          title="Thông tin cơ bản"
          description="Tên, giá và tồn kho của đặc sản"
        >
          <Row gutter={16}>
            <Col xs={24} md={14}>
              <Form.Item label="Tên đặc sản" name="name" rules={[{ required: true, message: "Nhập tên đặc sản" }]}>
                <Input placeholder="Vd: Rượu Cần Tây Nguyên" />
              </Form.Item>
            </Col>
            <Col xs={24} md={10}>
              <Form.Item label="Giá (VND)" name="price" rules={[{ required: true, message: "Nhập giá" }]}>
                <PriceInput style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Số lượng tồn kho" name="stock">
                <InputNumber min={0} max={9999} style={{ width: "100%" }} placeholder="100" />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<PictureOutlined />}
          title="Thư viện ảnh"
          description="Ảnh đầu tiên sẽ là ảnh bìa hiển thị trong cửa hàng"
        >
          <Form.Item name="images" style={{ marginBottom: 0 }}>
            <ImageManager />
          </Form.Item>
        </FormSection>

        <FormSection
          icon={<FileTextOutlined />}
          title="Mô tả chi tiết"
          description="Nội dung hiển thị ở trang cửa hàng đặc sản"
          style={{ marginBottom: 0 }}
        >
          <Form.Item name="description" style={{ marginBottom: 0 }}>
            <HtmlEditor placeholder="Viết mô tả đặc sản..." />
          </Form.Item>
        </FormSection>
      </Col>

      <Col xs={24} lg={8}>
        <Card style={{ marginBottom: 20 }} styles={{ body: { padding: 20 } }}>
          <Space align="center" size={10} style={{ marginBottom: 4 }}>
            <EyeOutlined style={{ color: "#3B6047" }} />
            <Text strong>Hiển thị trên web</Text>
          </Space>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
            <Text type="secondary" style={{ fontSize: 12.5, maxWidth: 190 }}>
              Bật để đặc sản xuất hiện công khai trong cửa hàng
            </Text>
            <Form.Item name="is_visible" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
          </div>
        </Card>

        <Card style={{ background: "#FBF8F0", border: "1px solid #F1EAD6" }} styles={{ body: { padding: 20 } }}>
          <Space align="start" size={10}>
            <BulbOutlined style={{ color: "#D9A441", fontSize: 16, marginTop: 2 }} />
            <div>
              <Text strong style={{ fontSize: 13 }}>Mẹo trình bày đặc sản</Text>
              <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 12.5, color: "#6b6f76" }}>
                <li>Chụp cận cảnh sản phẩm và bao bì thực tế.</li>
                <li>Ghi rõ trọng lượng / dung tích trong mô tả.</li>
                <li>Cập nhật tồn kho thường xuyên để tránh hết hàng.</li>
              </ul>
            </div>
          </Space>
        </Card>
      </Col>
    </Row>
  );
}

export function ProductCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "products", action: "create" });
  const { list } = useNavigation();
  return (
    <>
      <PageHeader
        title="Thêm đặc sản mới"
        subtitle="Tạo một sản phẩm để bán trong cửa hàng đặc sản"
        onBack={() => list("products")}
      />
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], stock: 100 }}>
        <ProductFormFields />
        <div style={{ marginTop: 4 }}>
          <FormActionsBar onCancel={() => list("products")} saveText="Lưu đặc sản" saveButtonProps={saveButtonProps} />
        </div>
      </Form>
    </>
  );
}

export function ProductEdit() {
  const { formProps, saveButtonProps, query } = useForm({ resource: "products", action: "edit" });
  const { list } = useNavigation();
  const productName = query?.data?.data?.name;
  return (
    <>
      <PageHeader
        title="Chỉnh sửa đặc sản"
        subtitle={productName ? `Đang sửa: ${productName}` : "Cập nhật thông tin đặc sản"}
        onBack={() => list("products")}
      />
      <Form {...formProps} layout="vertical">
        <ProductFormFields />
        <div style={{ marginTop: 4 }}>
          <FormActionsBar onCancel={() => list("products")} saveText="Lưu thay đổi" saveButtonProps={saveButtonProps} />
        </div>
      </Form>
    </>
  );
}
