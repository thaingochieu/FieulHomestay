import { useState, useEffect, useRef } from "react";
import { useTable, useForm } from "@refinedev/antd";
import { useShow, useNavigation } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Card, Typography,
  Tag, Row, Col, Divider, Select, Space, Descriptions, message,
} from "antd";
import { PlusOutlined, EditOutlined, ArrowLeftOutlined, SearchOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const STATUS_MAP = {
  new:        { color: "blue",    label: "Moi" },
  confirmed:  { color: "orange",  label: "Da xác nhận" },
  checked_in: { color: "purple",  label: "Dang su dung" },
  completed:  { color: "green",   label: "Hoan thanh" },
  cancelled:  { color: "red",     label: "đã hủy" },
};

const PAYMENT_STATUS_MAP = {
  pending:  { color: "default", label: "Chua TT" },
  paid:     { color: "green",   label: "Da TT" },
  refunded: { color: "orange",  label: "Hoan tien" },
};

const TYPE_MAP = { room: "Room o", Tour: "Tour", product: "đặc sản" };

const apiUpdateStatus = async (orderId, status) => {
  const token = localStorage.getItem("token");
  const res = await fetch("/api/orders/" + orderId + "/status", {
    method: "PUT",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
    body: JSON.stringify({ status }),
  });
  return res.ok;
};

/* ===== ORDER LIST ===== */
export function OrderList() {
  const { tableProps, tableQueryResult, setFilters } = useTable({
    resource: "orders",
    syncWithLocation: true,
  });
  const { show, create, edit } = useNavigation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const searchTimer = useRef(null);

  const applyFilters = (q, status) => {
    const filters = [];
    if (q) filters.push({ field: "q", value: q, operator: "eq" });
    if (status) filters.push({ field: "status", value: status, operator: "eq" });
    setFilters(filters, "replace");
  };

  const handleSearch = (value) => {
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => applyFilters(value, statusFilter), 400);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value || null);
    applyFilters(search, value || null);
  };

  const handleInlineStatus = async (record, newStatus, e) => {
    e?.stopPropagation();
    const ok = await apiUpdateStatus(record.id, newStatus);
    if (ok) { message.success("cập nhật thành công"); tableQueryResult.refetch(); }
    else message.error("cập nhật thất bại");
  };

  const columns = [
    {
      title: "mã đơn", dataIndex: "code", key: "code", sorter: true,
      render: (v, r) => (
        <a style={{ fontFamily: "monospace", fontWeight: 700, color: "#3B6047" }}
          onClick={e => { e.stopPropagation(); show("orders", r.id); }}>{v}</a>
      ),
    },
    { title: "Loai", dataIndex: "type", key: "type", width: 90, render: v => TYPE_MAP[v] || v },
    { title: "khách hàng", dataIndex: "customer_name", key: "customer_name", sorter: true },
    { title: "SDT", dataIndex: "customer_phone", key: "customer_phone" },
    { title: "Day den", dataIndex: "date_from", key: "date_from", sorter: true, width: 110 },
    {
      title: "trạng thái", key: "status", width: 155,
      render: (_, r) => (
        <Select
          value={r.status} size="small" style={{ width: 148 }}
          onClick={e => e.stopPropagation()}
          onChange={(v, e) => handleInlineStatus(r, v)}
        >
          {Object.entries(STATUS_MAP).map(([v, { label, color }]) => (
            <Select.Option key={v} value={v}>
              <Tag color={color} style={{ marginRight: 0 }}>{label}</Tag>
            </Select.Option>
          ))}
        </Select>
      ),
    },
    {
      title: "thanh toán", dataIndex: "payment_status", key: "payment_status", width: 110,
      render: v => { const s = PAYMENT_STATUS_MAP[v] || {}; return <Tag color={s.color}>{s.label || v}</Tag>; },
    },
    {
      title: "Tong tien", dataIndex: "total_amount", key: "total_amount", sorter: true, width: 120,
      render: v => v?.toLocaleString("vi-VN") + " d",
    },
    {
      title: "", key: "actions", width: 42,
      render: (_, r) => (
        <Button size="small" icon={<EditOutlined />}
          onClick={e => { e.stopPropagation(); edit("orders", r.id); }} />
      ),
    },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>đơn hàng</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("orders")} style={{ background: "#3B6047" }}>Tao don thu cong</Button>}
    >
      <Space style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Input.Search
          placeholder="Tim theo ten khach, SDT, mã đơn, Products..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 340 }}
          allowClear
        />
        <Select allowClear placeholder="Filter trạng thái" style={{ width: 155 }} onChange={handleStatusFilter}>
          {Object.entries(STATUS_MAP).map(([v, { label, color }]) => (
            <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
          ))}
        </Select>
      </Space>
      <Table
        {...tableProps}
        columns={columns}
        rowKey="id"
        size="middle"
        scroll={{ x: 900 }}
        onRow={(r) => ({ onClick: () => show("orders", r.id), style: { cursor: "pointer" } })}
      />
    </Card>
  );
}

/* ===== ORDER SHOW ===== */
export function OrderShow() {
  const { query } = useShow({ resource: "orders" });
  const { list, edit } = useNavigation();
  const [statusVal, setStatusVal] = useState(null);
  const [payStatusVal, setPayStatusVal] = useState(null);
  const [saving, setSaving] = useState(false);

  const order = query?.data?.data;
  const items = order?.items || [];

  useEffect(() => {
    if (order) { setStatusVal(order.status); setPayStatusVal(order.payment_status); }
  }, [order?.id]);

  const applyStatus = async () => {
    setSaving(true);
    const ok = await apiUpdateStatus(order.id, statusVal);
    if (ok) message.success("cập nhật thành công"); else message.error("thất bại");
    setSaving(false);
  };

  const applyPayStatus = async () => {
    setSaving(true);
    const token = localStorage.getItem("token");
    const res = await fetch("/api/orders/" + order.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ payment_status: payStatusVal }),
    });
    if (res.ok) message.success("cập nhật thành công"); else message.error("thất bại");
    setSaving(false);
  };

  if (query?.isLoading) return <Card><Text type="secondary">đang tải...</Text></Card>;
  if (!order) return <Card><Text type="danger">không tìm thấy đơn hàng</Text></Card>;

  const s = STATUS_MAP[order.status] || {};

  return (
    <Card
      title={
        <Space>
          <Button icon={<ArrowLeftOutlined />} size="small" onClick={() => list("orders")} />
          <span>chi tiết <b style={{ fontFamily: "monospace" }}>{order.code}</b></span>
          <Tag color={s.color}>{s.label || order.status}</Tag>
        </Space>
      }
      extra={<Button icon={<EditOutlined />} onClick={() => edit("orders", order.id)}>Chinh Edit</Button>}
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Card size="small" title="trạng thái đơn hàng">
            <Space>
              <Select value={statusVal} onChange={setStatusVal} style={{ width: 185 }}>
                {Object.entries(STATUS_MAP).map(([v, { label, color }]) => (
                  <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
                ))}
              </Select>
              <Button type="primary" size="small" loading={saving} onClick={applyStatus} style={{ background: "#3B6047" }}>Save</Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card size="small" title="trạng thái thanh toán">
            <Space>
              <Select value={payStatusVal} onChange={setPayStatusVal} style={{ width: 185 }}>
                {Object.entries(PAYMENT_STATUS_MAP).map(([v, { label, color }]) => (
                  <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
                ))}
              </Select>
              <Button type="primary" size="small" loading={saving} onClick={applyPayStatus} style={{ background: "#3B6047" }}>Save</Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Descriptions bordered size="small" column={{ xs: 1, md: 2 }} style={{ marginBottom: 16 }}>
        <Descriptions.Item label="loại đơn">{TYPE_MAP[order.type] || order.type}</Descriptions.Item>
        <Descriptions.Item label="nguồn">{order.source}</Descriptions.Item>
        <Descriptions.Item label="khách hàng">{order.customer_name}</Descriptions.Item>
        <Descriptions.Item label="SDT">{order.customer_phone}</Descriptions.Item>
        {order.customer_email && <Descriptions.Item label="Email">{order.customer_email}</Descriptions.Item>}
        <Descriptions.Item label="Kenh">{order.contact_channel}</Descriptions.Item>
        {order.date_from && <Descriptions.Item label="Day den">{order.date_from}</Descriptions.Item>}
        {order.date_to && <Descriptions.Item label="Day di">{order.date_to}</Descriptions.Item>}
        {order.guests && <Descriptions.Item label="Khach">{order.guests}</Descriptions.Item>}
        <Descriptions.Item label="PTTT">{order.payment_method || "—"}</Descriptions.Item>
        <Descriptions.Item label="Tao luc">{order.created_at}</Descriptions.Item>
      </Descriptions>

      <Title level={5}>danh sách dịch vụ / Products</Title>
      <Table
        dataSource={items} rowKey="id" size="small" pagination={false}
        columns={[
          { title: "Ma SP", dataIndex: "item_code", key: "item_code", width: 70,
            render: v => v ? <Tag style={{ fontFamily: "monospace" }}>{v}</Tag> : "—" },
          { title: "Ten", dataIndex: "item_name", key: "item_name" },
          { title: "Loai", dataIndex: "item_type", key: "item_type", width: 80, render: v => TYPE_MAP[v] || v },
          { title: "SL", dataIndex: "quantity", key: "quantity", width: 50 },
          { title: "Don gia", dataIndex: "unit_price", key: "unit_price",
            render: v => v?.toLocaleString("vi-VN") + " d" },
          { title: "thành tiền", key: "sub",
            render: (_, r) => (r.unit_price * r.quantity).toLocaleString("vi-VN") + " d" },
        ]}
        summary={() => (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0} colSpan={5} align="right"><b>tổng cộng:</b></Table.Summary.Cell>
            <Table.Summary.Cell index={1}><b>{order.total_amount?.toLocaleString("vi-VN")} d</b></Table.Summary.Cell>
          </Table.Summary.Row>
        )}
      />

      {order.internal_note && (
        <Card size="small" title="ghi chú noi bo" style={{ marginTop: 16, background: "#fffbe6", border: "1px solid #ffe58f" }}>
          {order.internal_note}
        </Card>
      )}
    </Card>
  );
}

/* ===== ITEM SELECTOR ===== */
function ItemSelector({ type, value, onChange, onSelect }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!type) return;
    const ep = type === "room" ? "/api/rooms" : type === "Tour" ? "/api/tours" : "/api/products";
    fetch(ep).then(r => r.json()).then(setItems).catch(() => {});
  }, [type]);

  const handleSelect = (id) => {
    onChange?.(id);
    const item = items.find(i => i.id === id);
    if (item) onSelect?.(id, item.price, item.name);
  };

  return (
    <Select value={value} onChange={handleSelect} style={{ width: "100%" }} placeholder="Chon..." showSearch
      filterOption={(input, opt) => opt.label?.toLowerCase().includes(input.toLowerCase())}
      options={items.map(i => ({ value: i.id, label: i.name }))} />
  );
}

/* ===== ORDER CREATE ===== */
export function OrderCreate() {
  const { formProps, saveButtonProps, form } = useForm({ resource: "orders", action: "create" });
  const [orderType, setOrderType] = useState(null);

  const handleTypeChange = (v) => {
    setOrderType(v);
    form.setFieldsValue({ item_id: undefined, item_name: undefined, unit_price: undefined });
  };

  const onFinish = (values) => {
    const { item_id, item_name, unit_price, quantity = 1, ...rest } = values;
    const items = item_id
      ? [{ item_type: rest.type, item_id, item_name, unit_price: Number(unit_price || 0), quantity: Number(quantity) }]
      : [];
    return formProps.onFinish?.({ ...rest, source: "admin", items });
  };

  return (
    <Card title="Tao đơn hàng thu cong">
      <Form {...formProps} onFinish={onFinish} layout="vertical" initialValues={{ status: "new", payment_status: "pending", quantity: 1 }}>
        <Divider orientation="left">dịch vụ / Products</Divider>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item label="Loai" name="type" rules={[{ required: true }]}>
              <Select onChange={handleTypeChange} placeholder="Chon loai">
                <Select.Option value="room">Room o</Select.Option>
                <Select.Option value="Tour">Tour</Select.Option>
                <Select.Option value="product">đặc sản</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item label="Chon Products" name="item_id">
              <ItemSelector type={orderType}
                onSelect={(id, price, name) => form.setFieldsValue({ item_name: name, unit_price: price })} />
            </Form.Item>
          </Col>
          <Col xs={12} md={3}>
            <Form.Item label="SL" name="quantity"><InputNumber min={1} style={{ width: "100%" }} /></Form.Item>
          </Col>
          <Col xs={12} md={3}>
            <Form.Item label="Don gia" name="unit_price">
              <InputNumber min={0} style={{ width: "100%" }} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="item_name" hidden><Input /></Form.Item>

        <Divider orientation="left">thông tin khách hàng</Divider>
        <Row gutter={16}>
          <Col xs={24} md={8}><Form.Item label="Ten khach" name="customer_name" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="SDT" name="customer_phone" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="Email" name="customer_email"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Form.Item label="Kenh liên hệ" name="contact_channel">
              <Select placeholder="Chon kenh">
                <Select.Option value="phone">điện thoại</Select.Option>
                <Select.Option value="zalo">Zalo</Select.Option>
                <Select.Option value="facebook">Facebook</Select.Option>
                <Select.Option value="website">Website</Select.Option>
                <Select.Option value="walk_in">Truc tiep</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={12} md={4}><Form.Item label="Day den" name="date_from"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="Day di" name="date_to"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="So khach" name="guests"><InputNumber min={1} style={{ width: "100%" }} /></Form.Item></Col>
        </Row>

        <Divider orientation="left">thanh toán</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Form.Item label="phương thức TT" name="payment_method">
              <Select placeholder="Chon">
                <Select.Option value="cash">tiền mặt</Select.Option>
                <Select.Option value="bank_transfer">chuyển khoản</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label="TT thanh toán" name="payment_status">
              <Select>
                <Select.Option value="pending">Chua TT</Select.Option>
                <Select.Option value="paid">Da TT</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label="trạng thái don" name="status">
              <Select>
                {Object.entries(STATUS_MAP).map(([v, { label }]) => (
                  <Select.Option key={v} value={v}>{label}</Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="ghi chú noi bo" name="internal_note">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Tao đơn hàng</Button>
      </Form>
    </Card>
  );
}

/* ===== ORDER EDIT ===== */
export function OrderEdit() {
  const { formProps, saveButtonProps } = useForm({ resource: "orders", action: "edit" });

  return (
    <Card title="Chinh Edit đơn hàng">
      <Form {...formProps} layout="vertical">
        <Divider orientation="left">thông tin khách hàng</Divider>
        <Row gutter={16}>
          <Col xs={24} md={8}><Form.Item label="Ten khach" name="customer_name" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="SDT" name="customer_phone" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="Email" name="customer_email"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={12} md={4}><Form.Item label="Day den" name="date_from"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="Day di" name="date_to"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="Khach" name="guests"><InputNumber min={1} style={{ width: "100%" }} /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item label="TT thanh toán" name="payment_status">
              <Select>
                <Select.Option value="pending">Chua TT</Select.Option>
                <Select.Option value="paid">Da TT</Select.Option>
                <Select.Option value="refunded">Hoan tien</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label="trạng thái don" name="status">
              <Select>
                {Object.entries(STATUS_MAP).map(([v, { label }]) => (
                  <Select.Option key={v} value={v}>{label}</Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="ghi chú noi bo" name="internal_note">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Save thay doi</Button>
      </Form>
    </Card>
  );
}
