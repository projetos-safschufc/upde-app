import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  return (
    <div className="flex min-h-screen">
      <Sidebar perfil={user.perfil} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar user={user} />
        <main className="p-6 flex flex-col gap-5">{children}</main>
      </div>
    </div>
  );
}
