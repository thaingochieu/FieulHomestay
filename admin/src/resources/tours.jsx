import { useTable, useForm } from "@refinedev/antd";
import { useNavigation, useDelete } from "@refinedev/core";
import {
  Table, Button, Form, Input, Switch, Card, Typography,
  Image, Tag, Row, Col, Select, Space, Popconfirm,
} from "antd";
import {
  EditOutlined, DeleteOutlined, PlusOutlined, PictureOutlined, InfoCircleOutlined,
  AppstoreOutlined, FileTextOutlined, EyeOutlined, BulbOutlined,
} from "@ant-design/icons";
import ImageManager from "../components/ImageManager";
import HtmlEditor from "../components/HtmlEditor";
import PriceInput from "../components/PriceInput";
import NumberInput from "../components/NumberInput";
import PageHeader from "../components/PageHeader";
import FormSection from "../components/FormSection";
import FormActionsBar from "../components/FormActionsBar";

const { Title, Text } = Typography;

// Trích số giờ từ chuỗi thời lượng cũ (vd: "2 giờ tối" -> 2). Không tìm thấy số -> undefined.
function parseDurationHours(str) {
  if (str == null) return undefined;
  const m = String(str).match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : undefined;
}

export function TourList() {
  const { tableProps, tableQueryResult } = useTable({ resource: "tours", syncWithLocation: true });
  const { create, edit } = useNavigation();
  const { mutate: deleteTour } = useDelete();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 70,
      render: (v) => <><Tag style={{ fontFamily: "monospace", marginRight: 2 }}>T{String(v).padStart(3,'0')}</Tag><span style={{color:'#aaa',fontSize:11}}>#{v}</span></> },
    {
      title: "Ảnh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={64} height={42} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 64, height: 42, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><PictureOutlined style={{ color: "#ccc" }} /></div>;
      },
    },
    { title: "Tên Tour", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Giá", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Thời gian", dataIndex: "duration", key: "duration" },
    { title: "Hiển thị", dataIndex: "is_visible", key: "is_visible", render: v => <Switch checked={!!v} disabled size="small" /> },
    {
      title: "", key: "actions", width: 130,
      render: (_, r) => (
        <Space size={6}>
          <Button size="small" icon={<EditOutlined />} onClick={() => edit("tours", r.id)}>Sửa</Button>
          <Popconfirm
            title={`Xóa Tour "${r.name}"?`}
            description="Tour sẽ bị gỡ khỏi website ngay lập tức."
            okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}
            onConfirm={() => deleteTour({ resource: "tours", id: r.id }, { onSuccess: () => tableQueryResult.refetch() })}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Quản lý Tour</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("tours")} style={{ background: "#3B6047" }}>Thêm Tour</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function TourFormFields() {
  return (
    <Row gutter={24}>
      <Col xs={24} lg={16}>
        <FormSection
          icon={<InfoCircleOutlined />}
          title="Thông tin cơ bản"
          description="Tên, giá và thời lượng của Tour"
        >
          <Row gutter={16}>
            <Col xs={24} md={14}>
              <Form.Item label="Tên Tour" name="name" rules={[{ required: true, message: "Nhập tên Tour" }]}>
                <Input placeholder="Vd: Tour Khám Phá Bản Làng" />
              </Form.Item>
            </Col>
            <Col xs={24} md={10}>
              <Form.Item label="Giá / người (VND)" name="price" rules={[{ required: true, message: "Nhập giá Tour" }]}>
                <PriceInput style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={12} md={12}>
              <Form.Item
                label="Thời gian"
                name="duration"
                tooltip="Số giờ diễn ra Tour, vd: 4 cho nửa ngày, 8 cho cả ngày"
                getValueProps={(v) => ({ value: typeof v === "string" ? parseDurationHours(v) : v })}
              >
                <NumberInput suffix="giờ" min={0} allowDecimal placeholder="Vd: 4" />
              </Form.Item>
            </Col>
            <Col xs={12} md={12}>
              <Form.Item label="Số người tối đa" name="max_guests">
                <NumberInput suffix="người" min={1} max={100} placeholder="10" />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<PictureOutlined />}
          title="Thư viện ảnh"
          description="Ảnh đầu tiên sẽ là ảnh bìa hiển thị trong danh sách Tour"
        >
          <Form.Item name="images" style={{ marginBottom: 0 }}>
            <ImageManager />
          </Form.Item>
        </FormSection>

        <FormSection
          icon={<AppstoreOutlined />}
          title="Dịch vụ / Đặc điểm"
          description="Những gì đi kèm trong Tour, hiển thị dạng danh sách"
        >
          <Form.Item name="amenities" style={{ marginBottom: 0 }}>
            <Select mode="tags" style={{ width: "100%" }} placeholder="Gõ dịch vụ rồi Enter (Hướng dẫn, Bữa trưa, Di chuyển...)" tokenSeparators={[","]} />
          </Form.Item>
        </FormSection>

        <FormSection
          icon={<FileTextOutlined />}
          title="Mô tả chi tiết"
          description="Nội dung hiển thị ở trang chi tiết Tour"
          style={{ marginBottom: 0 }}
        >
          <Form.Item name="description" style={{ marginBottom: 0 }}>
            <HtmlEditor placeholder="Viết mô tả Tour..." />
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
              Bật để Tour xuất hiện công khai trên trang Tour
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
              <Text strong style={{ fontSize: 13 }}>Mẹo trình bày Tour</Text>
              <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 12.5, color: "#6b6f76" }}>
                <li>Nêu rõ điểm đến, hoạt động chính và mốc thời gian.</li>
                <li>Ghi rõ những gì đã bao gồm (ăn uống, di chuyển...).</li>
                <li>Số người tối đa giúp khách ước lượng độ riêng tư.</li>
              </ul>
            </div>
          </Space>
        </Card>
      </Col>
    </Row>
  );
}

export function TourCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "tours", action: "create" });
  const { list } = useNavigation();

  const onFinish = (values) => {
    const { duration, ...rest } = values;
    return formProps.onFinish?.({ ...rest, duration: duration != null ? `${duration} giờ` : "" });
  };

  return (
    <>
      <PageHeader
        title="Thêm Tour mới"
        subtitle="Tạo một Tour trải nghiệm để khách đặt lịch"
        onBack={() => list("tours")}
      />
      <Form {...formProps} onFinish={onFinish} layout="vertical" initialValues={{ is_visible: true, images: [], amenities: [] }}>
        <TourFormFields />
        <div style={{ marginTop: 4 }}>
          <FormActionsBar onCancel={() => list("tours")} saveText="Lưu Tour" saveButtonProps={saveButtonProps} />
        </div>
      </Form>
    </>
  );
}

export function TourEdit() {
  const { formProps, saveButtonProps, query } = useForm({ resource: "tours", action: "edit" });
  const { list } = useNavigation();
  const tour = query?.data?.data;

  const onFinish = (values) => {
    const { duration, ...rest } = values;
    return formProps.onFinish?.({ ...rest, duration: duration != null ? `${duration} giờ` : "" });
  };

  return (
    <>
      <PageHeader
        title="Chỉnh sửa Tour"
        subtitle={tour?.name ? `Đang sửa: ${tour.name}` : "Cập nhật thông tin Tour"}
        onBack={() => list("tours")}
      />
      <Form {...formProps} onFinish={onFinish} layout="vertical">
        <TourFormFields />
        <div style={{ marginTop: 4 }}>
          <FormActionsBar onCancel={() => list("tours")} saveText="Lưu thay đổi" saveButtonProps={saveButtonProps} />
        </div>
      </Form>
    </>
  );
}
