"use client";
// Dropdown kaca pengganti <select> bawaan browser (yang daftar pilihannya tidak bisa diberi gaya).
// Dipakai persis seperti <select>: isi dengan <option>, beri name/defaultValue/value/onChange.
// Nilai dikirim lewat <input type="hidden">, sehingga tetap ikut terkirim di formulir GET maupun Server Action.
import { Children, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiChevronDown, FiSearch } from "react-icons/fi";
import { cx, inputCls } from "./ui";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Mengubah children <option>/<optgroup> menjadi daftar { value, label, group, disabled }
function bacaOpsi(children, group = null, out = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === "optgroup") bacaOpsi(child.props.children, child.props.label, out);
    else if (child.type === "option") {
      const label = Children.toArray(child.props.children).join("");
      out.push({ value: String(child.props.value ?? label), label, group, disabled: Boolean(child.props.disabled) });
    }
  });
  return out;
}

export default function Select({
  name, id, value, defaultValue, onChange, children, className, disabled = false, placeholder = "Pilih…",
  "aria-label": ariaLabel, "aria-invalid": ariaInvalid, searchable, required, bare = false,
}) {
  const options = useMemo(() => bacaOpsi(children), [children]);
  const controlled = value !== undefined;
  const [inner, setInner] = useState(String(defaultValue ?? options[0]?.value ?? ""));
  const current = controlled ? String(value ?? "") : inner;
  const selected = options.find((o) => o.value === current);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [cari, setCari] = useState("");
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const autoId = useId();
  const listId = `${id ?? autoId}-list`;
  const pakaiCari = searchable ?? options.length > 9;

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, cari]);

  // Posisi daftar dihitung dari tombol; muncul ke atas bila ruang di bawah sempit
  const hitungPosisi = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r) return;
    const tinggi = Math.min(320, 52 + options.length * 40);
    const bawah = window.innerHeight - r.bottom;
    const keAtas = bawah < tinggi + 12 && r.top > bawah;
    setPos({
      left: Math.min(r.left, window.innerWidth - Math.max(r.width, 220) - 8),
      width: Math.max(r.width, 220),
      top: keAtas ? undefined : r.bottom + 6,
      bottom: keAtas ? window.innerHeight - r.top + 6 : undefined,
      keAtas,
    });
  };

  useIsoLayoutEffect(() => {
    if (!open) return;
    hitungPosisi();
    const onMove = () => hitungPosisi();
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Tutup saat klik di luar
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!btnRef.current?.contains(e.target) && !listRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, [open]);

  // Fokus ke kotak cari / opsi aktif saat dibuka
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      if (pakaiCari) searchRef.current?.focus();
      listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
    }, 10);
    return () => clearTimeout(t);
  }, [open, pakaiCari]);

  const buka = () => {
    if (disabled) return;
    const idx = Math.max(0, options.findIndex((o) => o.value === current));
    setActive(idx);
    setCari("");
    setOpen(true);
  };

  const pilih = (opt) => {
    if (!opt || opt.disabled) return;
    if (!controlled) setInner(opt.value);
    onChange?.({ target: { name, value: opt.value }, currentTarget: { name, value: opt.value } });
    setOpen(false);
    btnRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        buka();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      btnRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(tampil.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      pilih(tampil[active]);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  let grupSebelumnya = null;
  return (
    <div className={cx("relative min-w-0", className?.includes("w-auto") && "w-auto")}>
      {name && <input type="hidden" name={name} value={current} required={required} />}
      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        onClick={() => (open ? setOpen(false) : buka())}
        onKeyDown={onKeyDown}
        className={cx(
          bare ? "w-full bg-transparent text-sm text-ink outline-none" : inputCls,
          className,
          "flex items-center justify-between gap-2 text-left",
          open && !bare && "border-aurora/55 bg-white/[0.07] ring-4 ring-aurora/10"
        )}
      >
        <span className={cx("truncate", !selected && "text-muted/70")}>{selected?.label ?? placeholder}</span>
        <FiChevronDown className={cx("h-4 w-4 shrink-0 text-muted transition-transform duration-300", open && "rotate-180 text-aurora")} />
      </button>

      {open && pos &&
        createPortal(
          <div
            ref={listRef}
            className={cx("glass-menu fixed z-[80] overflow-hidden rounded-xl", pos.keAtas ? "animate-fade-in" : "animate-dropdown")}
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }}
            onKeyDown={onKeyDown}
          >
            {pakaiCari && (
              <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
                <FiSearch className="h-3.5 w-3.5 text-muted" />
                <input
                  ref={searchRef}
                  value={cari}
                  onChange={(e) => {
                    setCari(e.target.value);
                    setActive(0);
                  }}
                  placeholder="Cari…"
                  className="w-full bg-transparent py-1 text-sm text-ink placeholder:text-muted/60 outline-none"
                  aria-label="Cari pilihan"
                />
              </div>
            )}
            <ul id={listId} role="listbox" aria-label={ariaLabel} className="max-h-72 overflow-y-auto p-1.5">
              {tampil.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">Tidak ada pilihan yang cocok.</li>}
              {tampil.map((o, i) => {
                const judulGrup = o.group && o.group !== grupSebelumnya ? o.group : null;
                grupSebelumnya = o.group;
                const dipilih = o.value === current;
                return (
                  <li key={`${o.group}-${o.value}`} role="presentation">
                    {judulGrup && <p className="px-3 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/70">{judulGrup}</p>}
                    <div
                      role="option"
                      aria-selected={dipilih}
                      aria-disabled={o.disabled}
                      data-active={i === active}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pilih(o)}
                      className={cx(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                        i === active && "bg-white/[0.08]",
                        dipilih ? "text-aurora" : "text-ink/85",
                        o.disabled && "cursor-not-allowed opacity-40"
                      )}
                    >
                      <span className="truncate">{o.label}</span>
                      {dipilih && <FiCheck className="h-4 w-4 shrink-0" />}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body
        )}
    </div>
  );
}
