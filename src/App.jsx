import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ShopPage from './pages/ShopPage'
import ProductsAdminPage from './pages/ProductsAdminPage'
import OrdersAdminPage from './pages/OrdersAdminPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ShopPage />} />
        <Route path="/admin/products" element={<ProductsAdminPage />} />
        <Route path="/admin/orders" element={<OrdersAdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
