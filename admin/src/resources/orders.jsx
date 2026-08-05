import { useTable } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { useNavigation, useCustomMutation } from "@refinedev/core";
import { Table, Button, Tag, Card, Typography, Descriptions, Space, Select, Spin } from "antd";
import { EyeOutlined } from "@ant-design/icons";

const { Title } = Typography;
const statusColor = { new: "orange", confirmed: "blue", completed: "green", cancelled: "red" };
const statusLabel = { new: "Mới", confirmed: "Đã xác nhận", completed: "Hoàn thành", cancelled: "Đã hủy" };
const typeLabel = { room: "🏠 Phòng", tour: "🧭 Tour", product: "🛍️ Đặc sản" };

export function OrderList() {
  const { tableProps } = useTable({ resource: "orders", syncWithLocation: true });
  const { show } = useNavigation();

  const columns = [
    { title: "Mã đơn", dataIndex: "code", key: "code", render: v => <b style={{ color: "#3B6047" }}>{v}</b> },
    { title: "Khách hàng", dataIndex: "customer_name", key: "customer_name" },
    { title: "SĐT", dataIndex: "customer_phone", key: "phone" },
    { title: "Loại", dataIndex: "type", key: "type", render: v => typeLabel[v] || v },
    { title: "Tổng tiền", dataIndex: "total_amount", key: "total",
      render: v => v?.toLocaleString("vi-VN") + " ₫" },
    { title: "Trạng thái", dataIndex: "status", key: "status",
      render: v => <Tag color={statusColor[v]}>{statusLabel[v] || v}</Tag> },
    { title: "", key: "actions", render: (_, r) =>
      <Button size="small" icon={<EyeOutlined />} onClick={() => show("orders", r.id)}>Xem</Button> },
  ];

  return (
    <Card title={<Title level={4} style={{ margin: 0 }}>📋 Quản lý Đơn hàng</Title>}>
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" />
    </Card>
  );
}

export function OrderShow() {
  const { queryResult } = useShow({ resource: "orders" });
  const { mutate: updateStatus } = useCustomMutation();
  const order = queryResult?.data?.data;

  if (queryResult?.isLoading) return <Spin />;
  if (!order) return <div>Không tìm thấy đơn hàng</div>;

  const handleStatusChange = (status) => {
    updateStatus({ url: `/api/orders/${order.id}`, method: "put", values: { status } });
  };

  return (
    <Card title={`Đơn hàng #${order.code}`}>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Khách hàng">{order.customer_name}</Descriptions.Item>
          <Descriptions.Item label="Số điện thoại">{order.customer_phone}</Descriptions.Item>
          <Descriptions.Item label="Email">{order.customer_email}</Descriptions.Item>
          <Descriptions.Item label="Loại">{typeLabel[order.type] || order.type}</Descriptions.Item>
          <Descriptions.Item label="Tổng tiền">{order.total_amount?.toLocaleString("vi-VN")} ₫</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <Space>
              <Tag color={statusColor[order.status]}>{statusLabel[order.status]}</Tag>
              <Select
                value={order.status}
                onChange={handleStatusChange}
                style={{ width: 160 }}
                options={Object.entries(statusLabel).map(([v, l]) => ({ value: v, label: l }))}
              />
            </Space>
          </Descriptions.Item>
          {order.notes && <Descriptions.Item label="Ghi chú" span={2}>{order.notes}</Descriptions.Item>}
        </Descriptions>

        {order.items?.length > 0 && (
          <Card title="Chi tiết sản phẩm" size="small">
            <Table
              dataSource={order.items}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: "Tên", dataIndex: "item_name", key: "name" },
                { title: "SL", dataIndex: "quantity", key: "qty" },
                { title: "Đơn giá", dataIndex: "unit_price", key: "price", render: v => v?.toLocaleString("vi-VN") + " ₫" },
                { title: "Thành tiền", key: "total", render: (_, r) => ((r.quantity || 1) * (r.unit_price || 0)).toLocaleString("vi-VN") + " ₫" },
              ]}
            />
          </Card>
        )}
      </Space>
    </Card>
  );
}
