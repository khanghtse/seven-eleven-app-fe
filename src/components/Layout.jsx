import React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Boxes, ClipboardList, Store, ShieldCheck } from 'lucide-react'
import Logo from './Logo'

const navItems = [
  { to: '/', label: 'Cửa hàng', icon: Store },
  { to: '/admin/products', label: 'Quản lý sản phẩm', icon: Boxes },
  { to: '/admin/orders', label: 'Đơn hàng', icon: ClipboardList },
]

function NavItem({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
          isActive
            ? 'bg-emerald-600 text-white shadow-soft'
            : 'text-slate-600 hover:bg-slate-100'
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  )
}

export default function Layout() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <Link to="/" className="flex items-center gap-3">
            <Logo />
          </Link>
          <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 md:flex">
            <ShieldCheck size={14} className="text-emerald-600" />
            {isAdmin ? 'Admin dashboard' : 'Fast checkout experience'}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:px-6 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-[28px] bg-white p-4 shadow-soft ring-1 ring-slate-200 lg:sticky lg:top-24 lg:h-fit">
          <div className="mb-4 rounded-3xl bg-gradient-to-br from-emerald-600 to-lime-500 p-5 text-white">
            <div className="text-xs uppercase tracking-[0.35em] text-white/80">7-Eleven</div>
            <h2 className="mt-2 text-xl font-black leading-tight">Quản trị cửa hàng</h2>
            <p className="mt-2 text-sm text-white/85">Sản phẩm, đơn hàng.</p>
          </div>
          <nav className="space-y-2">
            {navItems.map(item => <NavItem key={item.to} {...item} />)}
          </nav>
        </aside>

        <main className="min-h-[calc(100vh-160px)]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
