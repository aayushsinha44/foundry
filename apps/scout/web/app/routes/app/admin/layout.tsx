import { Outlet } from "react-router";
import { AdminNav } from "../../../components/admin/admin-nav";

export default function AdminLayout() {
  return (
    <div className="space-y-6">
      <AdminNav />
      <Outlet />
    </div>
  );
}
