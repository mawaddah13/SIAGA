// Perhitungan proyeksi Web Mercator untuk menampilkan ubin (tile) OpenStreetMap
// tanpa library peta. Dipakai di server dan browser.

export const TILE_SIZE = 256;
export const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;

// Batas Provinsi Sulawesi Selatan (perkiraan, termasuk kepulauan)
export const SULSEL_BOUNDS = { north: -1.8, south: -7.6, west: 117.4, east: 121.9 };
export const SULSEL_CENTER = { lat: -4.15, lng: 120.0 };

export function project(lat, lng, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

export function unproject(x, y, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

// Zoom terbesar yang membuat seluruh batas muat di area berukuran width x height.
export function fitZoom(bounds, width, height, min = 5, max = 12) {
  for (let z = max; z >= min; z--) {
    const a = project(bounds.north, bounds.west, z);
    const b = project(bounds.south, bounds.east, z);
    if (b.x - a.x <= width * 0.95 && b.y - a.y <= height * 0.95) return z;
  }
  return min;
}

// Daftar tile yang dibutuhkan untuk menutupi area tertentu.
export function tilesFor(centerX, centerY, zoom, width, height) {
  const n = 2 ** zoom;
  const left = centerX - width / 2;
  const top = centerY - height / 2;
  const tiles = [];
  for (let tx = Math.floor(left / TILE_SIZE); tx <= Math.floor((left + width) / TILE_SIZE); tx++) {
    for (let ty = Math.floor(top / TILE_SIZE); ty <= Math.floor((top + height) / TILE_SIZE); ty++) {
      if (ty < 0 || ty >= n) continue;
      const wrappedX = ((tx % n) + n) % n;
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        url: TILE_URL(zoom, wrappedX, ty),
        left: tx * TILE_SIZE - left,
        top: ty * TILE_SIZE - top,
      });
    }
  }
  return tiles;
}

export function inSulsel(lat, lng) {
  return lat <= -1.5 && lat >= -8 && lng >= 117 && lng <= 122.5;
}
