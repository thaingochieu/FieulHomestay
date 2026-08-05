import { List, Datagrid, TextField, NumberField, BooleanField, Edit, SimpleForm, TextInput, NumberInput, BooleanInput, Create } from 'react-admin';

export const RoomList = (props) => (
  <List {...props}>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="name" label="Tên phòng" />
      <NumberField source="price" label="Giá" options={{ style: 'currency', currency: 'VND' }} />
      <TextField source="capacity" label="Sức chứa" />
      <BooleanField source="is_visible" label="Hiển thị" />
    </Datagrid>
  </List>
);

export const RoomEdit = (props) => (
  <Edit {...props}>
    <SimpleForm>
      <TextInput source="name" label="Tên phòng" />
      <TextInput source="description" label="Mô tả" multiline />
      <NumberInput source="price" label="Giá" />
      <TextInput source="capacity" label="Sức chứa" />
      <TextInput 
        source="tags" 
        label="Tags (phân cách bằng dấu phẩy)" 
        parse={(v) => v ? JSON.stringify(v.split(',').map(s => s.trim())) : '[]'}
        format={(v) => {
          try {
            return Array.isArray(v) ? v.join(', ') : JSON.parse(v || '[]').join(', ');
          } catch {
            return v || '';
          }
        }}
      />
      <BooleanInput source="is_visible" label="Hiển thị" />
    </SimpleForm>
  </Edit>
);

export const RoomCreate = (props) => (
  <Create {...props}>
    <SimpleForm>
      <TextInput source="name" label="Tên phòng" />
      <TextInput source="description" label="Mô tả" multiline />
      <NumberInput source="price" label="Giá" />
      <TextInput source="capacity" label="Sức chứa" />
      <TextInput source="tags" label="Tags (phân cách bằng dấu phẩy)" defaultValue="[]" />
      <BooleanInput source="is_visible" label="Hiển thị" defaultValue={true} />
    </SimpleForm>
  </Create>
);