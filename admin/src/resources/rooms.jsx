import { useState } from "react";
import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import {
  Table, Space, Button, Form, Input, InputNumber, Switch, Card, Typography,
  Tabs, Image, Checkbox, Tag, Row, Col, Divider,
} from "antd";
import { EditOutlined, PlusOutlined, DeleteOutlined, PictureOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;
const { TextArea } = Input;

// Danh sach tien ich pho bien
const AMENITY_OPTIONS = [
  { value: "wifi", label: "📶 WiFi" },
  { value: "dieu_hoa", label: "❄️ Điều hòa" },
  { value: "quat_tran", label: "🌀 Quạt trần" },
  { value: "nuoc_nong", label: "🚿 Nước nóng" },
  { value: "ban_cong", label: "🌿 Ban công/hiên" },
  { value: "view_ruong", label: "🌾 View ruộng bậc thang" },
  { value: "view_nui", label: "⛰️ View núi" },
  { value: "bep_lua", label: "🔥 Bếp lửa" },
  { value: "bon_ngam", label: "🛁 Bồn ngâm gỗ" },
  { value: "tu_do", label: "👕 Tủ đồ" },
  { value: "bua_sang", label: "🍚 Bữa sáng" },
  { value: "bua_toi", label: "🍲 Bữa tối" },
  { value: "khan_tam", label: "🛁 Khăn tắm" },
  { value: "phong_rieng", label: "🚪 Phòng riêng" },
  { value: "wc_rieng", label: "🚽 WC riêng" },
];

// Component quan ly anh
function ImageManager({ value = [], onChange }) {
  const [newUrl, setNewUrl] = useState("");
  const list = Array.isArray(value) ? value : [];
  const add = () => {
    if (!newUrl.trim()) return;
    onChange([...list, newUrl.trim()]);
    setNewUrl("");
  };
  const remove = (i) => onChange(list.filter((_, idx) => idx !== i));
  return (
    <div>
      <Space.Compact style={{ width: "100%", marginBottom: 12 }}>
        <Input
          placeholder="Dán URL ảnh vào đây (https://...)"
          value={newUrl}
          onChange={e => setNewUrl(e.target.value)}
          onPressEnter={add}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={add} style={{ background: "#3B6047" }}>
          Thêm
        </Button>
      </Space.Compact>
      {list.length === 0 && (
        <div style={{ textAlign: "center", padding: "24px", color: "#aaa", border: "1px dashed #d9d9d9", borderRadius: 8 }}>
          <PictureOutlined style={{ fontSize: 32, display: "block", marginBottom: 8 }} />
          Chưa có ảnh nào. Thêm URL ảnh ở trên.
        </div>
      )}
      <Row gutter={[12, 12]}>
        {list.map((url, i) => (
          <Col key={i} xs={24} sm={12} md={8}>
            <div style={{ position: "relative", borderRadius: 8, overflow: "hidden", border: "1px solid #f0f0f0" }}>
              <Image
                src={url}
                alt={`Ảnh ${i + 1}`}
                style={{ width: "100%", height: 140, objectFit: "cover" }}
                fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIGZpbGw9IiNmNWY1ZjUiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSI4IiBmaWxsPSIjYWFhIj5Mb2kgYW5oPC90ZXh0Pjwvc3ZnPg=="
              />
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
                onClick={() => remove(i)}
                style={{ position: "absolute", top: 6, right: 6, background: "rgba(255,255,255,0.9)" }}
              />
              <div style={{ padding: "4px 8px", fontSize: 11, color: "#888", background: "#fafafa" }}>
                {i === 0 && <Tag color="green" style={{ fontSize: 10 }}>Ảnh bìa</Tag>}
                <span style={{ wordBreak: "break-all" }}>{url.substring(0, 50)}{url.length > 50 ? "..." : ""}</span>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}

// Component HTML editor + preview
function HtmlEditor({ value = "", onChange }) {
  return (
    <Tabs
      items={[
        {
          key: "edit",
          label: "✏️ Soạn HTML",
          children: (
            <div>
              <Text type="secondary" style={{ display: "block", marginBottom: 8, fontSize: 12 }}>
                Gõ HTML trực tiếp. Hỗ trợ: &lt;h2&gt;, &lt;h3&gt;, &lt;p&gt;, &lt;ul&gt;&lt;li&gt;, &lt;strong&gt;, &lt;em&gt;, &lt;br&gt;
              </Text>
              <TextArea
                value={value}
                onChange={e => onChange(e.target.value)}
                rows={12}
                style={{ fontFamily: "monospace", fontSize: 13 }}
                placeholder={'<h2>Về căn phòng</h2>\n<p>Nhà Sàn Chàm là không gian lớn nhất tại Fieul, giữ nguyên khung nhà sàn hơn 30 năm tuổi...</p>\n\n<h3>Đặc điểm nổi bật</h3>\n<ul>\n  <li>Cửa sổ mở ra thung lũng</li>\n  <li>Sàn gỗ nguyên bản</li>\n</ul>'}
              />
            </div>
          ),
        },
        {
          key: "preview",
          label: "👁️ Xem trước",
          children: (
            <div
              className="room-prose"
              style={{
                minHeight: 200, padding: 16, border: "1px solid #f0f0f0", borderRadius: 8,
                background: "#fafafa", lineHeight: 1.7,
              }}
              dangerouslySetInnerHTML={{ __html: value || '<p style="color:#aaa">Chưa có nội dung</p>' }}
            />
          ),
        },
      ]}
    />
  );
}

// ---- LIST ----
export function RoomList() {
  const { tableProps } = useTable({ resource: "rooms", syncWithLocation: true });
  const { create, edit } = useNavigation();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    {
      title: "Ảnh", key: "img", width: 80,
      render: (_, r) => {
        const imgs = Array.isArray(r.images) ? r.images : [];
        return imgs[0]
          ? <Image src={imgs[0]} width={60} height={40} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 60, height: 40, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><PictureOutlined style={{ color: "#ccc" }} /></div>;
      }
    },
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

// ---- SHARED FORM FIELDS ----
function RoomFormFields() {
  return (
    <>
      <Divider orientation="left">Thông tin cơ bản</Divider>
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Form.Item label="Tên phòng" name="name" rules={[{ required: true, message: "Nhập tên phòng" }]}>
            <Input placeholder="Vd: Nhà Sàn Chàm" />
          </Form.Item>
        </Col>
        <Col xs={12} md={5}>
          <Form.Item label="Giá (VNĐ)" name="price" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} min={0} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
          </Form.Item>
        </Col>
        <Col xs={12} md={5}>
          <Form.Item label="Sức chứa" name="capacity">
            <Input placeholder="Vd: 2-4 khách" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={24} md={18}>
          <Form.Item label="Tags" name="tags">
            <Input placeholder='Nhập rồi Enter — hoặc để trống. Ví dụ: View núi, Bếp lửa' />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="Hiển thị trên web" name="is_visible" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>

      <Divider orientation="left">Thư viện ảnh</Divider>
      <Form.Item name="images" label={null}>
        <Form.Item name="images" noStyle>
          {({ value, onChange } = {}) => null}
        </Form.Item>
      </Form.Item>
      <Form.Item name="images">
        <ImageManager />
      </Form.Item>

      <Divider orientation="left">Tiện ích & Đặc tính</Divider>
      <Form.Item name="amenities">
        <Checkbox.Group style={{ width: "100%" }}>
          <Row gutter={[8, 8]}>
            {AMENITY_OPTIONS.map(opt => (
              <Col xs={12} sm={8} md={6} key={opt.value}>
                <Checkbox value={opt.value}>{opt.label}</Checkbox>
              </Col>
            ))}
          </Row>
        </Checkbox.Group>
      </Form.Item>

      <Divider orientation="left">Mô tả chi tiết (HTML)</Divider>
      <Form.Item name="description">
        <HtmlEditor />
      </Form.Item>
    </>
  );
}

// ---- CREATE ----
export function RoomCreate() {
  const { formProps, saveButtonProps } = useForm({ resource: "rooms", action: "create" });
  return (
    <Card title="Thêm phòng mới">
      <Form {...formProps} layout="vertical" initialValues={{ is_visible: true, images: [], amenities: [] }}>
        <RoomFormFields />
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Lưu phòng</Button>
      </Form>
    </Card>
  );
}

// ---- EDIT ----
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
