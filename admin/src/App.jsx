import { Admin, Resource, List, Datagrid, TextField, DateField, NumberField, SelectField, Filter, TextInput, SelectInput, Show, SimpleShowLayout, Edit, SimpleForm, TextInput as RATextInput, NumberInput, SaveButton, Toolbar, useNotify, useRefresh, Create } from 'react-admin';
import authProvider from './authProvider';
import dataProvider from './dataProvider';
import { RoomList, RoomEdit, RoomCreate } from './resources/rooms';
import { TourList, TourEdit, TourCreate } from './resources/tours';
import { ProductList, ProductEdit, ProductCreate } from './resources/products';

// --- Orders ---
const OrderFilter = (props) => (
  <Filter {...props}>
    <SelectInput source="source" choices={[
      { id: 'website', name: 'Website' },
      { id: 'admin_manual', name: 'Admin Manual' },
    ]} />
    <SelectInput source="type" choices={[
      { id: 'room', name: 'Phòng' },
      { id: 'tour', name: 'Tour' },
      { id: 'product', name: 'Đặc sản' },
    ]} />
    <SelectInput source="status" choices={[
      { id: 'new', name: 'Mới' },
      { id: 'confirmed', name: 'Đã xác nhận' },
      { id: 'completed', name: 'Hoàn thành' },
      { id: 'cancelled', name: 'Đã hủy' },
    ]} />
  </Filter>
);

export const OrderList = (props) => (
  <List {...props} filters={<OrderFilter />}>
    <Datagrid rowClick="show">
      <TextField source="code" label="Mã đơn" />
      <TextField source="type" label="Loại" />
      <TextField source="source" label="Nguồn" />
      <TextField source="customer_name" label="Khách hàng" />
      <TextField source="customer_phone" label="SĐT" />
      <NumberField source="total_amount" label="Tổng tiền" options={{ style: 'currency', currency: 'VND' }} />
      <SelectField source="status" choices={[
        { id: 'new', name: 'Mới' },
        { id: 'confirmed', name: 'Đã xác nhận' },
        { id: 'completed', name: 'Hoàn thành' },
        { id: 'cancelled', name: 'Đã hủy' },
      ]} label="Trạng thái" />
      <DateField source="created_at" label="Ngày tạo" showTime />
    </Datagrid>
  </List>
);

export const OrderShow = (props) => (
  <Show {...props}>
    <SimpleShowLayout>
      <TextField source="code" />
      <TextField source="type" />
      <TextField source="source" />
      <TextField source="customer_name" />
      <TextField source="customer_phone" />
      <TextField source="contact_channel" />
      <TextField source="date_from" />
      <TextField source="date_to" />
      <TextField source="guests" />
      <TextField source="payment_method" />
      <TextField source="payment_status" />
      <TextField source="status" />
      <NumberField source="total_amount" options={{ style: 'currency', currency: 'VND' }} />
      <TextField source="internal_note" />
      <DateField source="created_at" showTime />
    </SimpleShowLayout>
  </Show>
);

const OrderEditToolbar = (props) => {
  const notify = useNotify();
  const refresh = useRefresh();
  return (
    <Toolbar>
      <SaveButton />
      <button
        style={{ marginLeft: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}
        onClick={async () => {
          const token = localStorage.getItem('token');
          const res = await fetch(`/api/orders/${props.record.id}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ status: 'confirmed' }),
          });
          if (res.ok) {
            notify('Đã xác nhận đơn hàng');
            refresh();
          } else {
            notify('Lỗi khi cập nhật trạng thái', { type: 'error' });
          }
        }}
      >
        Xác nhận
      </button>
    </Toolbar>
  );
};

export const OrderEdit = (props) => (
  <Edit {...props}>
    <SimpleForm toolbar={<OrderEditToolbar />}>
      <RATextInput source="customer_name" />
      <RATextInput source="customer_phone" />
      <SelectInput source="status" choices={[
        { id: 'new', name: 'Mới' },
        { id: 'confirmed', name: 'Đã xác nhận' },
        { id: 'completed', name: 'Hoàn thành' },
        { id: 'cancelled', name: 'Đã hủy' },
      ]} />
      <RATextInput source="internal_note" multiline />
    </SimpleForm>
  </Edit>
);

// --- Manual Order Create ---
export const ManualOrderCreate = (props) => {
  const notify = useNotify();
  const refresh = useRefresh();
  
  const handleSubmit = async (values) => {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...values,
        source: 'admin_manual',
        items: values.items ? values.items.split('\n').map(line => {
          const [item_type, item_name, quantity, unit_price] = line.split(',').map(s => s.trim());
          return { item_type, item_name, quantity: parseInt(quantity, 10), unit_price: parseInt(unit_price, 10) };
        }) : [],
      }),
    });
    if (res.ok) {
      notify('Tạo đơn hàng thủ công thành công');
      refresh();
      // In react-admin v5, we can use useNavigate or just let the user go back
      window.location.href = '/admin/#/orders';
    } else {
      const err = await res.json();
      notify(err.error || 'Lỗi khi tạo đơn hàng', { type: 'error' });
    }
  };

  return (
    <Create {...props} title="Tạo đơn thủ công">
      <SimpleForm onSubmit={handleSubmit}>
        <SelectInput source="type" choices={[
          { id: 'room', name: 'Phòng' },
          { id: 'tour', name: 'Tour' },
          { id: 'product', name: 'Đặc sản' },
        ]} />
        <RATextInput source="customer_name" />
        <RATextInput source="customer_phone" />
        <RATextInput source="contact_channel" defaultValue="zalo" />
        <RATextInput source="date_from" />
        <RATextInput source="date_to" />
        <RATextInput source="guests" />
        <SelectInput source="payment_method" choices={[
          { id: 'cod', name: 'Tiền mặt (COD)' },
          { id: 'bank_transfer', name: 'Chuyển khoản' },
        ]} />
        <RATextInput source="items" multiline label="Danh sách items (định dạng: type, name, quantity, unit_price mỗi dòng)" helperText="VD: room, Nhà Sàn Chàm, 1, 850000" />
        <RATextInput source="internal_note" multiline />
      </SimpleForm>
    </Create>
  );
};

function App() {
  return (
    <Admin authProvider={authProvider} dataProvider={dataProvider} dashboard={false}>
      <Resource
        name="orders"
        list={OrderList}
        show={OrderShow}
        edit={OrderEdit}
        create={ManualOrderCreate}
        options={{ label: 'Đơn hàng' }}
      />
      <Resource
        name="rooms"
        list={RoomList}
        edit={RoomEdit}
        create={RoomCreate}
        options={{ label: 'Phòng' }}
      />
      <Resource
        name="tours"
        list={TourList}
        edit={TourEdit}
        create={TourCreate}
        options={{ label: 'Tour' }}
      />
      <Resource
        name="products"
        list={ProductList}
        edit={ProductEdit}
        create={ProductCreate}
        options={{ label: 'Đặc sản' }}
      />
    </Admin>
  );
}

export default App;