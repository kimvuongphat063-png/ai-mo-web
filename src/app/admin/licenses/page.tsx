import { DashboardShell } from "@/components/dashboard";
import { listLicenses } from "@/lib/licenses";
import { LicenseManager } from "./license-manager";

export const dynamic = "force-dynamic";

export default async function AdminLicensesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const params = await searchParams;
  const search = params.search ?? "";
  const status = params.status ?? "all";

  let licenses: Awaited<ReturnType<typeof listLicenses>> = [];
  let loadError: string | null = null;
  try {
    licenses = await listLicenses({ search, status });
  } catch (err) {
    console.error("[admin/licenses] Failed to load licenses:", err);
    loadError =
      "Chưa kết nối được bảng License trong cơ sở dữ liệu. Hãy chạy `npx prisma db push`.";
  }

  return (
    <DashboardShell admin title="Quản lý giấy phép">
      {loadError && (
        <div
          className="dash-card"
          style={{ marginBottom: 16, borderColor: "#ff8b8b", color: "#ff8b8b" }}
        >
          {loadError}
        </div>
      )}
      <LicenseManager
        initialLicenses={licenses}
        initialSearch={search}
        initialStatus={status}
      />
    </DashboardShell>
  );
}
