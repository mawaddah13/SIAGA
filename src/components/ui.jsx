// Komponen tampilan sederhana (tanpa state) yang bisa dipakai di server maupun client.
import Link from "next/link";
import { FaWater, FaMountain } from "react-icons/fa";
import { FiCheck, FiTool, FiRadio, FiInbox } from "react-icons/fi";
import {
  STATUS_KEJADIAN, STATUS_PERINGATAN, RISIKO_CLS, PERINGATAN_CLS, KATEGORI_CLS,
} from "@/lib/constants";

// Menggabungkan class. Jika ada class yang saling bertabrakan (mis. "w-full" lalu "w-auto",
// atau "px-5" lalu "px-4"), class yang ditulis terakhir yang dipakai.
const GROUPS = [
  [/^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|hidden|contents|table)$/, "display"],
  [/^w-/, "w"],
  [/^h-/, "h"],
  [/^px-/, "px"],
  [/^py-/, "py"],
  [/^gap-/, "gap"],
  [/^rounded(-(none|sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\]))?$/, "rounded"],
  [/^text-(xs|sm|base|lg|xl|[2-9]xl|\[\d[^\]]*\])$/, "text-size"],
  [/^text-(?!(left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$)/, "text-color"],
];

function splitVariant(token) {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === "[") depth++;
    else if (ch === "]") depth--;
    else if (ch === ":" && depth === 0) cut = i;
  }
  return [token.slice(0, cut + 1), token.slice(cut + 1)];
}

export function cx(...classes) {
  const list = classes.filter(Boolean).join(" ").split(/\s+/).filter(Boolean);
  const seen = new Set();
  const out = [];
  for (let i = list.length - 1; i >= 0; i--) {
    const [variant, base] = splitVariant(list[i]);
    const group = GROUPS.find(([re]) => re.test(base));
    if (group) {
      const key = variant + group[1];
      if (seen.has(key)) continue;
      seen.add(key);
    }
    out.push(list[i]);
  }
  return out.reverse().join(" ");
}

// ---------- Efek muncul saat di-scroll ----------
// Pakai: <div {...reveal(i)}> atau <div {...reveal(0, "left")}>. Jeda bertambah sesuai urutan.
export function reveal(i = 0, variant = "", step = 90) {
  return { "data-reveal": variant, style: { "--d": `${Math.min(i, 8) * step}ms` } };
}

// ---------- Kelas tombol & input yang dipakai berulang ----------
const btnBase =
  "group/btn inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-all duration-300 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55";

export const btn = {
  primary:
    `${btnBase} bg-gradient-to-b from-[#ff5a33] to-accent px-5 py-2.5 font-semibold text-white shadow-[0_10px_28px_-10px_rgb(240_61_22/0.8),inset_0_1px_0_rgb(255_255_255/0.25)] hover:shadow-[0_14px_34px_-8px_rgb(255_87_51/0.85),inset_0_1px_0_rgb(255_255_255/0.3)] hover:brightness-110`,
  secondary:
    `${btnBase} border border-white/15 bg-white/[0.06] px-5 py-2.5 text-ink backdrop-blur-md hover:border-aurora/40 hover:bg-white/[0.1] hover:shadow-[0_0_28px_-10px_rgb(61_219_176/0.6)]`,
  ghost:
    `${btnBase} px-4 py-2 text-ink/70 hover:bg-white/[0.07] hover:text-ink`,
  danger:
    `${btnBase} border border-red-400/30 bg-red-500/10 px-5 py-2.5 text-red-200 hover:border-red-400/50 hover:bg-red-500/20`,
  small:
    `${btnBase} gap-1.5 border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs text-ink hover:border-aurora/40 hover:bg-white/[0.11]`,
  icon:
    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-ink backdrop-blur-md transition-all duration-300 hover:border-aurora/40 hover:bg-white/[0.12] active:scale-95 disabled:opacity-40",
};

export const inputCls =
  "w-full rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 backdrop-blur-md transition duration-300 hover:border-white/20 focus:border-aurora/55 focus:bg-white/[0.07] focus:outline-none focus:ring-4 focus:ring-aurora/10 aria-[invalid=true]:border-red-400/60 aria-[invalid=true]:ring-red-500/15 disabled:opacity-60";

export const labelCls = "mb-1.5 block text-sm font-medium text-ink/90";

export function Field({ label, name, error, hint, required, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className={labelCls}>
          {label} {required && <span className="text-accent">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="animate-fade-in mt-1.5 text-xs text-red-300" role="alert">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

// ---------- Badge ----------
export function Badge({ className, children, title }) {
  return (
    <span
      title={title}
      className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset backdrop-blur-sm", className)}
    >
      {children}
    </span>
  );
}

export function DisasterIcon({ kode, className = "h-3.5 w-3.5" }) {
  return kode === "longsor" ? <FaMountain className={className} aria-hidden /> : <FaWater className={className} aria-hidden />;
}

export function KategoriBadge({ kode, nama }) {
  return (
    <Badge className={KATEGORI_CLS[kode]}>
      <DisasterIcon kode={kode} className="h-3 w-3" />
      {nama ?? (kode === "longsor" ? "Tanah Longsor" : "Banjir")}
    </Badge>
  );
}

export function RisikoBadge({ kode, nama, prefix = true }) {
  if (!kode) return <Badge className="bg-white/5 text-muted ring-white/10">Belum dinilai</Badge>;
  return <Badge className={RISIKO_CLS[kode]}>{prefix ? "Risiko " : ""}{nama}</Badge>;
}

export function StatusBadge({ status }) {
  const s = STATUS_KEJADIAN[status];
  if (!s) return null;
  return (
    <Badge className={s.cls}>
      {status === "aktif" && <FiRadio className="h-3 w-3" />}
      {status === "penanganan" && <FiTool className="h-3 w-3" />}
      {status === "selesai" && <FiCheck className="h-3 w-3" />}
      {s.label}
    </Badge>
  );
}

export function PeringatanBadge({ kode, nama }) {
  return <Badge className={cx(PERINGATAN_CLS[kode], "uppercase tracking-wide")}>{nama}</Badge>;
}

export function PeringatanStatusBadge({ status }) {
  const s = STATUS_PERINGATAN[status];
  return s ? <Badge className={s.cls}>{s.label}</Badge> : null;
}

export function SimulasiBadge() {
  return (
    <Badge className="bg-white/[0.06] text-muted ring-white/10" title="Data simulasi untuk demonstrasi, bukan laporan nyata">
      Data simulasi
    </Badge>
  );
}

// ---------- Layout ----------
// Kartu kaca. hover=true untuk kartu yang bisa diklik (terangkat + kilau). reveal=urutan untuk efek muncul.
export function Card({ className, children, hover = false, reveal: order, as: Tag = "div" }) {
  const r = order === undefined ? {} : reveal(order);
  return (
    <Tag {...r} className={cx("glass rounded-2xl", hover && "lift sheen", className)}>
      {children}
    </Tag>
  );
}

export function Eyebrow({ children, className }) {
  return (
    <span className={cx("inline-block text-sm font-medium text-aurora", className)}>
      {children}
    </span>
  );
}

// Satu isian di panel filter: label kecil di atas, isian di bawah
export function FilterField({ label, htmlFor, children, className }) {
  return (
    <div className={cx("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-muted">{label}</label>
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div data-reveal="">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-[2.6rem]">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2" {...reveal(1)}>{actions}</div>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, align = "center", className }) {
  return (
    <div data-reveal="" className={cx("mb-10", align === "center" && "text-center", className)}>
      {eyebrow && <p className="text-sm text-muted">{eyebrow}</p>}
      <h2 className="mt-2 font-display text-3xl font-semibold md:text-[2.75rem] md:leading-tight">{title}</h2>
      {description && <p className={cx("mt-3 text-sm leading-relaxed text-muted", align === "center" && "mx-auto max-w-2xl")}>{description}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon = FiInbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 rounded-full border border-white/10 bg-white/[0.05] p-4 shadow-[0_0_40px_-12px_rgb(61_219_176/0.5)]">
        <Icon className="h-6 w-6 text-aurora" />
      </div>
      <p className="font-display text-lg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatTile({ label, value, icon: Icon, tone = "default", children, order }) {
  const toneCls = {
    default: "text-ink",
    accent: "text-accent-hover",
    banjir: "text-banjir",
    longsor: "text-longsor",
    sedang: "text-risk-sedang",
    muted: "text-muted",
    aurora: "text-aurora",
  }[tone];
  return (
    <Card hover reveal={order ?? 0} className="p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-muted">{label}</p>
        {Icon && (
          <span className="rounded-full border border-white/10 bg-white/[0.05] p-1.5">
            <Icon className={cx("h-3.5 w-3.5", toneCls)} />
          </span>
        )}
      </div>
      <p className={cx("mt-3 font-display text-4xl font-semibold tabular-nums", toneCls)}>{value}</p>
      {children}
    </Card>
  );
}

export function TextLink({ href, children, className }) {
  return (
    <Link href={href} className={cx("text-aurora underline-offset-4 transition hover:text-ink hover:underline", className)}>
      {children}
    </Link>
  );
}
