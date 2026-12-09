import Link from "next/link";
import { FiPlus, FiEdit2, FiUserX, FiUserCheck, FiSearch } from "react-icons/fi";
import { PageHeader, Card, Badge, EmptyState, inputCls, btn, cx, FilterField } from "@/components/ui";
import { FlashToast, ConfirmSubmit } from "@/components/client";
import { PenggunaForm } from "@/components/forms/AdminForms";
import { Pagination } from "@/components/shared";
import { requireUser } from "@/lib/auth";
import { listPengguna, getPenggunaUntukEdit } from "@/lib/data/pengguna";
import { getKabupatenList } from "@/lib/data/referensi";
import { parseId } from "@/lib/validation";
import { formatRelatif } from "@/lib/format";
import { ROLE_LABEL, PER_PAGE } from "@/lib/constants";
import { toggleAktifPengguna } from "@/actions/admin";
import Select from "@/components/Select";
import { FilterPanel } from "@/components/Kontrol";
import { DaftarKartu, KartuData, Inisial } from "@/components/KartuData";
import ModalForm from "@/components/ModalForm";
import { toQueryString } from "@/lib/filters";

const PERAN_CLS = {
  admin: "bg-accent/15 text-accent-hover ring-accent/30",
  petugas: "bg-white/[0.08] text-ink ring-white/10",
  masyarakat: "bg-white/5 text-muted ring-white/10",
};

function StatusAkun({ aktif }) {
  return aktif
    ? <Badge className="bg-risk-rendah/15 text-risk-rendah ring-risk-rendah/30">Aktif</Badge>
    : <Badge className="bg-white/5 text-muted ring-white/10">Nonaktif</Badge>;
}

// Tombol ubah dan aktif/nonaktif, dipakai di tabel dan kartu
function AksiPengguna({ u, adminId, editHref }) {
  return (
    <>
      <Link href={editHref} className={btn.small} scroll={false}><FiEdit2 className="h-3 w-3" /> Ubah</Link>
      {u.id !== adminId && (
        <ConfirmSubmit
          action={toggleAktifPengguna}
          fields={{ id: u.id }}
          title={u.is_active ? "Nonaktifkan akun?" : "Aktifkan akun?"}
          message={u.is_active ? `${u.nama} tidak akan bisa masuk dan sesi aktifnya dihapus. Data yang pernah dicatat tetap tersimpan.` : `${u.nama} akan dapat masuk kembali.`}
          confirmText={u.is_active ? "Nonaktifkan" : "Aktifkan"}
          className={btn.small}
          tone={u.is_active ? "danger" : "primary"}
        >
          {u.is_active ? <><FiUserX className="h-3 w-3" /> Nonaktifkan</> : <><FiUserCheck className="h-3 w-3" /> Aktifkan</>}
        </ConfirmSubmit>
      )}
    </>
  );
}

export const metadata = { title: "Pengguna" };

export default async function PenggunaPage({ searchParams }) {
  const sp = await searchParams;
  const admin = await requireUser(["admin"]);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const role = ["admin", "petugas", "masyarakat"].includes(sp.role) ? sp.role : null;
  const page = Math.max(1, Number(sp.page) || 1);

  const [{ rows: list, total }, kabupaten] = await Promise.all([listPengguna({ q, role, page }), getKabupatenList()]);

  const editId = parseId(sp.edit);
  const editUser = editId ? await getPenggunaUntukEdit(editId) : null;
  const showForm = sp.form === "baru" || editUser;
  // Pop up dibuka/ditutup lewat URL, filter dan halaman yang sedang dilihat tetap dipertahankan
  const listHref = `/dashboard/pengguna${toQueryString(sp, { edit: undefined, form: undefined, pesan: undefined })}`;
  const editHref = (id) => `/dashboard/pengguna${toQueryString(sp, { edit: String(id), form: undefined, pesan: undefined })}`;
  const baruHref = `/dashboard/pengguna${toQueryString(sp, { form: "baru", edit: undefined, pesan: undefined })}`;

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow="Administrasi"
        title="Pengguna"
        description="Kelola akun admin, petugas, dan masyarakat. Akun nonaktif tidak dapat masuk dan sesi aktifnya langsung dihapus."
        actions={<Link href={baruHref} className={btn.primary} scroll={false}><FiPlus className="h-4 w-4" /> Tambah akun</Link>}
      />
      {showForm && (
        <ModalForm
          key={editUser?.id ?? "baru"}
          judul={editUser ? "Ubah akun" : "Tambah akun"}
          keterangan={editUser ? `${editUser.nama} · ${editUser.email}` : "Akun baru langsung aktif dan bisa dipakai masuk."}
          tutupHref={listHref}
        >
          <PenggunaForm initial={editUser} kabupaten={kabupaten} batalHref={listHref} />
        </ModalForm>
      )}
      <FilterPanel action="/dashboard/pengguna" resetHref="/dashboard/pengguna" aktif={[q, role].filter(Boolean).length} kolom={3} submitLabel="Cari">
        <FilterField label="Cari pengguna" htmlFor="p-q" className="lg:col-span-2">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="p-q" name="q" defaultValue={q} placeholder="Nama atau email" className={cx(inputCls, "pl-10")} />
          </div>
        </FilterField>
        <FilterField label="Peran">
          <Select name="role" defaultValue={role ?? ""} aria-label="Peran">
            <option value="">Semua peran</option>
            <option value="admin">Admin</option>
            <option value="petugas">Petugas</option>
            <option value="masyarakat">Masyarakat</option>
          </Select>
        </FilterField>
      </FilterPanel>

      {list.length === 0 ? (
        <Card>
          <EmptyState title="Pengguna tidak ditemukan" />
        </Card>
      ) : (
        <>
          <DaftarKartu>
            {list.map((u) => (
              <KartuData
                key={u.id}
                redup={!u.is_active}
                avatar={<Inisial nama={u.nama} />}
                judul={<>{u.nama} {u.id === admin.id && <span className="text-xs font-normal text-muted">(Anda)</span>}</>}
                sub={u.email}
                badge={<Badge className={PERAN_CLS[u.role]}>{ROLE_LABEL[u.role]}</Badge>}
                detail={[
                  ["Status", <StatusAkun key="s" aktif={u.is_active} />],
                  ["Wilayah tugas", u.kabupaten_nama ?? "-"],
                  ["No. HP", u.no_hp],
                  ["Login terakhir", u.last_login_at ? formatRelatif(u.last_login_at) : "Belum pernah"],
                ]}
                aksi={<AksiPengguna u={u} adminId={admin.id} editHref={editHref(u.id)} />}
              />
            ))}
          </DaftarKartu>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="border-b border-line bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Nama</th>
                    <th className="px-4 py-3 font-medium">Peran</th>
                    <th className="px-4 py-3 font-medium">Wilayah tugas</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Login terakhir</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.map((u) => (
                    <tr key={u.id} className={cx("transition hover:bg-white/[0.03]", !u.is_active && "opacity-60")}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{u.nama} {u.id === admin.id && <span className="text-xs text-muted">(Anda)</span>}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={PERAN_CLS[u.role]}>{ROLE_LABEL[u.role]}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted">{u.kabupaten_nama ?? "-"}</td>
                      <td className="px-4 py-3">
                        <StatusAkun aktif={u.is_active} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">{u.last_login_at ? formatRelatif(u.last_login_at) : "Belum pernah"}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <AksiPengguna u={u} adminId={admin.id} editHref={editHref(u.id)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
      <Pagination basePath="/dashboard/pengguna" sp={sp} page={page} pages={Math.max(1, Math.ceil(total / PER_PAGE))} total={total} />
    </>
  );
}