import { useState, useEffect } from "react";
import { useTable, useForm } from "@refinedev/antd";
import { useNavigation, useDelete } from "@refinedev/core";
import {
  Table, Button, Form, Input, Switch, Card, Typography,
  Image, Tag, Row, Col, Select, Space, Popconfirm,
} from "antd";
import {
  EditOutlined, DeleteOutlined, PlusOutlined, PictureOutlined, InfoCircleOutlined,
  AppstoreOutlined, FileTextOutlined, EyeOutlined, BulbOutlined, StarOutlined,
} from "@ant-design/icons";
import ImageManager from "../components/ImageManager";
import HtmlEditor from "../components/HtmlEditor";
import PriceInput from "../components/PriceInput";
import NumberInput from "../components/NumberInput";
import PageHeader from "../components/PageHeader";
import FormSection from "../components/FormSection";
import FormActionsBar from "../components/FormActionsBar";

const { Title, Text } = Typography;

export function RoomList() {
  const { tableProps, tableQueryResult } = useTable({ resource: "rooms", syncWithLocation: true });
  const { create, edit } = useNavigation();
  const { mutate: deleteRoom } = useDelete();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60,
      render: (v) => <><Tag style={{ fontFamily: "monospace", marginRight: 2 }}>R{String(v).padStart(3,'0')}</Tag><span style={{color:'#aaa',fontSize:11}}>#{v}</span></> },
    {
      title: "Ảnh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={64} height={42} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 64, height: 42, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PictureOutlined style={{ color: "#ccc" }} />
            </div>;
      },
    },
    { title: "Tên phòng", dataIndex: "name", key: "name", render: v => <b>{v}</b> },
    { title: "Giá", dataIndex: "price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Sức chứa", dataIndex: "capacity", key: "capacity" },
    { title: "Hiển thị", dataIndex: "is_visible", key: "is_visible", render: v => <Switch checked={!!v} disabled size="small" /> },
    {
      title: "", key: "actions", width: 130,
      render: (_, r) => (
        <Space size={6}>
          <Button size="small" icon={<EditOutlined />} onClick={() => edit("rooms", r.id)}>Sửa</Button>
          <Popconfirm
            title={`Xóa phòng "${r.name}"?`}
            description="Phòng sẽ bị gỡ khỏi website ngay lập tức."
            okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}
            onConfirm={() => deleteRoom({ resource: "rooms", id: r.id }, { onSuccess: () => tableQueryResult.refetch() })}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Quản lý phòng</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("rooms")} style={{ background: "#3B6047" }}>Thêm phòng</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

function RoomFormFields() {
  const [tagOptions, setTagOptions] = useState([]);

  // Nạp toàn bộ "đặc điểm nổi bật" đã dùng ở các phòng khác để gợi ý tái sử dụng
  useEffect(() => {
    fetch("/api/rooms")
      .then(r => r.json())
      .then(rooms => {
        const all = (Array.isArray(rooms) ? rooms : []).flatMap(r => r.tags || []);
        const unique = Array.from(new Set(all)).sort((a, b) => a.localeCompare(b, "vi"));
        setTagOptions(unique.map(t => ({ value: t, label: t })));
      })
      .catch(() => {});
  }, []);

  return (
    <Row gutter={24}>
      <Col xs={24} lg={16}>
        <FormSection
          icon={<InfoCircleOutlined />}
          title="Thông tin cơ bản"
          description="Tên, giá và sức chứa của phòng"
        >
          <Row gutter={16}>
            <Col xs={24} md={14}>
              <Form.Item label="Tên phòng" name="name" rules={[{ required: true, message: "Nhập tên phòng" }]}>
                <Input placeholder="Vd: Nhà Sàn Chăm" />
              </Form.Item>
            </Col>
            <Col xs={24} md={10}>
              <Form.Item label="Giá / đêm (VND)" name="price" rules={[{ required: true, message: "Nhập giá phòng" }]}>
                <PriceInput style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={12} md={12}>
              <Form.Item label="Người lớn" name="adults">
                <NumberInput suffix="người" min={1} max={20} placeholder="2" />
              </Form.Item>
            </Col>
            <Col xs={12} md={12}>
              <Form.Item label="Trẻ em" name="children">
                <NumberInput suffix="người" min={0} max={10} placeholder="0" />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<PictureOutlined />}
          title="Thư viện ảnh"
          description="Ảnh đầu tiên sẽ là ảnh bìa hiển thị trong danh sách phòng"
        >
          <Form.Item name="images" style={{ marginBottom: 0 }}>
            <ImageManager />
          </Form.Item>
        </FormSection>

        <FormSection
          icon={<AppstoreOutlined />}
          title="Tiện ích"
          description="Các tiện nghi có trong phòng, hiển thị dạng danh sách"
        >
          <Form.Item name="amenities" style={{ marginBottom: 0 }}>
            <Select mode="tags" style={{ width: "100%" }} placeholder="Gõ tiện ích rồi Enter (WiFi, Điều hòa, View ruộng...)" tokenSeparators={[","]} />
          </Form.Item>
        </FormSection>

        <FormSection
          icon={<FileTextOutlined />}
          title="Mô tả chi tiết"
          description="Nội dung hiển thị ở trang chi tiết phòng"
          style={{ marginBottom: 0 }}
        >
          <Form.Item name="description" style={{ marginBottom: 0 }}>
            <HtmlEditor placeholder="Viết mô tả phòng..." />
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
              Bật để phòng xuất hiện công khai trên trang đặt phòng
            </Text>
            <Form.Item name="is_visible" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
          </div>
        </Card>

        <FormSection
          icon={<StarOutlined />}
          title="Đặc điểm nổi bật"
          description="Chọn từ tag đã dùng ở phòng khác, hoặc gõ để thêm tag mới"
        >
          <Form.Item name="tags" style={{ marginBottom: 0 }}>
            <Select
              mode="tags"
              style={{ width: "100%" }}
              placeholder="Vd: View núi, Bếp lửa..."
              options={tagOptions}
              tokenSeparators={[","]}
              filterOption={(input, opt) => (opt?.value || "").toLowerCase().includes(input.toLowerCase())}
            />
          </Form.Item>
        </FormSection>

        <Card style={{ background: "#FBF8F0", border: "1px solid #F1EAD6" }} styles={{ body: { padding: 20 } }}>
          <Space align="start" size={10}>
            <BulbOutlined style={{ color: "#D9A441", fontSize: 16, marginTop: 2 }} />
            <div>
              <Text strong style={{ fontSize: 13 }}>Mẹo trình bày phòng</Text>
              <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 12.5, color: "#6b6f76" }}>
                <li>Dùng 4–5 ảnh rõ nét, đủ sáng cho mỗi phòng.</li>
                <li>Mô tả nên nêu view, hướng nắng và cách bố trí giường.</li>
                <li>Đặc điểm nổi bật nên tái dùng tag có sẵn để đồng bộ giữa các phòng.</li>
              </ul>
            </div>
          </Space>
        </Card>
      </Col>
    </Row>
  );
}

export function RoomCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "rooms", action: "create" });
  const { list } = useNavigation();
  return (
    <>
      <PageHeader
        title="Thêm phòng mới"
        subtitle="Tạo một phòng để hiển thị trên trang đặt phòng"
        onBack={() => list("rooms")}
      />
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], amenities: [], tags: [], adults: 2, children: 0 }}>
        <RoomFormFields />
        <div style={{ marginTop: 4 }}>
          <FormActionsBar onCancel={() => list("rooms")} saveText="Lưu phòng" saveButtonProps={saveButtonProps} />
        </div>
      </Form>
    </>
  );
}

export function RoomEdit() {
  const { formProps, saveButtonProps, query } = useForm({ resource: "rooms", action: "edit" });
  const { list } = useNavigation();
  const roomName = query?.data?.data?.name;
  return (
    <>
      <PageHeader
        title="Chỉnh sửa phòng"
        subtitle={roomName ? `Đang sửa: ${roomName}` : "Cập nhật thông tin phòng"}
        onBack={() => list("rooms")}
      />
      <Form {...formProps} layout="vertical">
        <RoomFormFields />
        <div style={{ marginTop: 4 }}>
          <FormActionsBar onCancel={() => list("rooms")} saveText="Lưu thay đổi" saveButtonProps={saveButtonProps} />
        </div>
      </Form>
    </>
  );
}
