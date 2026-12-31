import Link from "next/link";
import { AdminLanguageSwitch, AdminThemeSwitch } from "./AdminLanguageProvider";
import Image from "next/image";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";
import InitialAvatar from "@/components/InitialAvatar";
import styles from "@/components/admin/Admin.module.css";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/crm", label: "CRM pipeline", icon: "pipeline" },
  { href: "/admin/orders", label: "Orders", icon: "orders" },
  { href: "/admin/invoices", label: "Invoices", icon: "invoices" },
  { href: "/admin/enquiries", label: "Enquiries", icon: "inbox" },
  { href: "/admin/appointments", label: "Appointments", icon: "calendar" },
  { href: "/admin/chat", label: "Live chat", icon: "chat" },
  { href: "/admin/projects-chat", label: "Projects chat", icon: "projectChat" },
  { href: "/admin/users", label: "Customers", icon: "users" },
  { href: "/admin/pricing", label: "Calculator pricing", icon: "pricing" }
];

function NavIcon({ name }) {
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    pipeline: <><circle cx="5" cy="6" r="2" /><circle cx="19" cy="12" r="2" /><circle cx="5" cy="18" r="2" /><path d="M7 6h4a3 3 0 0 1 3 3 3 3 0 0 0 3 3M7 18h4a3 3 0 0 0 3-3" /></>,
    orders: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
    invoices: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    inbox: <><path d="M4 5h16v14H4z" /><path d="m4 13 4-3h8l4 3" /></>,
    calendar: <><path d="M7 3v3M17 3v3M4 9h16" /><rect x="4" y="5" width="16" height="16" rx="3" /></>,
    chat: <><path d="M4 5h16v12H9l-5 4z" /><path d="M8 9h8M8 13h5" /></>,
    projectChat: <><path d="M4 5h10v10H8l-4 4z" /><path d="M14 9h6v10l-3-2h-3" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5" /></>,
    pricing: <><circle cx="12" cy="12" r="9" /><path d="M15 8.5c-.7-.7-1.7-1-3-1-1.7 0-3 .8-3 2s1.1 1.8 3 2.2 3 1 3 2.3-1.3 2.3-3 2.3c-1.2 0-2.3-.4-3-1.1M12 5v14" /></>
  };
  return <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function AdminShell({ activePath, admin, children, eyebrow, title }) {
  return (
    <div className={styles.adminPage}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <Link className={styles.brand} href="/admin/dashboard">
            <Image src="/New-Logo.webp" alt="Amigos Maler" width={42} height={42} priority />
            <span>Amigos Admin</span>
          </Link>
        </div>

        <AdminLanguageSwitch />
        <nav className={styles.nav} aria-label="Admin navigation">
          <span className={styles.navLabel}>Workspace</span>
          {navItems.map((item) => (
            <Link className={activePath === item.href ? styles.navActive : ""} href={item.href} key={item.href}>
              <NavIcon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.adminCard}>
          <InitialAvatar className={styles.avatar} name={admin.email} />
          <div>
            <span>Signed In</span>
            <strong>{admin.email}</strong>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h1>{title}</h1>
          </div>
          <div className={styles.headerTools}>
            <AdminThemeSwitch />
            <InitialAvatar className={styles.avatar} name={admin.email} />
            <AdminLogoutButton />
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
