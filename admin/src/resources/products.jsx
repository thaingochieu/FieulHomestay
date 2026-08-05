import { List, Datagrid, TextField, NumberField, BooleanField, Edit, SimpleForm, TextInput, NumberInput, BooleanInput, Create } from 'react-admin';

export const ProductList = (props) => (
  <List {...props}>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="name" label="Tên sản phẩm" />
      <NumberField source="price" label="Giá" options={{ style: 'currency', currency: 'VND' }} />
      <NumberField source="stock" label="Tồn kho" />
      <BooleanField source="is_visible" label="Hiển thị" />
    </Datagrid>
  </List>
);

export const ProductEdit = (props) => (
  <Edit {...props}>
    <SimpleForm>
      <TextInput source="name" label="Tên sản phẩm" />
      <TextInput source="description" label="Mô tả" multiline />
      <NumberInput source="price" label="Giá" />
      <NumberInput source="stock" label="Tồn kho" />
      <BooleanInput source="is_visible" label="Hiển thị" />
    </SimpleForm>
  </Edit>
);

export const ProductCreate = (props) => (
  <Create {...props}>
    <SimpleForm>
      <TextInput source="name" label="Tên sản phẩm" />
      <TextInput source="description" label="Mô tả" multiline />
      <NumberInput source="price" label="Giá" />
      <NumberInput source="stock" label="Tồn kho" defaultValue={100} />
      <BooleanInput source="is_visible" label="Hiển thị" defaultValue={true} />
    </SimpleForm>
  </Create>
);