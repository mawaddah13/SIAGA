import Link from "next/link";
import { PageHeader, Card, Badge, EmptyState, FilterField } from "@/components/ui";
import { Pagination } from "@/components/shared";
import { requireUser } from "@/lib/auth";
import { listAktivitas } from "@/lib/data/aktivitas";
import { getStaf } from "@/lib/data/pengguna";
import { formatWaktu } from "@/lib/format";
import { ROLE_LABEL, PER_PAGE } from "@/lib/constants";
import Select from "@/components/Select";
import { FilterPanel } from "@/components/Kontrol";

export const metadata = { title: "Riwayat Perubahan Data" };

const ENTITAS = ["kejadian", "peringatan", "risiko", "pengguna", "wilayah", "referensi", "informasi", "sesi"];
const LINK = { kejadian: (id) => `/dashboard/kejadian/${id}`, peringatan: (id) => `/dashboard/peringatan/${id}/edit` };

export default async function AktivitasPage({ searchParams }) {
  const sp = await searchParams;
  await requireUser(["admin"]);
  const entitas = ENTITAS.includes(sp.entitas) ? sp.entitas : null;
  const userId = /^\d+$/.test(sp.user ?? "") ? Number(sp.user) : null;
  const page = Math.max(1, Number(sp.page) || 1);

  const [{ rows: list, total }, users] = await Promise.all([listAktivitas({ entitas, userId, page }), getStaf()]);

  return (
    <>
      <PageHeader eyebrow="Administrasi" title="Riwayat Perubahan Data" description="Catatan seluruh aktivitas admin dan petugas untuk memantau perubahan data di sistem." />
      <FilterPanel action="/dashboard/aktivitas" resetHref="/dashboard/aktivitas" aktif={[entitas, userId].filter(Boolean).length} kolom={2}>
        <FilterField label="Jenis data">
          <Select name="entitas" defaultValue={entitas ?? ""} aria-label="Jenis data">
            <option value="">Semua data</option>
            {ENTITAS.map((e) => <option key={e} value={e}>{e[0].toUpperCase() + e.slice(1)}</option>)}
          </Select>
        </FilterField>
        <FilterField label="Pengguna">
          <Select name="user" defaultValue={userId ?? ""} aria-label="Pengguna">
            <option value="">Semua admin & petugas</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.nama} ({ROLE_LABEL[u.role]})</option>)}
          </Select>
        </FilterField>
      </FilterPanel>
      <Card className="overflow-hidden">
        {list.length === 0 ? (
          <EmptyState title="Belum ada aktivitas" />
        ) : (
          <ul className="divide-y divide-line">
            {list.map((a) => (
              <li key={a.id} className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-white/5 text-muted ring-white/10 uppercase">{a.aksi}</Badge>
                    <Badge className="bg-white/[0.06] text-ink ring-white/10">{a.entitas}</Badge>
                    <span className="text-sm font-medium">{a.user_nama ?? "Sistem"}</span>
                    {a.user_role && <span className="text-xs text-muted">{ROLE_LABEL[a.user_role]}</span>}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {LINK[a.entitas] && a.entitas_id ? <Link href={LINK[a.entitas](a.entitas_id)} className="hover:text-ink">{a.keterangan}</Link> : a.keterangan}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-muted">{formatWaktu(a.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Pagination basePath="/dashboard/aktivitas" sp={sp} page={page} pages={Math.max(1, Math.ceil(total / (PER_PAGE * 2)))} total={total} />
    </>
  );
}
