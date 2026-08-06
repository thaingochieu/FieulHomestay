import { useEffect, useState } from "react";
import { useNavigation } from "@refinedev/core";
import { Row, Col, Card, Statistic, Table, Tag, Typography, Spin } from "antd";
import { ShoppingCartOutlined, BankOutlined, CompassOutlined, ShopOutlined } from "@ant-design/icons";

const { Title } = Typography;

const statusColor = { new: "orange", confirmed: "blue", completed: "green", cancelled: "red" };
const statusLabel = { new: "Mới", confirmed: "Đã xác nhận", completed: "Hoàn thành", cancelled: "Đã hủy" };

async function apiFetch(path) {
  const token = localStorage.getItem("token");
  const res = await fetch(path, { headers: { Authorization: `Bearer ${token}` } });
  return res.json();
}

export function DashboardPage() {
  const { show } = useNavigation();
  const [orders, setOrders] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tours, setTours] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/orders"),
      apiFetch("/api/rooms"),
      apiFetch("/api/tours"),
      apiFetch("/api/products"),
    ]).then(([o, r, t, p]) => {
      setOrders(Array.isArray(o) ? o : []);
      setRooms(Array.isArray(r) ? r : []);
      setTours(Array.isArray(t) ? t : []);
      setProducts(Array.isArray(p) ? p : []);
      setLoading(false);
    });
  }, []);

  const newOrders = orders.filter(o => o.status === "new").length;
  const revenue = orders.filter(o => o.status !== "cancelled")
    .reduce((s, o) => s + (o.total_amount || 0), 0);
  const recentOrders = [...orders].sort((a, b) => b.id - a.id).slice(0, 8);

  const columns = [
    { title: "Mã đơn", dataIndex: "code", key: "code", render: v => <b style={{ color: "#3B6047" }}>{v}</b> },
    { title: "Khách hàng", dataIndex: "customer_name", key: "name" },
    { title: "Loại", dataIndex: "type", key: "type",
      render: v => ({ room: "🏠 Phòng", Tour: "🧭 Tour", product: "🛍️ Đặc sản" }[v] || v) },
    { title: "Tổng tiền", dataIndex: "total_amount", key: "total",
      render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Trạng thái", dataIndex: "status", key: "status",
      render: v => <Tag color={statusColor[v]}>{statusLabel[v] || v}</Tag> },
  ];

  if (loading) return <div style={{ textAlign: "center", padding: 80 }}><Spin size="large" /></div>;

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>Tổng quan</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Đơn hàng mới" value={newOrders}
              prefix={<ShoppingCartOutlined style={{ color: "#fa8c16" }} />}
              valueStyle={{ color: "#fa8c16" }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng đơn" value={orders.length}
              prefix={<ShoppingCartOutlined style={{ color: "#3B6047" }} />}
              valueStyle={{ color: "#3B6047" }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Doanh thu ước tính"
              value={revenue.toLocaleString("vi-VN") + " ₫"}
              valueStyle={{ color: "#3B6047", fontSize: 18 }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Row gutter={8}>
              <Col span={8}><Statistic title="Phòng" value={rooms.length} prefix={<BankOutlined />} /></Col>
              <Col span={8}><Statistic title="Tour" value={tours.length} prefix={<CompassOutlined />} /></Col>
              <Col span={8}><Statistic title="SP" value={products.length} prefix={<ShopOutlined />} /></Col>
            </Row>
          </Card>
        </Col>
      </Row>
      <Card title="Đơn hàng gần đây">
        <Table
          dataSource={recentOrders}
          columns={columns}
          rowKey="id"
          pagination={false}
          size="small"
          onRow={(r) => ({ onClick: () => show("orders", r.id), style: { cursor: "pointer" } })}
        />
      </Card>
    </div>
  );
}
