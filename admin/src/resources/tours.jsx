import { List, Datagrid, TextField, NumberField, BooleanField, Edit, SimpleForm, TextInput, NumberInput, BooleanInput, Create } from 'react-admin';

export const TourList = (props) => (
  <List {...props}>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="name" label="Tên tour" />
      <NumberField source="price" label="Giá" options={{ style: 'currency', currency: 'VND' }} />
      <TextField source="duration" label="Thời lượng" />
      <TextField source="max_guests" label="Số khách tối đa" />
      <BooleanField source="is_visible" label="Hiển thị" />
    </Datagrid>
  </List>
);

export const TourEdit = (props) => (
  <Edit {...props}>
    <SimpleForm>
      <TextInput source="name" label="Tên tour" />
      <TextInput source="description" label="Mô tả" multiline />
      <NumberInput source="price" label="Giá" />
      <TextInput source="duration" label="Thời lượng" />
      <NumberInput source="max_guests" label="Số khách tối đa" />
      <BooleanInput source="is_visible" label="Hiển thị" />
    </SimpleForm>
  </Edit>
);

export const TourCreate = (props) => (
  <Create {...props}>
    <SimpleForm>
      <TextInput source="name" label="Tên tour" />
      <TextInput source="description" label="Mô tả" multiline />
      <NumberInput source="price" label="Giá" />
      <TextInput source="duration" label="Thời lượng" />
      <NumberInput source="max_guests" label="Số khách tối đa" />
      <BooleanInput source="is_visible" label="Hiển thị" defaultValue={true} />
    </SimpleForm>
  </Create>
);