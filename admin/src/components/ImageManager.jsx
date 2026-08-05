import { useRef, useState } from "react";
import { Button, Image, Input, Row, Col, Tag, Tooltip, Space } from "antd";
import { PlusOutlined, DeleteOutlined, PictureOutlined } from "@ant-design/icons";

export default function ImageManager({ value, onChange }) {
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
      onChange([...list, ...urls]);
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
    if (e.dataTransfer.files?.length > 0) {
      const imgs = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
      if (imgs.length > 0) { uploadFiles(imgs); return; }
    }
    const text = e.dataTransfer.getData("text/plain") || e.dataTransfer.getData("text/uri-list");
    if (text) text.split(/\n/).forEach(u => addUrl(u));
  };

  return (
    <div>
      <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: "none" }}
        onChange={e => { uploadFiles(e.target.files); e.target.value = ""; }} />

      <Space.Compact style={{ width: "100%", marginBottom: 8 }}>
        <Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }}
          placeholder="Dán URL ảnh (mỗi dòng hoặc cách dấu phẩy)"
          value={newUrl} onChange={e => setNewUrl(e.target.value)} style={{ resize: "none" }} />
        <Button type="primary" icon={<PlusOutlined />}
          onClick={() => { newUrl.split(/\n|,/).forEach(u => addUrl(u)); setNewUrl(""); }}
          style={{ background: "#3B6047", height: "auto" }}>Thêm</Button>
      </Space.Compact>

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? "#3B6047" : uploading ? "#faad14" : "#4096ff"}`,
          borderRadius: 8, padding: "16px 12px", marginBottom: 16,
          textAlign: "center", color: dragging ? "#3B6047" : uploading ? "#faad14" : "#4096ff",
          fontSize: 13, cursor: "pointer",
          background: dragging ? "rgba(59,96,71,0.04)" : "rgba(64,150,255,0.02)",
          transition: "all .2s",
        }}>
        <div style={{ fontSize: 26, marginBottom: 4 }}>🖼️</div>
        {uploading ? "⏳ Đang upload..." : dragging ? "📂 Thả ảnh vào đây"
          : <><b>Click để chọn ảnh</b> hoặc kéo thả file từ máy tính<br />
            <span style={{ fontSize: 11, color: "#aaa" }}>JPG, PNG, WebP — tối đa 8MB/file</span></>}
      </div>

      {list.length === 0 && (
        <div style={{ textAlign: "center", padding: "20px", color: "#aaa" }}>
          <PictureOutlined style={{ fontSize: 28, display: "block", marginBottom: 6 }} />
          Chưa có ảnh nào
        </div>
      )}

      <Row gutter={[12, 12]}>
        {list.map((url, i) => (
          <Col key={url + i} xs={24} sm={12} md={8}>
            <div style={{ position: "relative", borderRadius: 8, overflow: "hidden", border: "1px solid #f0f0f0", background: "#fafafa" }}>
              <Image src={url} alt={`Ảnh ${i + 1}`} style={{ width: "100%", height: 140, objectFit: "cover" }}
                fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE0MCIgdmlld0JveD0iMCAwIDIwMCAxNDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNDAiIGZpbGw9IiNmNWY1ZjUiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiIgZmlsbD0iI2FhYSI+TG9pIGFuaDwvdGV4dD48L3N2Zz4=" />
              <div style={{ position: "absolute", top: 6, right: 6, display: "flex", gap: 4 }}>
                {i > 0 && (
                  <Tooltip title="Đặt làm ảnh bìa">
                    <Button size="small" onClick={() => move(i, 0)} style={{ background: "rgba(255,255,255,0.9)", fontSize: 11 }}>Bìa</Button>
                  </Tooltip>
                )}
                <Button danger size="small" icon={<DeleteOutlined />} onClick={() => remove(i)} style={{ background: "rgba(255,255,255,0.9)" }} />
              </div>
              <div style={{ padding: "4px 8px 6px", fontSize: 11, color: "#888" }}>
                {i === 0 && <Tag color="green" style={{ fontSize: 10 }}>Ảnh bìa</Tag>}
                <span style={{ wordBreak: "break-all" }}>{url.length > 50 ? url.slice(0, 50) + "…" : url}</span>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}
