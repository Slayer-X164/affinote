import { requireAdmin } from "@/lib/admin/access";
import Shell from "./Shell";
import "./admin.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin panel",
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  return <Shell name={user.name || user.email.split("@")[0]}>{children}</Shell>;
}
