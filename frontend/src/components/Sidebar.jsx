import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package,
  TrendingUp, TrendingDown, Apple, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/',         label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/sales',    label: 'Sales',       icon: ShoppingCart },
  { to: '/purchases',label: 'Purchases',   icon: Package },
  { to: '/income',   label: 'Income',      icon: TrendingUp },
  { to: '/expenses', label: 'Expenses',    icon: TrendingDown },
  { to: '/products', label: 'Products',    icon: Apple },
];

const styles = {
  sidebar: {
    width: 220,
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #15803d 0%, #166534 100%)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 100,
    transition: 'transform 0.2s ease',
  },
  header: {
    padding: '20px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.15)',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logo: { fontSize: 28 },
  shopName: { color: '#fff', fontWeight: 700, fontSize: 16, lineHeight: 1.2 },
  shopSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  nav: { flex: 1, padding: '12px 8px' },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 8,
    color: 'rgba(255,255,255,0.75)',
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 2,
    transition: 'all 0.15s',
  },
  navLinkActive: {
    background: 'rgba(255,255,255,0.18)',
    color: '#fff',
  },
  footer: {
    padding: '12px 16px',
    borderTop: '1px solid rgba(255,255,255,0.15)',
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    textAlign: 'center',
  },
  mobileToggle: {
    display: 'none',
    position: 'fixed',
    top: 12,
    left: 12,
    zIndex: 200,
    background: '#15803d',
    border: 'none',
    borderRadius: 8,
    padding: 8,
    color: '#fff',
  },
};

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        style={{ ...styles.mobileToggle, display: 'flex' }}
        className="mobile-menu-btn"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside
        style={{
          ...styles.sidebar,
          transform: open ? 'translateX(0)' : undefined,
        }}
        className="sidebar"
      >
        <div style={styles.header}>
          <span style={styles.logo}>🍎</span>
          <div>
            <div style={styles.shopName}>Fruit Shop</div>
            <div style={styles.shopSub}>Manager</div>
          </div>
        </div>

        <nav style={styles.nav}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {}),
              })}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={styles.footer}>
          Fruit Shop v1.0
        </div>
      </aside>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); }
          .sidebar.open { transform: translateX(0) !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </>
  );
}
