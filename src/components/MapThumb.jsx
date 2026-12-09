// Gambar mini dari peta OpenStreetMap di sekitar satu titik (untuk kartu kejadian/wilayah).
// Ubin disusun 2x2 agar tetap tajam, diberi warna gelap kebiruan + rona sesuai jenis bencana.
import { project, tilesFor } from "@/lib/geo";
import { cx } from "./ui";

const TINT = {
  banjir: "from-banjir/35 via-aurora-2/10 to-transparent",
  longsor: "from-longsor/40 via-longsor/10 to-transparent",
  netral: "from-aurora/25 via-aurora-2/10 to-transparent",
};

export default function MapThumb({ lat, lng, zoom = 12, tint = "netral", pin = true, className }) {
  const W = 360;
  const H = 440;
  const c = project(Number(lat), Number(lng), zoom);
  const tiles = tilesFor(c.x, c.y, zoom, W, H);
  return (
    <div className={cx("absolute inset-0 overflow-hidden bg-[#0a1c24]", className)}>
      <div
        className="map-tiles map-thumb absolute left-1/2 top-1/2 transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
        style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2 }}
      >
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.key} src={t.url} alt="" loading="lazy" className="absolute max-w-none" style={{ left: t.left, top: t.top, width: 256, height: 256 }} />
        ))}
      </div>
      <div className={cx("absolute inset-0 bg-gradient-to-br mix-blend-screen", TINT[tint] ?? TINT.netral)} />
      {pin && (
        <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 -m-3 animate-ping rounded-full bg-white/25" />
          <span className="relative block h-3 w-3 rounded-full border-2 border-white bg-accent shadow-[0_0_14px_rgb(240_61_22/0.9)]" />
        </span>
      )}
    </div>
  );
}
