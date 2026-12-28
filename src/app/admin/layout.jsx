import AdminLanguageProvider from "@/components/admin/AdminLanguageProvider";

export default function AdminLayout({ children }) {
  return <AdminLanguageProvider>{children}</AdminLanguageProvider>;
}
