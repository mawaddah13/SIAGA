import Link from "next/link";
import { FiTrash2, FiAlertCircle, FiInfo } from "react-icons/fi";
import { PageHeader, Card, btn, cx } from "@/components/ui";
import { FlashToast, ConfirmSubmit } from "@/components/client";
import { KabupatenForm, KecamatanForm } from "@/components/forms/AdminForms";
import { requireUser } from "@/lib/auth";
import { getKabupatenRingkas, getKecamatanRingkas } from "@/lib/data/referensi";
import { parseId } from "@/lib/validation";
import { hapusKecamatan } from "@/actions/admin";

export const metadata = { title: "Data Wilayah" };

export default async function WilayahPage({ searchParams }) {
  const sp = await searchParams;
  await requireUser(["admin"]);
  const kabupaten = await getKabupatenRingkas();
  const selectedId = parseId(sp.kab) ?? kabupaten[0]?.id;
  const selected = kabupaten.find((k) => k.id === selectedId);
  const kecamatan = await getKecamatanRingkas(selectedId);

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow="Administrasi"
        title="Data Wilayah"
        description="Wilayah administratif Provinsi Sulawesi Selatan (24 kabupaten/kota). Admin dapat memperbarui koordinat pusat dan daftar kecamatan."
      />
      <Card className="mb-4 flex items-start gap-3 p-4 text-xs text-muted">
        <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-accent-hover" />
        Daftar kabupaten/kota dikunci sesuai cakupan sistem (hanya Sulawesi Selatan). Data kecamatan pada seed disusun dari data administrasi dan sebaiknya dicocokkan kembali dengan data terbaru Kemendagri.
      </Card>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="max-h-[70vh] overflow-y-auto p-2">
          {kabupaten.map((k) => (
            <Link
              key={k.id}
              href={`/dashboard/wilayah?kab=${k.id}`}
              scroll={false}
              className={cx("flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition", k.id === selectedId ? "bg-white/[0.07] shadow-[inset_3px_0_0_var(--color-accent)]" : "hover:bg-white/5")}
            >
              <span>
                <span className="block">{k.nama}</span>
                <span className="text-xs text-muted">{k.kode} · {k.jumlah_kecamatan} kecamatan</span>
              </span>
              <span className="text-xs text-muted">{k.jumlah_kejadian}</span>
            </Link>
          ))}
        </Card>

        {selected && (
          <div className="space-y-4">
            <Card className="p-5">
              <p className="text-xs uppercase tracking-wider text-muted">{selected.jenis} · kode {selected.kode}</p>
              <h2 className="font-display text-2xl">{selected.nama}</h2>
              <div className="mt-4">
                <KabupatenForm key={selected.id} kab={selected} />
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="font-display text-lg">Kecamatan ({kecamatan.length})</h3>
              {sp.gagal === "dipakai" && (
                <p className="animate-fade-in mt-3 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  <FiAlertCircle className="h-4 w-4" /> Kecamatan tidak dapat dihapus karena sudah dipakai oleh data kejadian.
                </p>
              )}
              <div className="mt-4">
                <KecamatanForm kabupatenId={selected.id} />
              </div>
              <ul className="mt-4 divide-y divide-line">
                {kecamatan.map((kc) => (
                  <li key={kc.id} className="flex items-center gap-2 py-2">
                    <div className="flex-1"><KecamatanForm kabupatenId={selected.id} kecamatan={kc} compact /></div>
                    <span className="w-20 text-right text-xs text-muted">{kc.jumlah_kejadian} kejadian</span>
                    {kc.jumlah_kejadian === 0 ? (
                      <ConfirmSubmit action={hapusKecamatan} fields={{ id: kc.id, kabupaten_id: selected.id }} title="Hapus kecamatan?" message={`Kecamatan ${kc.nama} akan dihapus dari daftar.`} confirmText="Hapus" className={btn.small}>
                        <FiTrash2 className="h-3 w-3" />
                      </ConfirmSubmit>
                    ) : (
                      <span className="w-[34px]" title="Dipakai oleh data kejadian" />
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
