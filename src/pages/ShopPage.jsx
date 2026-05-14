import React, { useEffect, useMemo, useState } from 'react'
import api from '../lib/api'
import Badge from '../components/Badge'

import debounce from 'lodash/debounce'

import {
  ShoppingCart,
  Plus,
  Minus,
  Search,
  BadgeCheck,
  Sparkles,
  Trash2,
  Loader2
} from 'lucide-react'

function formatMoney(value) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(value || 0)
}

export default function ShopPage() {

  const [products, setProducts] = useState([])
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState([])

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    address: ''
  })

  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)

  // LOAD PRODUCTS

  const loadProducts = async () => {
    try {

      setLoading(true)

      const res = await api.get('/api/products')

      setProducts(res.data)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  // SEARCH PRODUCTS API

  const searchProducts = useMemo(
    () =>
      debounce(async (keyword) => {

        try {

          setSearching(true)

          if (!keyword.trim()) {

            const res = await api.get('/api/products')

            setProducts(res.data)

            return
          }

          const res = await api.get(
            `/api/products/search?keyword=${keyword}`
          )

          setProducts(res.data)

        } catch (err) {

          console.error(err)

        } finally {

          setSearching(false)

        }

      }, 400),
    []
  )

  // TOTAL

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  // ADD TO CART

  const addToCart = (product) => {

    setCart(prev => {

      const found = prev.find(i => i.id === product.id)

      if (found) {

        return prev.map(i =>
          i.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }

      return [...prev, { ...product, quantity: 1 }]
    })
  }

  // CHANGE QUANTITY

  const changeQty = (id, delta) => {

    setCart(prev =>
      prev
        .map(i =>
          i.id === id
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter(i => i.quantity > 0)
    )
  }

  // SUBMIT ORDER

  const submitOrder = async (e) => {

    e.preventDefault()

    setNotice('')

    try {

      const payload = {
        ...form,
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      }

      const res = await api.post('/api/orders', payload)

      setNotice(`Đặt hàng thành công. Mã đơn: #${res.data.id}`)

      setCart([])

      setForm({
        customerName: '',
        phone: '',
        address: ''
      })

    } catch (err) {

      setNotice(
        err?.response?.data?.message ||
        'Không thể tạo đơn hàng'
      )
    }
  }

  return (

    <div className="space-y-6">

      {/* HERO */}

      <section className="overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-600 via-emerald-500 to-lime-400 text-white shadow-soft">

        <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_1fr] md:p-8">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles size={14} />
              Nhanh, gọn, tiện lợi
            </div>

            <h1 className="mt-4 max-w-2xl text-3xl font-black leading-tight md:text-5xl">
              Mua hàng như ở cửa hàng tiện lợi
            </h1>

            <p className="mt-4 max-w-2xl text-sm text-white/90 md:text-base">
              Danh sách sản phẩm, giỏ hàng và tạo đơn hàng realtime.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Badge tone="blue">Admin panel</Badge>
              <Badge tone="amber">Order checkout</Badge>
            </div>

          </div>

          <div className="rounded-[28px] bg-white/15 p-5 ring-1 ring-white/20">

            <div className="grid grid-cols-2 gap-4">

              <div className="rounded-3xl bg-white p-4 text-slate-900">
                <div className="text-xs font-semibold text-slate-500">
                  Sản phẩm
                </div>
                <div className="mt-2 text-3xl font-black">
                  {products.length}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-4 text-slate-900">
                <div className="text-xs font-semibold text-slate-500">
                  Trong giỏ
                </div>
                <div className="mt-2 text-3xl font-black">
                  {cart.length}
                </div>
              </div>

            </div>

            <div className="mt-4 rounded-3xl bg-slate-950 p-4 text-white">

              <div className="flex items-center gap-3">

                <div className="rounded-2xl bg-emerald-500/20 p-3 text-emerald-300">
                  <BadgeCheck size={22} />
                </div>

                <div>
                  <div className="font-semibold">
                    Checkout module
                  </div>

                  <div className="text-sm text-slate-300">
                    Tạo đơn hàng ngay trên web.
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">

        {/* PRODUCTS */}

        <section className="space-y-4">

          <div className="flex flex-col gap-3 rounded-[28px] bg-white p-4 shadow-soft ring-1 ring-slate-200 md:flex-row md:items-center md:justify-between">

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Danh sách sản phẩm
              </h2>

              <p className="text-sm text-slate-500">
                Chọn sản phẩm và đưa vào giỏ hàng.
              </p>
            </div>

            {/* SEARCH */}

            <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3">

              {
                searching
                  ? <Loader2 size={18} className="animate-spin text-emerald-600" />
                  : <Search size={18} className="text-slate-400" />
              }

              <input
                value={query}
                onChange={(e) => {

                  setQuery(e.target.value)

                  searchProducts(e.target.value)
                }}
                placeholder="Tìm sản phẩm..."
                className="w-56 bg-transparent outline-none placeholder:text-slate-400"
              />

            </div>

          </div>

          {/* LOADING */}

          {
            loading ? (

              <div className="rounded-[28px] bg-white p-10 text-center text-slate-500 shadow-soft">
                Đang tải...
              </div>

            ) : (

              <>

                {/* EMPTY */}

                {
                  products.length === 0 && (

                    <div className="rounded-[28px] bg-white p-10 text-center shadow-soft">

                      <div className="text-lg font-bold text-slate-700">
                        Không tìm thấy sản phẩm
                      </div>

                      <div className="mt-2 text-sm text-slate-500">
                        Hãy thử từ khóa khác
                      </div>

                    </div>

                  )
                }

                {/* PRODUCT GRID */}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                  {
                    products.map(product => (

                      <article
                        key={product.id}
                        className="overflow-hidden rounded-[28px] bg-white shadow-soft ring-1 ring-slate-200"
                      >

                        <div className="aspect-[16/11] bg-slate-100">

                          <img
                            src={
                              product.imageUrl ||
                              'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80'
                            }
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />

                        </div>

                        <div className="space-y-3 p-4">

                          <div className="flex items-start justify-between gap-3">

                            <div>
                              <h3 className="font-bold text-slate-900">
                                {product.name}
                              </h3>

                              <p className="text-xs text-slate-500">
                                {product.category || 'General'}
                              </p>
                            </div>

                            <Badge
                              tone={
                                product.stock > 0
                                  ? 'green'
                                  : 'red'
                              }
                            >
                              {
                                product.stock > 0
                                  ? `${product.stock} còn`
                                  : 'Hết hàng'
                              }
                            </Badge>

                          </div>

                          <p className="line-clamp-2 text-sm text-slate-600">
                            {product.description}
                          </p>

                          <div className="flex items-center justify-between">

                            <div className="text-lg font-black text-emerald-700">
                              {formatMoney(product.price)}
                            </div>

                            <button
                              onClick={() => addToCart(product)}
                              className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
                            >
                              <ShoppingCart size={16} />
                              Thêm
                            </button>

                          </div>

                        </div>

                      </article>
                    ))
                  }

                </div>

              </>
            )
          }

        </section>

        {/* CART */}

        <aside className="h-fit rounded-[28px] bg-white p-5 shadow-soft ring-1 ring-slate-200">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-2xl font-black">
                Giỏ hàng
              </h2>

              <p className="text-sm text-slate-500">
                Tạo đơn hàng bên dưới.
              </p>
            </div>

            <ShoppingCart className="text-emerald-600" />

          </div>

          {/* CART ITEMS */}

          <div className="mt-5 space-y-3">

            {
              cart.length === 0
                ? (
                  <div className="rounded-3xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                    Chưa có sản phẩm nào trong giỏ.
                  </div>
                )
                : cart.map(item => (

                  <div
                    key={item.id}
                    className="rounded-3xl border border-slate-200 p-4"
                  >

                    <div className="flex gap-3">

                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-16 w-16 rounded-2xl object-cover"
                      />

                      <div className="min-w-0 flex-1">

                        <div className="line-clamp-1 font-semibold text-slate-900">
                          {item.name}
                        </div>

                        <div className="text-sm text-emerald-700">
                          {formatMoney(item.price)}
                        </div>

                        <div className="mt-3 flex items-center gap-2">

                          <button
                            onClick={() => changeQty(item.id, -1)}
                            className="rounded-xl bg-slate-100 p-2"
                          >
                            <Minus size={14} />
                          </button>

                          <div className="w-10 text-center font-semibold">
                            {item.quantity}
                          </div>

                          <button
                            onClick={() => changeQty(item.id, 1)}
                            className="rounded-xl bg-slate-100 p-2"
                          >
                            <Plus size={14} />
                          </button>

                          <button
                            onClick={() =>
                              setCart(prev =>
                                prev.filter(x => x.id !== item.id)
                              )
                            }
                            className="ml-auto rounded-xl bg-rose-50 p-2 text-rose-600"
                          >
                            <Trash2 size={14} />
                          </button>

                        </div>

                      </div>

                    </div>

                  </div>
                ))
            }

          </div>

          {/* TOTAL */}

          <div className="mt-5 rounded-3xl bg-emerald-50 p-4">

            <div className="flex items-center justify-between">

              <span className="text-sm text-slate-600">
                Tổng tiền
              </span>

              <span className="text-xl font-black text-emerald-700">
                {formatMoney(total)}
              </span>

            </div>

          </div>

          {/* FORM */}

          <form
            onSubmit={submitOrder}
            className="mt-5 space-y-3"
          >

            <input
              required
              value={form.customerName}
              onChange={e =>
                setForm({
                  ...form,
                  customerName: e.target.value
                })
              }
              placeholder="Tên khách hàng"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />

            <input
              required
              value={form.phone}
              onChange={e =>
                setForm({
                  ...form,
                  phone: e.target.value
                })
              }
              placeholder="Số điện thoại"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />

            <textarea
              required
              rows="3"
              value={form.address}
              onChange={e =>
                setForm({
                  ...form,
                  address: e.target.value
                })
              }
              placeholder="Địa chỉ giao hàng"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />

            <button
              disabled={cart.length === 0}
              className="w-full rounded-2xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Tạo đơn hàng
            </button>

          </form>

          {
            notice && (
              <div className="mt-4 rounded-2xl bg-slate-100 p-3 text-sm text-slate-700">
                {notice}
              </div>
            )
          }

        </aside>

      </div>

    </div>
  )
}