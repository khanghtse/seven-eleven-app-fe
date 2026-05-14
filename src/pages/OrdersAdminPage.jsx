import React, { useEffect, useState } from 'react'
import api from '../lib/api'
import Badge from '../components/Badge'

function formatMoney(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0)
}

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([])
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    api.get('/api/orders').then(res => setOrders(res.data))
  }, [])

  const openDetail = async (id) => {
    const res = await api.get(`/api/orders/${id}`)
    setDetail(res.data)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h1 className="text-3xl font-black">Đơn hàng</h1>
        <p className="text-sm text-slate-500">Xem tất cả đơn hàng mà user đã tạo.</p>
      </div>

      <div className="grid gap-4">
        {orders.map(order => (
          <button key={order.id} onClick={() => openDetail(order.id)} className="text-left rounded-[28px] bg-white p-5 shadow-soft ring-1 ring-slate-200 hover:ring-emerald-300">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold">#{order.id} — {order.customerName}</h3>
                  <Badge tone={order.status === 'PENDING' ? 'amber' : 'green'}>{order.status}</Badge>
                </div>
                <div className="mt-1 text-sm text-slate-500">{order.phone} · {order.address}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-500">Tổng tiền</div>
                <div className="text-2xl font-black text-emerald-700">{formatMoney(order.totalAmount)}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {detail && (
        <div className="rounded-[28px] bg-white p-5 shadow-soft ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black">Chi tiết đơn #{detail.id}</h2>
              <p className="text-sm text-slate-500">{detail.customerName} · {detail.phone}</p>
            </div>
            <button onClick={() => setDetail(null)} className="rounded-2xl bg-slate-100 px-4 py-2 font-semibold">Ẩn</button>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {detail.items.map(item => (
                <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold">{item.productName}</div>
                      <div className="text-sm text-slate-500">SL: {item.quantity} · Đơn giá: {formatMoney(item.unitPrice)}</div>
                    </div>
                    <div className="font-bold text-emerald-700">{formatMoney(item.lineTotal)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-slate-50 p-4">
              <div className="text-sm text-slate-500">Trạng thái</div>
              <div className="mt-2"><Badge tone={detail.status === 'PENDING' ? 'amber' : 'green'}>{detail.status}</Badge></div>
              <div className="mt-4 text-sm text-slate-500">Tổng tiền</div>
              <div className="text-3xl font-black text-emerald-700">{formatMoney(detail.totalAmount)}</div>
              <div className="mt-4 text-sm text-slate-500">Địa chỉ</div>
              <div className="font-medium text-slate-700">{detail.address}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
