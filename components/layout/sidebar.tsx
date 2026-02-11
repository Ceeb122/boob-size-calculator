import Link from 'next/link';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/cards', label: 'Inventory' },
  { href: '/customers', label: 'Customers' },
  { href: '/suppliers', label: 'Suppliers' },
  { href: '/sales', label: 'Sales' },
  { href: '/purchases', label: 'Purchases' }
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <h1>Wedding Card ERP</h1>
      <nav>
        {links.map((item) => (
          <Link key={item.href} href={item.href} className="nav-link">
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
