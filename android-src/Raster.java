package PKG;

import java.io.*;
import java.nio.charset.StandardCharsets;

/** Writes pages as PWG Raster or Apple Raster (URF), the formats every driverless printer reads. Plain Java. */
final class Raster {
    private final OutputStream o; private final boolean urf;
    Raster(OutputStream o, boolean urf, int pages) throws IOException { this.o = o; this.urf = urf; if (urf) { o.write("UNIRAST\0".getBytes(StandardCharsets.US_ASCII)); i32(pages); } else o.write("RaS2".getBytes(StandardCharsets.US_ASCII)); }
    private void i32(int v) throws IOException { o.write(v >>> 24); o.write(v >>> 16); o.write(v >>> 8); o.write(v); }
    private static void put(byte[] h, int at, int v) { h[at] = (byte) (v >>> 24); h[at + 1] = (byte) (v >>> 16); h[at + 2] = (byte) (v >>> 8); h[at + 3] = (byte) v; }
    private static void put(byte[] h, int at, String s) { byte[] b = s.getBytes(StandardCharsets.US_ASCII); System.arraycopy(b, 0, h, at, Math.min(63, b.length)); }

    /** px is w x h pixels, 0xAARRGGBB. sides: 0 one side, 1 long edge, 2 short edge. turn: 0 none, 1 half turn, 2 mirror top to bottom, 3 mirror left to right */
    void page(int[] px, int w, int h, int dpi, boolean gray, int sides, int quality, int pages, String media, int turn) throws IOException {
        int n = gray ? 1 : 3;
        if (urf) { o.write(gray ? 8 : 24); o.write(gray ? 0 : 1); o.write(sides == 0 ? 1 : sides == 1 ? 3 : 2); o.write(quality); i32(0); i32(0); i32(w); i32(h); i32(dpi); i32(0); i32(0); }
        else { byte[] b = new byte[1796]; put(b, 0, "PwgRaster"); put(b, 272, sides == 0 ? 0 : 1); put(b, 276, dpi); put(b, 280, dpi); put(b, 340, 1); put(b, 352, Math.round(w * 72f / dpi)); put(b, 356, Math.round(h * 72f / dpi)); put(b, 368, sides == 2 ? 1 : 0); put(b, 372, w); put(b, 376, h); put(b, 384, 8); put(b, 388, 8 * n); put(b, 392, w * n); put(b, 400, gray ? 18 : 19); put(b, 420, n); put(b, 452, pages); put(b, 456, turn == 1 || turn == 3 ? -1 : 1); put(b, 460, turn == 1 || turn == 2 ? -1 : 1); put(b, 480, 0xFFFFFF); put(b, 484, quality); put(b, 1732, media); o.write(b); }
        byte[] prev = null, row = new byte[w * n];
        int same = 0; boolean fx = turn == 1 || turn == 3, fy = turn == 1 || turn == 2;
        for (int y = 0; y < h; y++) {
            int s = (fy ? h - 1 - y : y) * w; for (int x = 0; x < w; x++) { int p = px[s + (fx ? w - 1 - x : x)], r = p >> 16 & 255, g = p >> 8 & 255, b = p & 255; if (gray) row[x] = (byte) ((r * 77 + g * 151 + b * 28) >> 8); else { row[x * 3] = (byte) r; row[x * 3 + 1] = (byte) g; row[x * 3 + 2] = (byte) b; } }
            if (prev != null && same < 255 && java.util.Arrays.equals(prev, row)) { same++; continue; }
            if (prev != null) line(prev, n, same); else prev = new byte[w * n]; System.arraycopy(row, 0, prev, 0, row.length); same = 0;
        }
        line(prev, n, same);
    }
    private static boolean eq(byte[] b, int i, int j, int n) { for (int k = 0; k < n; k++) if (b[i * n + k] != b[j * n + k]) return false; return true; }
    private void line(byte[] b, int n, int same) throws IOException {
        o.write(same); int w = b.length / n;
        for (int i = 0; i < w;) { int r = 1; while (i + r < w && r < 128 && eq(b, i, i + r, n)) r++;
            if (r > 1 || i + 1 == w) { o.write(r - 1); o.write(b, i * n, n); i += r; }
            else { int l = 1; while (i + l < w && l < 128 && !(i + l + 1 < w && eq(b, i + l, i + l + 1, n))) l++; if (l == 1) { o.write(0); o.write(b, i * n, n); } else { o.write(257 - l); o.write(b, i * n, l * n); } i += l; } }
    }
}
