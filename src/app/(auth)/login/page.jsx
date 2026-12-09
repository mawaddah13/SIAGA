import { redirect } from "next/navigation";
import { FiClock, FiLock } from "react-icons/fi";
import { LoginForm } from "@/components/forms/AuthForms";
import { getCurrentUser, homeFor } from "@/lib/auth";

export const metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user));

  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : null;

  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Masuk ke SIAGA</h1>
      <p className="mt-2 text-sm text-muted">Informasi publik dapat diakses tanpa login. Masuk untuk mengelola data atau memantau wilayah.</p>

      {sp.sesi === "habis" && (
        <div className="animate-fade-in mt-6 flex items-start gap-2 rounded-2xl border border-warn-siaga/30 bg-warn-siaga/10 px-4 py-3 text-sm text-orange-100">
          <FiClock className="mt-0.5 h-4 w-4 shrink-0" /> Sesi Anda telah berakhir. Silakan masuk kembali.
        </div>
      )}
      {sp.sesi === "perlu" && (
        <div className="animate-fade-in mt-6 flex items-start gap-2 rounded-2xl glass-soft px-4 py-3 text-sm text-ink/85">
          <FiLock className="mt-0.5 h-4 w-4 shrink-0" /> Halaman tersebut memerlukan login.
        </div>
      )}

      <div className="mt-6">
        <LoginForm next={next} />
      </div>
    </>
  );
}