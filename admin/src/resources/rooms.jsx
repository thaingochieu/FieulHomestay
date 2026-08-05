import { useRef, useEffect, useState } from "react";
import { useTable, useForm } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Switch, Card, Typography,
  Image, Checkbox, Tag, Row, Col, Divider, Space, Tooltip,
} from "antd";
import { EditOutlined, PlusOutlined, DeleteOutlined, PictureOutlined } from "@ant-design/icons";
import "quill/dist/quill.snow.css";
import Quill from "quill";

const { Title } = Typography;

/* ===== AMENITY OPTIONS (no emoji) ===== */
const AMENITY_OPTIONS = [
  { value: "wifi", label: "WiFi" },
  { value: "dieu_hoa", label: "Điều hòa" },
  { value: "quat_tran", label: "Quạt trần" },
  { value: "nuoc_nong", label: "Nước nóng" },
  { value: "ban_cong", label: "Ban công / Hiên" },
  { value: "view_ruong", label: "View ruộng bậc thang" },
  { value: "view_nui", label: "View núi" },
  { value: "bep_lua", label: "Bếp lửa" },
  { value: "bon_ngam", label: "Bồn ngâm gỗ" },
  { value: "tu_do", label: "Tủ đồ" },
  { value: "bua_sang", label: "Bữa sáng" },
  { value: "bua_toi", label: "Bữa tối" },
  { value: "khan_tam", label: "Khăn tắm" },
  { value: "phong_rieng", label: "Phòng riêng" },
  { value: "wc_rieng", label: "WC riêng" },
];

/* ===== QUILL WYSIWYG EDITOR ===== */
function HtmlEditor({ value = "", onChange }) {
  const containerRef = useRef(null);
  const quillRef = useRef(null);
  const skipNextChange = useRef(false);

  useEffect(() => {
    if (quillRef.current || !containerRef.current) return;
    quillRef.current = new Quill(containerRef.current, {
      theme: "snow",
      placeholder: "Viết mô tả phòng...",
      modules: {
        toolbar: [
          [{ header: [2, 3, false] }],
          ["bold", "italic", "underline"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["blockquote", "link"],
          ["clean"],
        ],
      },
    });
    if (value) {
      quillRef.current.root.innerHTML = value;
    }
    quillRef.current.on("text-change", () => {
      if (skipNextChange.current) { skipNextChange.current = false; return; }
      const html = quillRef.current.root.innerHTML;
      onChange?.(html === "<p><br></p>" ? "" : html);
    });
  }, []);

  // Sync ngoai -> editor khi form reset / load
  useEffect(() => {
    const q = quillRef.current;
    if (!q) return;
    const current = q.root.innerHTML;
    const incoming = value || "";
    if (current !== incoming) {
      skipNextChange.current = true;
      q.root.innerHTML = incoming;
    }
  }, [value]);

  return (
    <div style={{ background: "#fff", borderRadius: 8, overflow: "hidden" }}>
      <div ref={containerRef} style={{ minHeight: 220 }} />
    </div>
  );
}

/* ===== IMAGE MANAGER ===== */
function ImageManager({ value, onChange }) {
  const [newUrl, setNewUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const list = Array.isArray(value) ? value : [];

  const addUrl = (url) => {
    const trimmed = url.trim();
    if (!trimmed || list.includes(trimmed)) return;
    onChange([...list, trimmed]);
  };

  const addFromInput = () => {
    newUrl.split(/\n|,/).forEach(u => addUrl(u));
    setNewUrl("");
  };

  const uploadFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(f => formData.append("files", f));
      const token = localStorage.getItem("token");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error("Upload thất bại");
      const { urls } = await res.json();
      const cur = Array.isArray(value) ? value : [];
      onChange([...cur, ...urls]);
    } catch (err) {
      alert("Upload lỗi: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const remove = (i) => onChange(list.filter((_, idx) => idx !== i));

  const move = (from, to) => {
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    // Thu thu file anh
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const imageFiles = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
      if (imageFiles.length > 0) { uploadFiles(imageFiles); return; }
    }
    // Fallback: URL text
    const text = e.dataTransfer.getData("text/plain") || e.dataTransfer.getData("text/uri-list");
    if (text) text.split(/\n/).forEach(u => addUrl(u));
  };

  return (
    <div>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: "none" }}
        onChange={e => { uploadFiles(e.target.files); e.target.value = ""; }}
      />

      {/* URL Input */}
      <Space.Compact style={{ width: "100%", marginBottom: 8 }}>
        <Input.TextArea
          autoSize={{ minRows: 1, maxRows: 4 }}
          placeholder="Dán URL ảnh (mỗi dòng 1 URL hoặc nhiều URL cách dấu phẩy)"
          value={newUrl}
          onChange={e => setNewUrl(e.target.value)}
          style={{ resize: "none" }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={addFromInput}
          style={{ background: "#3B6047", height: "auto" }}
        >
          Thêm
        </Button>
      </Space.Compact>

      {/* Drop zone: click to upload + drag-drop files */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? "#3B6047" : uploading ? "#faad14" : "#4096ff"}`,
          borderRadius: 8, padding: "20px 12px", marginBottom: 16,
          textAlign: "center", color: dragging ? "#3B6047" : uploading ? "#faad14" : "#4096ff",
          fontSize: 13, background: dragging ? "rgba(59,96,71,0.04)" : uploading ? "rgba(250,173,20,0.04)" : "rgba(64,150,255,0.02)",
          transition: "all .2s", cursor: "pointer",
        }}
      >
        <div style={{ fontSize: 28, marginBottom: 6 }}>🖼️</div>
        {uploading
          ? "⏳ Đang upload ảnh..."
          : dragging
          ? "📂 Thả ảnh vào đây"
          : <><b>Click để chọn ảnh</b> hoặc kéo thả file ảnh từ máy tính<br /><span style={{ fontSize: 11, color: "#aaa" }}>Hỗ trợ JPG, PNG, WebP — tối đa 8MB mỗi file</span></>
        }
      </div>

      {list.length === 0 && (
        <div style={{ textAlign: "center", padding: "24px", color: "#aaa" }}>
          <PictureOutlined style={{ fontSize: 32, display: "block", marginBottom: 8 }} />
          Chưa có ảnh nào. Thêm URL ảnh ở trên.
        </div>
      )}

      <Row gutter={[12, 12]}>
        {list.map((url, i) => (
          <Col key={url + i} xs={24} sm={12} md={8}>
            <div style={{
              position: "relative", borderRadius: 8, overflow: "hidden",
              border: "1px solid #f0f0f0", background: "#fafafa",
            }}>
              <Image
                src={url}
                alt={`Ảnh ${i + 1}`}
                style={{ width: "100%", height: 150, objectFit: "cover" }}
                fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDMwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNmNWY1ZjUiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiIgZmlsbD0iI2FhYSI+TG9pIGFuaDwvdGV4dD48L3N2Zz4="
              />
              {/* Actions */}
              <div style={{
                position: "absolute", top: 6, right: 6,
                display: "flex", gap: 4,
              }}>
                {i > 0 && (
                  <Tooltip title="Đặt làm ảnh bìa">
                    <Button size="small" onClick={() => move(i, 0)}
                      style={{ background: "rgba(255,255,255,0.9)", fontSize: 12 }}>
                      Bìa
                    </Button>
                  </Tooltip>
                )}
                <Button danger size="small" icon={<DeleteOutlined />}
                  onClick={() => remove(i)}
                  style={{ background: "rgba(255,255,255,0.9)" }} />
              </div>
              <div style={{ padding: "4px 8px 6px", fontSize: 11, color: "#888", background: "#fafafa" }}>
                {i === 0 && <Tag color="green" style={{ fontSize: 10, marginRight: 4 }}>Ảnh bìa</Tag>}
                <span style={{ wordBreak: "break-all" }}>
                  {url.length > 55 ? url.substring(0, 55) + "…" : url}
                </span>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}

/* ===== ROOM LIST ===== */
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
    { title: "", key: "actions", render: (_, r) =>
        <Button size="small" icon={<EditOutlined />} onClick={() => edit("rooms", r.id)}>Sửa</Button> },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>🏠 Quản lý phòng</Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={() => create("rooms")}
          style={{ background: "#3B6047" }}>
          Thêm phòng
        </Button>
      }
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

/* ===== SHARED FORM FIELDS ===== */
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
            <InputNumber style={{ width: "100%" }} min={0}
              formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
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
            <Input placeholder="Ví dụ: View núi, Bếp lửa" />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="Hiển thị trên web" name="is_visible" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>

      <Divider orientation="left">Thư viện ảnh</Divider>
      <Form.Item name="images">
        <ImageManager />
      </Form.Item>

      <Divider orientation="left">Tiện ích</Divider>
      <Form.Item name="amenities">
        <Checkbox.Group style={{ width: "100%" }}>
          <Row gutter={[8, 10]}>
            {AMENITY_OPTIONS.map(opt => (
              <Col xs={12} sm={8} md={6} key={opt.value}>
                <Checkbox value={opt.value}>{opt.label}</Checkbox>
              </Col>
            ))}
          </Row>
        </Checkbox.Group>
      </Form.Item>

      <Divider orientation="left">Mô tả chi tiết</Divider>
      <Form.Item name="description">
        <HtmlEditor />
      </Form.Item>
    </>
  );
}

/* ===== CREATE ===== */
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

/* ===== EDIT ===== */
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
