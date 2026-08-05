import { Refine } from "@refinedev/core";
import { ThemedLayout, ThemedSider, ThemedTitle, useNotificationProvider, RefineThemes } from "@refinedev/antd";
import "@refinedev/antd/dist/reset.css";
import routerProvider from "@refinedev/react-router";
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { ConfigProvider, App as AntApp } from "antd";
import viVN from "antd/locale/vi_VN";
import {
  DashboardOutlined, BankOutlined, CompassOutlined, ShopOutlined, ShoppingCartOutlined,
} from "@ant-design/icons";

import { authProvider } from "./authProvider";
import { dataProvider } from "./dataProvider";
import { LoginPage } from "./pages/Login";
import { DashboardPage } from "./pages/Dashboard";
import { RoomList, RoomCreate, RoomEdit } from "./resources/rooms";
import { TourList, TourCreate, TourEdit } from "./resources/tours";
import { ProductList, ProductCreate, ProductEdit } from "./resources/products";
import { OrderList, OrderShow, OrderCreate, OrderEdit } from "./resources/orders";

const fieulTheme = {
  ...RefineThemes.Green,
  token: {
    colorPrimary: "#3B6047",
    colorLink: "#3B6047",
    borderRadius: 8,
    fontFamily: "'Be Vietnam Pro', sans-serif",
  },
};

const Title = () => (
  <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 18 }}>
    <span>🏡</span> <span style={{ color: "#3B6047" }}>Nhà của Fieul</span>
  </span>
);

export default function App() {
  return (
    <BrowserRouter basename="/admin">
      <ConfigProvider theme={fieulTheme} locale={viVN}>
        <AntApp>
          <Refine
            routerProvider={routerProvider}
            authProvider={authProvider}
            dataProvider={dataProvider}
            notificationProvider={useNotificationProvider}
            resources={[
              {
                name: "dashboard",
                list: "/",
                meta: { label: "Tổng quan", icon: <DashboardOutlined /> },
              },
              {
                name: "rooms",
                list: "/rooms",
                create: "/rooms/create",
                edit: "/rooms/:id/edit",
                meta: { label: "Phòng ở", icon: <BankOutlined /> },
              },
              {
                name: "tours",
                list: "/tours",
                create: "/tours/create",
                edit: "/tours/:id/edit",
                meta: { label: "Tour", icon: <CompassOutlined /> },
              },
              {
                name: "products",
                list: "/products",
                create: "/products/create",
                edit: "/products/:id/edit",
                meta: { label: "Đặc sản", icon: <ShopOutlined /> },
              },
              {
                name: "orders",
                list: "/orders",
                create: "/orders/create",
                edit: "/orders/:id/edit",
                show: "/orders/:id",
                meta: { label: "Đơn hàng", icon: <ShoppingCartOutlined /> },
              },
            ]}
            options={{ syncWithLocation: true, warnWhenUnsavedChanges: true }}
          >
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                element={
                  <ThemedLayout
                    Sider={() => (
                      <ThemedSider
                        Title={({ collapsed }) => (
                          <ThemedTitle
                            collapsed={collapsed}
                            text="Nhà của Fieul"
                            icon={<span>🏡</span>}
                          />
                        )}
                      />
                    )}
                  >
                    <Outlet />
                  </ThemedLayout>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="/rooms" element={<RoomList />} />
                <Route path="/rooms/create" element={<RoomCreate />} />
                <Route path="/rooms/:id/edit" element={<RoomEdit />} />
                <Route path="/tours" element={<TourList />} />
                <Route path="/tours/create" element={<TourCreate />} />
                <Route path="/tours/:id/edit" element={<TourEdit />} />
                <Route path="/products" element={<ProductList />} />
                <Route path="/products/create" element={<ProductCreate />} />
                <Route path="/products/:id/edit" element={<ProductEdit />} />
                <Route path="/orders" element={<OrderList />} />
                <Route path="/orders/create" element={<OrderCreate />} />
                <Route path="/orders/:id/edit" element={<OrderEdit />} />
                <Route path="/orders/:id" element={<OrderShow />} />
              </Route>
            </Routes>
          </Refine>
        </AntApp>
      </ConfigProvider>
    </BrowserRouter>
  );
}
