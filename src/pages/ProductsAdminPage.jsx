import React, { useEffect, useMemo, useState } from "react";

import api from "../lib/api";
import Modal from "../components/Modal";
import Badge from "../components/Badge";

import debounce from "lodash/debounce";

import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";

const emptyForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  stock: "",
  image: null,
};

function formatMoney(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
}

export default function ProductsAdminPage() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");

  const [selected, setSelected] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState(null);

  const [open, setOpen] = useState(false);

  const [detail, setDetail] = useState(null);

  const [busy, setBusy] = useState(false);

  const [loading, setLoading] = useState(true);

  const [searching, setSearching] = useState(false);

  // LOAD PRODUCTS

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await api.get("/api/products");

      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // SEARCH PRODUCTS API

  const searchProducts = useMemo(
    () =>
      debounce(async (keyword) => {
        try {
          setSearching(true);

          // RESET PRODUCTS

          if (!keyword.trim()) {
            const res = await api.get("/api/products");

            setProducts(res.data);

            return;
          }

          // SEARCH API

          const res = await api.get(`/api/products/search?keyword=${keyword}`);

          setProducts(res.data);
        } catch (err) {
          console.error(err);
        } finally {
          setSearching(false);
        }
      }, 400),
    [],
  );

  // RESET FORM

  const reset = () => {
    setForm(emptyForm);

    setEditingId(null);

    setSelected(null);
  };

  // OPEN CREATE

  const openCreate = () => {
    reset();

    setOpen(true);
  };

  // OPEN EDIT

  const openEdit = (p) => {
    setEditingId(p.id);

    setForm({
      name: p.name || "",
      description: p.description || "",
      category: p.category || "",
      price: p.price || "",
      stock: p.stock || "",
      image: null,
    });

    setOpen(true);
  };

  // OPEN DETAIL

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/api/products/${id}`);

      setDetail(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // SAVE PRODUCT

  const save = async () => {
    try {
      setBusy(true);

      const fd = new FormData();

      fd.append("name", form.name);
      fd.append("description", form.description || "");
      fd.append("category", form.category || "");
      fd.append("price", form.price);
      fd.append("stock", form.stock);

      if (form.image) {
        fd.append("image", form.image);
      }

      // UPDATE

      if (editingId) {
        await api.put(`/api/products/${editingId}`, fd);
      } else {
        // CREATE

        await api.post("/api/products", fd);
      }

      await fetchProducts();

      setOpen(false);

      reset();
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  // DELETE PRODUCT

  const remove = async (id) => {
    if (!confirm("Xóa sản phẩm này?")) {
      return;
    }

    try {
      await api.delete(`/api/products/${id}`);

      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div className="rounded-[28px] bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black">Quản lý sản phẩm</h1>

            <p className="text-sm text-slate-500">
              Thêm, sửa, xóa và xem chi tiết sản phẩm.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* SEARCH */}

            <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3">
              {searching ? (
                <Loader2 size={18} className="animate-spin text-emerald-600" />
              ) : (
                <Search size={18} className="text-slate-400" />
              )}

              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);

                  searchProducts(e.target.value);
                }}
                placeholder="Tìm kiếm..."
                className="w-full bg-transparent outline-none sm:w-56"
              />
            </div>

            {/* BUTTON */}

            <button
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 font-semibold text-white shadow-soft"
            >
              <Plus size={18} />
              Thêm sản phẩm
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="overflow-hidden rounded-[28px] bg-white shadow-soft ring-1 ring-slate-200">
        {/* LOADING */}

        {loading ? (
          <div className="p-10 text-center text-slate-500">Đang tải...</div>
        ) : (
          <>
            {/* EMPTY */}

            {products.length === 0 && (
              <div className="p-10 text-center">
                <div className="text-lg font-bold text-slate-700">
                  Không tìm thấy sản phẩm
                </div>

                <div className="mt-2 text-sm text-slate-500">
                  Hãy thử từ khóa khác
                </div>
              </div>
            )}

            {/* TABLE */}

            {products.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-slate-50 text-left text-xs uppercase tracking-[0.2em] text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Sản phẩm</th>

                      <th className="px-5 py-4">Danh mục</th>

                      <th className="px-5 py-4">Giá</th>

                      <th className="px-5 py-4">Kho</th>

                      <th className="px-5 py-4">Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-t border-slate-200">
                        <td className="px-5 py-4">
                          <button
                            onClick={() => openDetail(p.id)}
                            className="flex items-center gap-3 text-left"
                          >
                            <img
                              src={
                                p.imageUrl ||
                                "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80"
                              }
                              className="h-14 w-14 rounded-2xl object-cover"
                            />

                            <div>
                              <div className="font-semibold text-slate-900">
                                {p.name}
                              </div>

                              <div className="line-clamp-1 text-sm text-slate-500">
                                {p.description}
                              </div>
                            </div>
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          <Badge tone="blue">{p.category || "General"}</Badge>
                        </td>

                        <td className="px-5 py-4 font-semibold text-emerald-700">
                          {formatMoney(p.price)}
                        </td>

                        <td className="px-5 py-4">{p.stock}</td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEdit(p)}
                              className="rounded-xl bg-amber-50 p-2 text-amber-700"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => remove(p.id)}
                              className="rounded-xl bg-rose-50 p-2 text-rose-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}

      <Modal
        open={open}
        title={editingId ? "Sửa sản phẩm" : "Thêm sản phẩm"}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={() => setOpen(false)}
              className="rounded-2xl bg-slate-100 px-4 py-2 font-semibold"
            >
              Hủy
            </button>

            <button
              onClick={save}
              disabled={busy}
              className="rounded-2xl bg-emerald-600 px-4 py-2 font-semibold text-white disabled:bg-slate-300"
            >
              {busy ? "Đang lưu..." : "Lưu"}
            </button>
          </>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium">Tên sản phẩm</span>

            <input
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium">Danh mục</span>
            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Giá</span>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Tồn kho</span>
            <input
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium">Mô tả</span>
            <textarea
              rows="4"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium">Ảnh sản phẩm</span>
            <div className="flex items-center gap-4 rounded-3xl border border-dashed border-slate-300 p-4">
              <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
                <ImageIcon size={24} />
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setForm({ ...form, image: e.target.files?.[0] || null })
                }
              />
            </div>
          </label>
        </div>
      </Modal>

      <Modal
        open={!!detail}
        title="Chi tiết sản phẩm"
        onClose={() => setDetail(null)}
        footer={
          <button
            onClick={() => setDetail(null)}
            className="rounded-2xl bg-slate-100 px-4 py-2 font-semibold"
          >
            Đóng
          </button>
        }
      >
        {detail && (
          <div className="grid gap-5 md:grid-cols-[220px_1fr]">
            <img
              src={
                detail.imageUrl ||
                "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
              }
              className="h-56 w-full rounded-3xl object-cover"
            />
            <div className="space-y-3">
              <h3 className="text-2xl font-black">{detail.name}</h3>
              <Badge tone="green">{detail.category || "General"}</Badge>
              <div className="text-2xl font-black text-emerald-700">
                {formatMoney(detail.price)}
              </div>
              <p className="text-slate-600">{detail.description}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <div className="text-slate-500">Tồn kho</div>
                  <div className="font-semibold">{detail.stock}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <div className="text-slate-500">Image</div>
                  <div className="truncate font-semibold">
                    {detail.imageUrl ? "Cloudinary" : "Default"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
