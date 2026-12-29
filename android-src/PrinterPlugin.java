package PKG;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayDeque;
import java.util.List;

/** Printing: the Android print screen, or straight to a printer on the same Wi-Fi. */
@CapacitorPlugin(name = "Printer")
public class PrinterPlugin extends Plugin {
    private static File file(PluginCall c) throws IOException { String u = c.getString("uri", ""); File f = new File(Uri.parse(u).getPath()); if (!f.canRead()) throw new IOException("The prepared pages could not be read"); return f; }

    @PluginMethod
    public void system(final PluginCall call) {
        final File f; try { f = file(call); } catch (Exception e) { call.reject(e.getMessage()); return; }
        final String name = call.getString("name", "Document"); final int pages = call.getInt("pages", 1); String color = call.getString("color", "color"), sides = call.getString("sides", "one-sided"); int w = call.getInt("w", 8268), h = call.getInt("h", 11693); final boolean land = w > h;
        PrintAttributes.MediaSize m = new PrintAttributes.MediaSize("page", call.getString("paper", "Page"), Math.min(w, h), Math.max(w, h)); for (PrintAttributes.MediaSize s : new PrintAttributes.MediaSize[] { PrintAttributes.MediaSize.ISO_A4, PrintAttributes.MediaSize.ISO_A3, PrintAttributes.MediaSize.ISO_A5, PrintAttributes.MediaSize.NA_LETTER, PrintAttributes.MediaSize.NA_LEGAL }) if (Math.abs(s.getWidthMils() - Math.min(w, h)) < 60 && Math.abs(s.getHeightMils() - Math.max(w, h)) < 60) m = s;
        final PrintAttributes at = new PrintAttributes.Builder().setMediaSize(land ? m.asLandscape() : m.asPortrait()).setColorMode("monochrome".equals(color) ? PrintAttributes.COLOR_MODE_MONOCHROME : PrintAttributes.COLOR_MODE_COLOR).setDuplexMode(sides.endsWith("long-edge") ? PrintAttributes.DUPLEX_MODE_LONG_EDGE : sides.endsWith("short-edge") ? PrintAttributes.DUPLEX_MODE_SHORT_EDGE : PrintAttributes.DUPLEX_MODE_NONE).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build();
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                pm.print(name, new PrintDocumentAdapter() {
                    @Override public void onLayout(PrintAttributes a, PrintAttributes b, CancellationSignal s, LayoutResultCallback cb, Bundle x) { if (s.isCanceled()) { cb.onLayoutCancelled(); return; } cb.onLayoutFinished(new PrintDocumentInfo.Builder(name + ".pdf").setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(pages).build(), !b.equals(a)); }
                    @Override public void onWrite(PageRange[] r, ParcelFileDescriptor out, CancellationSignal s, WriteResultCallback cb) { new Thread(() -> { try (FileInputStream i = new FileInputStream(f); FileOutputStream o = new FileOutputStream(out.getFileDescriptor())) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) { if (s.isCanceled()) { cb.onWriteCancelled(); return; } o.write(b, 0, n); } cb.onWriteFinished(new PageRange[] { PageRange.ALL_PAGES }); } catch (Exception e) { cb.onWriteFailed(e.getMessage()); } }).start(); }
                }, at); call.resolve();
            } catch (Exception e) { call.reject("The Android print screen could not open: " + e.getMessage()); }
        });
    }

    @PluginMethod
    public void find(final PluginCall call) {
        final NsdManager nsd = (NsdManager) getContext().getSystemService(Context.NSD_SERVICE); final JSArray out = new JSArray(); final ArrayDeque<NsdServiceInfo> q = new ArrayDeque<>(); final Handler ui = new Handler(Looper.getMainLooper()); final boolean[] st = { false, false };
        final WifiManager.MulticastLock lock = ((WifiManager) getContext().getApplicationContext().getSystemService(Context.WIFI_SERVICE)).createMulticastLock("printers"); lock.acquire();
        final Runnable[] next = new Runnable[1];
        next[0] = () -> { if (st[0] || st[1] || q.isEmpty()) return; st[0] = true; nsd.resolveService(q.poll(), new NsdManager.ResolveListener() {
            @Override public void onResolveFailed(NsdServiceInfo i, int e) { ui.post(() -> { st[0] = false; next[0].run(); }); }
            @Override public void onServiceResolved(NsdServiceInfo i) { final String ip = v4(i); ui.post(() -> { if (!st[1] && ip != null) { byte[] rp = i.getAttributes().get("rp"); JSObject o = new JSObject(); o.put("name", i.getServiceName()); o.put("host", ip); o.put("port", i.getPort()); o.put("path", "/" + (rp == null ? "ipp/print" : new String(rp))); out.put(o); } st[0] = false; next[0].run(); }); }
        }); };
        final NsdManager.DiscoveryListener dl = new NsdManager.DiscoveryListener() {
            @Override public void onStartDiscoveryFailed(String t, int e) { } @Override public void onStopDiscoveryFailed(String t, int e) { } @Override public void onDiscoveryStarted(String t) { } @Override public void onDiscoveryStopped(String t) { } @Override public void onServiceLost(NsdServiceInfo i) { }
            @Override public void onServiceFound(NsdServiceInfo i) { ui.post(() -> { q.add(i); next[0].run(); }); }
        };
        try { nsd.discoverServices("_ipp._tcp", NsdManager.PROTOCOL_DNS_SD, dl); } catch (Exception e) { lock.release(); call.reject("Could not search the Wi-Fi network: " + e.getMessage()); return; }
        ui.postDelayed(() -> { st[1] = true; try { nsd.stopServiceDiscovery(dl); } catch (Exception ignored) { } if (lock.isHeld()) lock.release(); JSObject r = new JSObject(); r.put("printers", out); call.resolve(r); }, 6000);
    }

    private static String v4(NsdServiceInfo i) { List<java.net.InetAddress> l = new java.util.ArrayList<>(); if (android.os.Build.VERSION.SDK_INT >= 34) l.addAll(i.getHostAddresses()); else if (i.getHost() != null) l.add(i.getHost()); for (java.net.InetAddress a : l) if (a instanceof java.net.Inet4Address) return a.getHostAddress(); return null; }

    private static Ipp ipp(PluginCall c) { return new Ipp(c.getString("host", ""), c.getInt("port", 631), c.getString("path", "/ipp/print")); }
    private static JSArray list(List<Object> l) { JSArray a = new JSArray(); for (Object o : l) a.put(o); return a; }

    @PluginMethod
    public void info(final PluginCall call) { new Thread(() -> { try { Ipp.Res r = ipp(call).info(); JSObject o = new JSObject(); String n = r.str("printer-make-and-model"); o.put("name", n.isEmpty() ? r.str("printer-name") : n); o.put("state", r.str("printer-state")); o.put("reasons", list(r.all("printer-state-reasons"))); o.put("media", list(r.all("media-supported"))); o.put("ready", list(r.all("media-ready"))); o.put("mediaDefault", r.str("media-default")); o.put("sides", list(r.all("sides-supported"))); o.put("colors", list(r.all("print-color-mode-supported"))); o.put("quality", list(r.all("print-quality-supported"))); o.put("formats", list(r.all("document-format-supported"))); call.resolve(o); } catch (Exception e) { call.reject(msg(e)); } }).start(); }

    private static String msg(Exception e) { if (e instanceof java.net.SocketTimeoutException || e instanceof java.net.ConnectException || e instanceof java.net.NoRouteToHostException || e instanceof java.net.UnknownHostException) return "No printer answered at this address. Check that it is on and on the same Wi-Fi"; return e.getMessage() == null ? e.toString() : e.getMessage(); }

    @PluginMethod
    public void print(final PluginCall call) {
        new Thread(() -> {
            File tmp = null;
            try {
                File pdf = file(call); Ipp p = ipp(call); Ipp.Res can = p.info(); List<Object> fm = can.all("document-format-supported"); int copies = call.getInt("copies", 1), quality = call.getInt("quality", 4); String sides = call.getString("sides", "one-sided"), media = call.getString("media", "iso_a4_210x297mm"), color = call.getString("color", "color"), name = call.getString("name", "Document"); File body = pdf; String type = "application/pdf";
                if (!fm.contains(type)) {
                    boolean pwg = fm.contains("image/pwg-raster"); if (!pwg && !fm.contains("image/urf")) throw new IOException("This printer cannot be used directly. Choose the Android print screen instead"); type = pwg ? "image/pwg-raster" : "image/urf"; tmp = File.createTempFile("print", ".ras", getContext().getCacheDir()); body = tmp;
                    List<Object> res = pwg ? can.all("pwg-raster-document-resolution-supported") : java.util.Collections.emptyList(); int dpi = res.isEmpty() || res.contains(300) ? 300 : (Integer) res.get(0); if (!pwg) for (Object u : can.all("urf-supported")) if (String.valueOf(u).startsWith("RS") && !String.valueOf(u).contains("300")) dpi = Integer.parseInt(String.valueOf(u).substring(2).split("-")[0]);
                    List<Object> ty = can.all("pwg-raster-document-type-supported"); boolean gray = "monochrome".equals(color) && (!pwg || ty.contains("sgray_8")) || (pwg && !ty.isEmpty() && !ty.contains("srgb_8")); int two = sides.endsWith("long-edge") ? 1 : sides.endsWith("short-edge") ? 2 : 0; if (!can.all("sides-supported").contains(sides)) two = 0; String back = pwg ? can.str("pwg-raster-document-sheet-back") : "";
                    try (ParcelFileDescriptor fd = ParcelFileDescriptor.open(pdf, ParcelFileDescriptor.MODE_READ_ONLY); PdfRenderer r = new PdfRenderer(fd); OutputStream o = new BufferedOutputStream(new FileOutputStream(tmp), 1 << 18)) {
                        int n = r.getPageCount(); Raster ra = new Raster(o, !pwg, n); int[] px = null;
                        for (int i = 0; i < n; i++) try (PdfRenderer.Page g = r.openPage(i)) {
                            boolean land = g.getWidth() > g.getHeight(); int pw = Math.min(g.getWidth(), g.getHeight()), ph = Math.max(g.getWidth(), g.getHeight()), w = Math.round(pw * dpi / 72f), h = Math.round(ph * dpi / 72f); Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); new Canvas(b).drawColor(Color.WHITE); Matrix m = new Matrix(); m.postScale(dpi / 72f, dpi / 72f); if (land) { m.postRotate(90); m.postTranslate(w, 0); } g.render(b, null, m, PdfRenderer.Page.RENDER_MODE_FOR_PRINT);
                            if (px == null || px.length != w * h) px = new int[w * h]; b.getPixels(px, 0, w, 0, 0, w, h); b.recycle(); int turn = 0; if (two > 0 && i % 2 == 1) turn = "rotated".equals(back) ? (two == 1 ? 1 : 0) : "flipped".equals(back) ? (two == 1 ? 2 : 3) : "manual-tumble".equals(back) ? (two == 2 ? 1 : 0) : 0; ra.page(px, w, h, dpi, gray, two, quality, n, media, turn);
                        }
                    }
                }
                Ipp.Res r = p.print(body, type, name, can, copies, sides, media, color, quality); JSObject o = new JSObject(); o.put("job", r.str("job-id")); o.put("type", type); o.put("copies", can.all("copies-supported").isEmpty() ? 1 : copies); call.resolve(o);
            } catch (OutOfMemoryError e) { call.reject("The tablet ran out of memory. Print fewer pages at a time"); } catch (Exception e) { call.reject(msg(e)); } finally { if (tmp != null) tmp.delete(); }
        }).start();
    }
}
