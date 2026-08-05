import { useState, useEffect } from "react";
import { useTable, useForm } from "@refinedev/antd";
import { useShow, useNavigation, useUpdate, useOne } from "@refinedev/core";
import {
  Table, Button, Form, Input, InputNumber, Switch, Card, Typography,
  Tag, Row, Col, Divider, Select, Space, Descriptions, DatePicker,
  message, Popconfirm,
} from "antd";
import {
  PlusOutlined, EditOutlined, EyeOutlined, ArrowLeftOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Title, Text } = Typography;

const STATUS_MAP = {
  new:        { color: "blue",    label: "Moi" },
  confirmed:  { color: "orange",  label: "Da xac nhan" },
  checked_in: { color: "purple",  label: "Dang su dung" },
  completed:  { color: "green",   label: "Hoan thanh" },
  cancelled:  { color: "red",     label: "Da huy" },
};

const PAYMENT_STATUS_MAP = {
  pending:  { color: "default", label: "Chua thanh toan" },
  paid:     { color: "green",   label: "Da thanh toan" },
  refunded: { color: "orange",  label: "Da hoan tien" },
};

const TYPE_MAP = { room: "Phong o", tour: "Tour", product: "Dac san" };

/* ===== ORDER LIST ===== */
export function OrderList() {
  const { tableProps } = useTable({ resource: "orders", syncWithLocation: true });
  const { create, show, edit } = useNavigation();

  const columns = [
    { title: "Ma don", dataIndex: "code", key: "code", render: v => <b style={{ fontFamily: "monospace" }}>{v}</b> },
    { title: "Loai", dataIndex: "type", key: "type", render: v => TYPE_MAP[v] || v },
    { title: "Khach hang", dataIndex: "customer_name", key: "customer_name" },
    { title: "SDT", dataIndex: "customer_phone", key: "customer_phone" },
    { title: "Ngay den", dataIndex: "date_from", key: "date_from" },
    {
      title: "Trang thai",
      dataIndex: "status", key: "status",
      render: v => { const s = STATUS_MAP[v] || {}; return <Tag color={s.color}>{s.label || v}</Tag>; },
    },
    {
      title: "Thanh toan",
      dataIndex: "payment_status", key: "payment_status",
      render: v => { const s = PAYMENT_STATUS_MAP[v] || {}; return <Tag color={s.color}>{s.label || v}</Tag>; },
    },
    { title: "Tong tien", dataIndex: "total_amount", key: "total_amount", render: v => v?.toLocaleString("vi-VN") + " d" },
    {
      title: "",
      key: "actions",
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => show("orders", r.id)} />
          <Button size="small" icon={<EditOutlined />} onClick={() => edit("orders", r.id)} />
        </Space>
      ),
    },
  ];

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Don hang</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => create("orders")} style={{ background: "#3B6047" }}>Tao don thu cong</Button>}
    >
      <Table {...tableProps} columns={columns} rowKey="id" size="middle" scroll={{ x: 900 }} />
    </Card>
  );
}

/* ===== ORDER SHOW ===== */
export function OrderShow() {
  const { queryResult } = useShow({ resource: "orders" });
  const { list, edit } = useNavigation();
  const { mutate: update } = useUpdate();
  const [statusVal, setStatusVal] = useState(null);
  const [payStatusVal, setPayStatusVal] = useState(null);

  const order = queryResult?.data?.data;
  const items = order?.items || [];

  useEffect(() => {
    if (order) { setStatusVal(order.status); setPayStatusVal(order.payment_status); }
  }, [order?.id]);

  const applyStatus = () => {
    update({ resource: "orders", id: order.id, values: { status: statusVal }, meta: { method: "put", url: `/api/orders/${order.id}/status` } },
      { onSuccess: () => message.success("Da cap nhat trang thai"), onError: () => message.error("Cap nhat that bai") }
    );
  };

  const applyPayStatus = () => {
    update({ resource: "orders", id: order.id, values: { payment_status: payStatusVal } },
      { onSuccess: () => message.success("Da cap nhat thanh toan"), onError: () => message.error("That bai") }
    );
  };

  if (!order) return <Card><Text type="secondary">Dang tai...</Text></Card>;

  const s = STATUS_MAP[order.status] || {};
  const ps = PAYMENT_STATUS_MAP[order.payment_status] || {};

  return (
    <Card
      title={
        <Space>
          <Button icon={<ArrowLeftOutlined />} size="small" onClick={() => list("orders")} />
          <span>Chi tiet don hang <b style={{ fontFamily: "monospace" }}>{order.code}</b></span>
          <Tag color={s.color}>{s.label || order.status}</Tag>
        </Space>
      }
      extra={<Button icon={<EditOutlined />} onClick={() => edit("orders", order.id)}>Chinh sua</Button>}
    >
      {/* Status control */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Card size="small" title="Trang thai don hang">
            <Space>
              <Select value={statusVal} onChange={setStatusVal} style={{ width: 180 }}>
                {Object.entries(STATUS_MAP).map(([v, { label, color }]) =>
                  <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
                )}
              </Select>
              <Button type="primary" size="small" onClick={applyStatus} style={{ background: "#3B6047" }}>Luu</Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card size="small" title="Trang thai thanh toan">
            <Space>
              <Select value={payStatusVal} onChange={setPayStatusVal} style={{ width: 200 }}>
                {Object.entries(PAYMENT_STATUS_MAP).map(([v, { label, color }]) =>
                  <Select.Option key={v} value={v}><Tag color={color}>{label}</Tag></Select.Option>
                )}
              </Select>
              <Button type="primary" size="small" onClick={applyPayStatus} style={{ background: "#3B6047" }}>Luu</Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Descriptions bordered size="small" column={{ xs: 1, md: 2 }} style={{ marginBottom: 16 }}>
        <Descriptions.Item label="Loai don">{TYPE_MAP[order.type] || order.type}</Descriptions.Item>
        <Descriptions.Item label="Nguon">{order.source}</Descriptions.Item>
        <Descriptions.Item label="Khach hang">{order.customer_name}</Descriptions.Item>
        <Descriptions.Item label="So dien thoai">{order.customer_phone}</Descriptions.Item>
        {order.customer_email && <Descriptions.Item label="Email">{order.customer_email}</Descriptions.Item>}
        <Descriptions.Item label="Kenh lien he">{order.contact_channel}</Descriptions.Item>
        {order.date_from && <Descriptions.Item label="Ngay den">{order.date_from}</Descriptions.Item>}
        {order.date_to && <Descriptions.Item label="Ngay di">{order.date_to}</Descriptions.Item>}
        {order.guests && <Descriptions.Item label="Khach">{order.guests}</Descriptions.Item>}
        <Descriptions.Item label="Phuong thuc TT">{order.payment_method || "—"}</Descriptions.Item>
        <Descriptions.Item label="Ngay tao">{order.created_at}</Descriptions.Item>
      </Descriptions>

      <Title level={5}>Danh sach dich vu / san pham</Title>
      <Table
        dataSource={items}
        rowKey="id"
        size="small"
        pagination={false}
        columns={[
          { title: "Ten", dataIndex: "item_name", key: "item_name" },
          { title: "Loai", dataIndex: "item_type", key: "item_type", render: v => TYPE_MAP[v] || v },
          { title: "SL", dataIndex: "quantity", key: "quantity", width: 60 },
          { title: "Don gia", dataIndex: "unit_price", key: "unit_price", render: v => v?.toLocaleString("vi-VN") + " d" },
          { title: "Thanh tien", key: "total", render: (_, r) => (r.unit_price * r.quantity).toLocaleString("vi-VN") + " d" },
        ]}
        summary={() => (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0} colSpan={4} align="right"><b>Tong cong:</b></Table.Summary.Cell>
            <Table.Summary.Cell index={1}><b>{order.total_amount?.toLocaleString("vi-VN")} d</b></Table.Summary.Cell>
          </Table.Summary.Row>
        )}
      />

      {order.internal_note && (
        <Card size="small" title="Ghi chu noi bo" style={{ marginTop: 16, background: "#fffbe6", border: "1px solid #ffe58f" }}>
          {order.internal_note}
        </Card>
      )}
    </Card>
  );
}

/* ===== ITEM SELECTOR (for Create/Edit) ===== */
function ItemSelector({ type, value, onChange, onSelect }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!type) return;
    const endpoint = type === "room" ? "/api/rooms" : type === "tour" ? "/api/tours" : "/api/products";
    fetch(endpoint).then(r => r.json()).then(setItems).catch(() => {});
  }, [type]);

  const handleSelect = (id) => {
    onChange?.(id); // let Form.Item update form value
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
  const { formProps, saveButtonProps, form } = useForm({ resource: "orders", action: "create",
    redirect: "show",
    onMutationSuccess: (data) => { return { to: `/orders/${data?.data?.id}` }; },
  });
  const [orderType, setOrderType] = useState(null);

  const handleTypeChange = (v) => { setOrderType(v); form.setFieldsValue({ item_id: undefined, item_name: undefined, unit_price: undefined }); };

  const onFinish = (values) => {
    const { item_id, item_name, unit_price, quantity = 1, ...rest } = values;
    const items = item_id ? [{ item_type: rest.type, item_id, item_name, unit_price: Number(unit_price), quantity: Number(quantity) }] : [];
    return formProps.onFinish?.({ ...rest, source: "admin", items });
  };

  return (
    <Card title="Tao don hang thu cong">
      <Form {...formProps} onFinish={onFinish} layout="vertical" initialValues={{ status: "new", payment_status: "pending", quantity: 1 }}>
        <Divider orientation="left">Dich vu / San pham</Divider>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item label="Loai" name="type" rules={[{ required: true }]}>
              <Select onChange={handleTypeChange} placeholder="Chon loai">
                <Select.Option value="room">Phong o</Select.Option>
                <Select.Option value="tour">Tour</Select.Option>
                <Select.Option value="product">Dac san</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item label="Chon san pham/phong" name="item_id">
              <ItemSelector type={orderType}
                onSelect={(id, price, name) => form.setFieldsValue({ item_name: name, unit_price: price })}
              />
            </Form.Item>
          </Col>
          <Col xs={12} md={3}>
            <Form.Item label="So luong" name="quantity">
              <InputNumber min={1} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={12} md={3}>
            <Form.Item label="Don gia" name="unit_price">
              <InputNumber min={0} style={{ width: "100%" }} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="item_name" hidden><Input /></Form.Item>

        <Divider orientation="left">Thong tin khach hang</Divider>
        <Row gutter={16}>
          <Col xs={24} md={8}><Form.Item label="Ten khach" name="customer_name" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="So dien thoai" name="customer_phone" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="Email" name="customer_email"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item label="Kenh lien he" name="contact_channel">
              <Select placeholder="Chon kenh">
                <Select.Option value="phone">Dien thoai</Select.Option>
                <Select.Option value="zalo">Zalo</Select.Option>
                <Select.Option value="facebook">Facebook</Select.Option>
                <Select.Option value="website">Website</Select.Option>
                <Select.Option value="walk_in">Truc tiep</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={12} md={4}><Form.Item label="Ngay nhan" name="date_from"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="Ngay tra" name="date_to"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}>
            <Form.Item label="So khach" name="guests"><InputNumber min={1} style={{ width: "100%" }} /></Form.Item>
          </Col>
        </Row>

        <Divider orientation="left">Thanh toan va Trang thai</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Form.Item label="Phuong thuc TT" name="payment_method">
              <Select placeholder="Chon">
                <Select.Option value="cash">Tien mat</Select.Option>
                <Select.Option value="bank_transfer">Chuyen khoan</Select.Option>
                <Select.Option value="vnpay">VNPay</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label="Trang thai TT" name="payment_status">
              <Select>
                <Select.Option value="pending">Chua TT</Select.Option>
                <Select.Option value="paid">Da TT</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label="Trang thai don" name="status">
              <Select>
                {Object.entries(STATUS_MAP).map(([v, { label }]) =>
                  <Select.Option key={v} value={v}>{label}</Select.Option>
                )}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Ghi chu noi bo" name="internal_note">
          <Input.TextArea rows={3} placeholder="Ghi chu danh cho noi bo, khach hang khong thay..." />
        </Form.Item>

        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Tao don hang</Button>
      </Form>
    </Card>
  );
}

/* ===== ORDER EDIT ===== */
export function OrderEdit() {
  const { formProps, saveButtonProps, queryResult } = useForm({ resource: "orders", action: "edit" });
  const order = queryResult?.data?.data;

  return (
    <Card title="Chinh sua don hang">
      <Form {...formProps} layout="vertical">
        <Divider orientation="left">Thong tin khach hang</Divider>
        <Row gutter={16}>
          <Col xs={24} md={8}><Form.Item label="Ten khach" name="customer_name" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="SDT" name="customer_phone" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item label="Email" name="customer_email"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={12} md={4}><Form.Item label="Ngay den" name="date_from"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="Ngay di" name="date_to"><Input type="date" /></Form.Item></Col>
          <Col xs={12} md={4}><Form.Item label="Khach" name="guests"><InputNumber min={1} style={{ width: "100%" }} /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item label="TT thanh toan" name="payment_status">
              <Select>
                <Select.Option value="pending">Chua TT</Select.Option>
                <Select.Option value="paid">Da TT</Select.Option>
                <Select.Option value="refunded">Hoan tien</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label="Trang thai don" name="status">
              <Select>
                {Object.entries(STATUS_MAP).map(([v, { label }]) =>
                  <Select.Option key={v} value={v}>{label}</Select.Option>
                )}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Ghi chu noi bo" name="internal_note">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Button type="primary" {...saveButtonProps} style={{ background: "#3B6047" }}>Luu thay doi</Button>
      </Form>
    </Card>
  );
}
