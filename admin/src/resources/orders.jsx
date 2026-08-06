import { useState, useEffect, useRef } from "react";
import { useTable, useForm } from "@refinedev/antd";
import { useShow, useNavigation } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Card, Typography,
  Tag, Row, Col, Select, Space, Descriptions, message, Divider,
} from "antd";
import {
  PlusOutlined, EditOutlined, ShoppingOutlined, UserOutlined,
  CreditCardOutlined, FileTextOutlined, InfoCircleOutlined,
} from "@ant-design/icons";
import PageHeader from "../components/PageHeader";
import FormSection from "../components/FormSection";
import FormActionsBar from "../components/FormActionsBar";
import NumberInput from "../components/NumberInput";

const { Title, Text } = Typography;

const STATUS_MAP = {
  new:        { color: "blue",    label: "Mới" },
  confirmed:  { color: "orange",  label: "Đã xác nhận" },
  checked_in: { color: "purple",  label: "Đang sử dụng" },
  completed:  { color: "green",   label: "Hoàn thành" },
  cancelled:  { color: "red",     label: "Đã hủy" },
};

const PAYMENT_STATUS_MAP = {
  pending:  { color: "default", label: "Chưa TT" },
  paid:     { color: "green",   label: "Đã TT" },
  refunded: { color: "orange",  label: "Hoàn tiền" },
};

const TYPE_MAP = { room: "Phòng", Tour: "Tour", product: "Đặc sản" };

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
    if (ok) { message.success("Cập nhật thành công"); tableQueryResult.refetch(); }
    else message.error("Cập nhật thất bại");
  };

  const columns = [
    {
      title: "Mã đơn", dataIndex: "code", key: "code", sorter: true,
      render: (v, r) => (
        <a style={{ fontFamily: "monospace", fontWeight: 700, color: "#3B6047" }}
          onClick={e => { e.stopPropagation(); show("orders", r.id); }}>{v}</a>
      ),
    },
    { title: "Loại", dataIndex: "type", key: "type", width: 90, render: v => TYPE_MAP[v] || v },
    { title: "Khách hàng", dataIndex: "customer_name", key: "customer_name", sorter: true },
    { title: "SDT", dataIndex: "customer_phone", key: "customer_phone" },
    { title: "Ngày đến", dataIndex: "date_from", key: "date_from", sorter: true, width: 110 },
    {
      title: "Trạng thái", key: "status", width: 155,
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
      title: "Thanh toán", dataIndex: "payment_status", key: "payment_status", width: 110,
      render: v => { const s = PAYMENT_STATUS_MAP[v] || {}; return <Tag color={s.color}>{s.label || v}</Tag>; },
    },
    {
      title: "Tổng tiền", dataIndex: "total_amount", key: "total_amount", sorter: true, width: 120,
      render: v => v?.toLocaleString("vi-VN") + " ₫",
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
      title={<Title level={4} style={{ margin: 0 }}>Đơn hàng</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("orders")} style={{ background: "#3B6047" }}>Tạo đơn thủ công</Button>}
    >
      <Space style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Input.Search
          placeholder="Tìm theo tên khách, SĐT, mã đơn, đặc sản..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 340 }}
          allowClear
        />
        <Select allowClear placeholder="Lọc trạng thái" style={{ width: 155 }} onChange={handleStatusFilter}>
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
    if (ok) message.success("Cập nhật thành công"); else message.error("Thất bại");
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
    if (res.ok) message.success("Cập nhật thành công"); else message.error("Thất bại");
    setSaving(false);
  };

  if (query?.isLoading) return <Card loading style={{ minHeight: 300 }} />;
  if (!order) return <Card><Text type="danger">Không tìm thấy đơn hàng</Text></Card>;

  const s = STATUS_MAP[order.status] || {};

  return (
    <>
      <PageHeader
        title={<Space size={10}>Đơn hàng <span style={{ fontFamily: "monospace", color: "#3B6047" }}>{order.code}</span><Tag color={s.color}>{s.label || order.status}</Tag></Space>}
        subtitle={`Khách: ${order.customer_name} · Tạo lúc ${order.created_at || "—"}`}
        onBack={() => list("orders")}
        actions={[
          <Button key="edit" icon={<EditOutlined />} onClick={() => edit("orders", order.id)}>Chỉnh sửa</Button>,
        ]}
      />

      <Row gutter={20}>
        <Col xs={24} lg={16}>
          <FormSection icon={<InfoCircleOutlined />} title="Thông tin đơn hàng">
            <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }}>
              <Descriptions.Item label="Loại đơn">{TYPE_MAP[order.type] || order.type}</Descriptions.Item>
              <Descriptions.Item label="Nguồn">{order.source}</Descriptions.Item>
              <Descriptions.Item label="Khách hàng">{order.customer_name}</Descriptions.Item>
              <Descriptions.Item label="SDT">{order.customer_phone}</Descriptions.Item>
              {order.customer_email && <Descriptions.Item label="Email">{order.customer_email}</Descriptions.Item>}
              <Descriptions.Item label="Kênh liên hệ">{order.contact_channel}</Descriptions.Item>
              {order.date_from && <Descriptions.Item label="Ngày đến">{order.date_from}</Descriptions.Item>}
              {order.date_to && <Descriptions.Item label="Ngày đi">{order.date_to}</Descriptions.Item>}
              {order.guests && <Descriptions.Item label="Số khách">{order.guests}</Descriptions.Item>}
              <Descriptions.Item label="Phương thức TT">{order.payment_method || "—"}</Descriptions.Item>
            </Descriptions>
          </FormSection>

          <FormSection icon={<ShoppingOutlined />} title="Danh sách dịch vụ / đặc sản" style={{ marginBottom: 0 }}>
            <Table
              dataSource={items} rowKey="id" size="small" pagination={false}
              columns={[
                { title: "Mã SP", dataIndex: "item_code", key: "item_code", width: 70,
                  render: v => v ? <Tag style={{ fontFamily: "monospace" }}>{v}</Tag> : "—" },
                { title: "Tên", dataIndex: "item_name", key: "item_name" },
                { title: "Loại", dataIndex: "item_type", key: "item_type", width: 80, render: v => TYPE_MAP[v] || v },
                { title: "SL", dataIndex: "quantity", key: "quantity", width: 50 },
                { title: "Đơn giá", dataIndex: "unit_price", key: "unit_price",
                  render: v => v?.toLocaleString("vi-VN") + " ₫" },
                { title: "Thành tiền", key: "sub",
                  render: (_, r) => (r.unit_price * r.quantity).toLocaleString("vi-VN") + " ₫" },
              ]}
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={5} align="right"><b>Tổng cộng:</b></Table.Summary.Cell>
                  <Table.Summary.Cell index={1}><b style={{ color: "#3B6047" }}>{order.total_amount?.toLocaleString("vi-VN")} ₫</b></Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </FormSection>
        </Col>

        <Col xs={24} lg={8}>
          <FormSection icon={<InfoCircleOutlined />} title="Trạng thái đơn hàng">
            <Select value={statusVal} onChange={setStatusVal} style={{ width: "100%", marginBottom: 12 }}>
              {Object.entries(STATUS_MAP).map(([v, { label, color }]) => (
                <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
              ))}
            </Select>
            <Button type="primary" block loading={saving} onClick={applyStatus} style={{ background: "#3B6047" }}>Lưu trạng thái</Button>
          </FormSection>

          <FormSection icon={<CreditCardOutlined />} title="Trạng thái thanh toán">
            <Select value={payStatusVal} onChange={setPayStatusVal} style={{ width: "100%", marginBottom: 12 }}>
              {Object.entries(PAYMENT_STATUS_MAP).map(([v, { label, color }]) => (
                <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
              ))}
            </Select>
            <Button type="primary" block loading={saving} onClick={applyPayStatus} style={{ background: "#3B6047" }}>Lưu thanh toán</Button>
          </FormSection>

          {order.internal_note && (
            <Card
              style={{ background: "#FFFBE6", border: "1px solid #FFE58F", marginBottom: 0 }}
              styles={{ body: { padding: 18 } }}
            >
              <Space align="start" size={10}>
                <FileTextOutlined style={{ color: "#D48806", fontSize: 16, marginTop: 2 }} />
                <div>
                  <Text strong style={{ fontSize: 13 }}>Ghi chú nội bộ</Text>
                  <div style={{ fontSize: 13, marginTop: 4, whiteSpace: "pre-wrap" }}>{order.internal_note}</div>
                </div>
              </Space>
            </Card>
          )}
        </Col>
      </Row>
    </>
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
    <Select value={value} onChange={handleSelect} style={{ width: "100%" }} placeholder="Chọn..." showSearch
      filterOption={(input, opt) => opt.label?.toLowerCase().includes(input.toLowerCase())}
      options={items.map(i => ({ value: i.id, label: i.name }))} />
  );
}

/* ===== ORDER CREATE ===== */
export function OrderCreate() {
  const { formProps, saveButtonProps, form } = useForm({ resource: "orders", action: "create" });
  const [orderType, setOrderType] = useState(null);
  const { list } = useNavigation();

  const watchedQty = Form.useWatch("quantity", form);
  const watchedPrice = Form.useWatch("unit_price", form);
  const subtotal = (Number(watchedQty) || 0) * (Number(watchedPrice) || 0);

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
    <>
      <PageHeader
        title="Tạo đơn hàng thủ công"
        subtitle="Dùng khi nhận đặt qua điện thoại, Zalo hoặc khách vãng lai"
        onBack={() => list("orders")}
      />
      <Form {...formProps} onFinish={onFinish} layout="vertical" initialValues={{ status: "new", payment_status: "pending", quantity: 1 }}>
        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <FormSection icon={<ShoppingOutlined />} title="Sản phẩm / Dịch vụ" description="Chọn phòng, Tour hoặc đặc sản cho đơn này">
              <Row gutter={16}>
                <Col xs={24} md={7}>
                  <Form.Item label="Loại" name="type" rules={[{ required: true, message: "Chọn loại" }]}>
                    <Select onChange={handleTypeChange} placeholder="Chọn loại">
                      <Select.Option value="room">Phòng</Select.Option>
                      <Select.Option value="Tour">Tour</Select.Option>
                      <Select.Option value="product">Đặc sản</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} md={9}>
                  <Form.Item label="Sản phẩm" name="item_id">
                    <ItemSelector type={orderType}
                      onSelect={(id, price, name) => form.setFieldsValue({ item_name: name, unit_price: price })} />
                  </Form.Item>
                </Col>
                <Col xs={12} md={4}>
                  <Form.Item label="Số lượng" name="quantity"><InputNumber min={1} style={{ width: "100%" }} /></Form.Item>
                </Col>
                <Col xs={12} md={4}>
                  <Form.Item label="Đơn giá" name="unit_price">
                    <InputNumber min={0} style={{ width: "100%" }} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="item_name" hidden><Input /></Form.Item>
              <Divider style={{ margin: "4px 0 14px" }} />
              <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "baseline", gap: 8 }}>
                <Text type="secondary" style={{ fontSize: 13 }}>Thành tiền:</Text>
                <Text strong style={{ fontSize: 18, color: "#3B6047" }}>{subtotal.toLocaleString("vi-VN")} ₫</Text>
              </div>
            </FormSection>

            <FormSection icon={<UserOutlined />} title="Thông tin khách hàng">
              <Row gutter={16}>
                <Col xs={24} md={8}><Form.Item label="Tên khách" name="customer_name" rules={[{ required: true, message: "Nhập tên khách" }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item label="Số điện thoại" name="customer_phone" rules={[{ required: true, message: "Nhập số điện thoại" }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item label="Email" name="customer_email"><Input /></Form.Item></Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} md={8}>
                  <Form.Item label="Kênh liên hệ" name="contact_channel">
                    <Select placeholder="Chọn kênh">
                      <Select.Option value="phone">Điện thoại</Select.Option>
                      <Select.Option value="zalo">Zalo</Select.Option>
                      <Select.Option value="facebook">Facebook</Select.Option>
                      <Select.Option value="website">Website</Select.Option>
                      <Select.Option value="walk_in">Trực tiếp</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={12} md={5}><Form.Item label="Ngày đến" name="date_from"><Input type="date" /></Form.Item></Col>
                <Col xs={12} md={5}><Form.Item label="Ngày đi" name="date_to"><Input type="date" /></Form.Item></Col>
                <Col xs={12} md={6}>
                  <Form.Item label="Số khách" name="guests">
                    <NumberInput suffix="người" min={1} placeholder="2" />
                  </Form.Item>
                </Col>
              </Row>
            </FormSection>

            <FormSection icon={<FileTextOutlined />} title="Ghi chú nội bộ" description="Chỉ hiển thị cho quản trị viên" style={{ marginBottom: 0 }}>
              <Form.Item name="internal_note" style={{ marginBottom: 0 }}>
                <Input.TextArea rows={3} placeholder="Vd: khách yêu cầu phòng tầng dưới, dị ứng hải sản..." />
              </Form.Item>
            </FormSection>
          </Col>

          <Col xs={24} lg={8}>
            <FormSection icon={<CreditCardOutlined />} title="Thanh toán & trạng thái">
              <Form.Item label="Phương thức thanh toán" name="payment_method">
                <Select placeholder="Chọn">
                  <Select.Option value="cash">Tiền mặt</Select.Option>
                  <Select.Option value="bank_transfer">Chuyển khoản</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="Trạng thái thanh toán" name="payment_status">
                <Select>
                  <Select.Option value="pending">Chưa TT</Select.Option>
                  <Select.Option value="paid">Đã TT</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="Trạng thái đơn" name="status" style={{ marginBottom: 0 }}>
                <Select>
                  {Object.entries(STATUS_MAP).map(([v, { label }]) => (
                    <Select.Option key={v} value={v}>{label}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </FormSection>
          </Col>
        </Row>

        <FormActionsBar onCancel={() => list("orders")} saveText="Tạo đơn hàng" saveButtonProps={saveButtonProps} />
      </Form>
    </>
  );
}

/* ===== ORDER EDIT ===== */
export function OrderEdit() {
  const { formProps, saveButtonProps, query } = useForm({ resource: "orders", action: "edit" });
  const { list } = useNavigation();
  const orderCode = query?.data?.data?.code;

  return (
    <>
      <PageHeader
        title="Chỉnh sửa đơn hàng"
        subtitle={orderCode ? `Đang sửa: ${orderCode}` : "Cập nhật thông tin đơn hàng"}
        onBack={() => list("orders")}
      />
      <Form {...formProps} layout="vertical">
        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <FormSection icon={<UserOutlined />} title="Thông tin khách hàng">
              <Row gutter={16}>
                <Col xs={24} md={8}><Form.Item label="Tên khách" name="customer_name" rules={[{ required: true, message: "Nhập tên khách" }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item label="Số điện thoại" name="customer_phone" rules={[{ required: true, message: "Nhập số điện thoại" }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item label="Email" name="customer_email"><Input /></Form.Item></Col>
              </Row>
              <Row gutter={16}>
                <Col xs={12} md={8}><Form.Item label="Ngày đến" name="date_from"><Input type="date" /></Form.Item></Col>
                <Col xs={12} md={8}><Form.Item label="Ngày đi" name="date_to"><Input type="date" /></Form.Item></Col>
                <Col xs={24} md={8}>
                  <Form.Item label="Số khách" name="guests">
                    <NumberInput suffix="người" min={1} placeholder="2" />
                  </Form.Item>
                </Col>
              </Row>
            </FormSection>

            <FormSection icon={<FileTextOutlined />} title="Ghi chú nội bộ" description="Chỉ hiển thị cho quản trị viên" style={{ marginBottom: 0 }}>
              <Form.Item name="internal_note" style={{ marginBottom: 0 }}>
                <Input.TextArea rows={3} placeholder="Vd: khách yêu cầu phòng tầng dưới, dị ứng hải sản..." />
              </Form.Item>
            </FormSection>
          </Col>

          <Col xs={24} lg={8}>
            <FormSection icon={<CreditCardOutlined />} title="Thanh toán & trạng thái">
              <Form.Item label="Trạng thái thanh toán" name="payment_status">
                <Select>
                  <Select.Option value="pending">Chưa TT</Select.Option>
                  <Select.Option value="paid">Đã TT</Select.Option>
                  <Select.Option value="refunded">Hoàn tiền</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="Trạng thái đơn" name="status" style={{ marginBottom: 0 }}>
                <Select>
                  {Object.entries(STATUS_MAP).map(([v, { label }]) => (
                    <Select.Option key={v} value={v}>{label}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </FormSection>
          </Col>
        </Row>

        <FormActionsBar onCancel={() => list("orders")} saveText="Lưu thay đổi" saveButtonProps={saveButtonProps} />
      </Form>
    </>
  );
}
