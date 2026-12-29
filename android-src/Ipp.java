package PKG;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Talks to a network printer over the Internet Printing Protocol. Plain Java, no Android classes. */
final class Ipp {
    final String host, path; final int port;
    Ipp(String host, int port, String path) { this.host = host; this.port = port; this.path = path.startsWith("/") ? path : "/" + path; }

    static final class Req {
        final ByteArrayOutputStream b = new ByteArrayOutputStream(); final DataOutputStream d = new DataOutputStream(b);
        Req(int op, String uri) throws IOException { d.writeByte(2); d.writeByte(0); d.writeShort(op); d.writeInt(1); d.writeByte(1); str(0x47, "attributes-charset", "utf-8"); str(0x48, "attributes-natural-language", "en"); str(0x45, "printer-uri", uri); }
        void str(int tag, String name, String v) throws IOException { raw(tag, name, v.getBytes(StandardCharsets.UTF_8)); }
        void raw(int tag, String name, byte[] v) throws IOException { byte[] n = name.getBytes(StandardCharsets.US_ASCII); d.writeByte(tag); d.writeShort(n.length); d.write(n); d.writeShort(v.length); d.write(v); }
        void num(int tag, String name, int v) throws IOException { raw(tag, name, new byte[] { (byte) (v >> 24), (byte) (v >> 16), (byte) (v >> 8), (byte) v }); }
        byte[] end() throws IOException { d.writeByte(3); return b.toByteArray(); }
    }
    static final class Res { int status; final Map<String, List<Object>> a = new LinkedHashMap<>();
        List<Object> all(String k) { List<Object> l = a.get(k); return l == null ? new ArrayList<>() : l; }
        String str(String k) { List<Object> l = all(k); return l.isEmpty() ? "" : String.valueOf(l.get(0)); } }

    String uri() { return "ipp://" + host + ":" + port + path; }

    private Res send(byte[] head, File body) throws IOException {
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(host, port), 6000); s.setSoTimeout(120000);
            OutputStream o = new BufferedOutputStream(s.getOutputStream(), 65536); long len = head.length + (body == null ? 0 : body.length());
            o.write(("POST " + path + " HTTP/1.1\r\nHost: " + host + ":" + port + "\r\nContent-Type: application/ipp\r\nContent-Length: " + len + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII)); o.write(head);
            if (body != null) try (InputStream f = new FileInputStream(body)) { byte[] b = new byte[65536]; int n; while ((n = f.read(b)) > 0) o.write(b, 0, n); }
            o.flush(); return parse(http(new BufferedInputStream(s.getInputStream(), 65536)));
        }
    }
    private static String line(InputStream i) throws IOException { StringBuilder s = new StringBuilder(); int c; while ((c = i.read()) >= 0 && c != '\n') if (c != '\r') s.append((char) c); if (c < 0 && s.length() == 0) throw new EOFException("The printer closed the connection"); return s.toString(); }
    private static byte[] http(InputStream i) throws IOException {
        while (true) {
            String st = line(i); String[] p = st.split(" "); int code = p.length > 1 ? Integer.parseInt(p[1]) : 0; int len = -1; boolean chunked = false; String h;
            while (!(h = line(i)).isEmpty()) { String l = h.toLowerCase(Locale.ROOT); if (l.startsWith("content-length:")) len = Integer.parseInt(l.substring(15).trim()); if (l.startsWith("transfer-encoding:") && l.contains("chunked")) chunked = true; }
            if (code == 100) continue;
            if (code == 401 || code == 403) throw new IOException("The printer refused the job. It may need a password or allow only certain devices"); if (code == 426) throw new IOException("This printer only accepts encrypted connections. Use the Android print screen for it"); if (code != 200) throw new IOException("The printer answered with error " + code);
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
            if (chunked) { while (true) { int z = Integer.parseInt(line(i).split(";")[0].trim(), 16); if (z == 0) break; while (z > 0 && (n = i.read(b, 0, Math.min(z, b.length))) > 0) { o.write(b, 0, n); z -= n; } line(i); } }
            else while (len != 0 && (n = i.read(b, 0, len < 0 ? b.length : Math.min(len, b.length))) > 0) { o.write(b, 0, n); if (len > 0) len -= n; }
            return o.toByteArray();
        }
    }
    static Res parse(byte[] x) throws IOException {
        DataInputStream d = new DataInputStream(new ByteArrayInputStream(x)); Res r = new Res(); d.readShort(); r.status = d.readUnsignedShort(); d.readInt(); String name = ""; int depth = 0;
        while (true) {
            int tag = d.read(); if (tag < 0 || tag == 3) break; if (tag < 16) { name = ""; continue; }
            byte[] n = new byte[d.readUnsignedShort()]; d.readFully(n); byte[] v = new byte[d.readUnsignedShort()]; d.readFully(v);
            if (tag == 0x34) { if (depth++ == 0 && n.length > 0) name = new String(n, StandardCharsets.US_ASCII); continue; } if (tag == 0x37) { depth--; continue; } if (depth > 0) continue;
            if (n.length > 0) name = new String(n, StandardCharsets.US_ASCII); Object o;
            if (tag == 0x21 || tag == 0x23) o = ((v[0] & 255) << 24) | ((v[1] & 255) << 16) | ((v[2] & 255) << 8) | (v[3] & 255); else if (tag == 0x22) o = v[0] != 0; else if (tag == 0x32) o = ((v[0] & 255) << 24 | (v[1] & 255) << 16 | (v[2] & 255) << 8 | (v[3] & 255)); else o = new String(v, StandardCharsets.UTF_8);
            r.a.computeIfAbsent(name, k -> new ArrayList<>()).add(o);
        } return r;
    }
    static String why(Res r) { String m = r.str("status-message"); switch (r.status) { case 0x0400: return "The printer did not understand the request. " + m; case 0x0401: case 0x0402: case 0x0403: return "The printer does not allow this device to print"; case 0x0406: return "Printer not found at this address"; case 0x040A: return "The printer cannot print this kind of file"; case 0x040B: return "The printer does not have one of the chosen settings"; case 0x0506: return "The printer is not accepting jobs now"; case 0x0507: return "The printer is busy. Try again soon"; default: return "The printer reported error " + Integer.toHexString(r.status) + ". " + m; } }

    Res info() throws IOException { Req q = new Req(0x000B, uri()); q.str(0x44, "requested-attributes", "all"); Res r = send(q.end(), null); if (r.status >= 0x0400) throw new IOException(why(r)); return r; }

    /** Settings the printer does not list are left out, so that it uses its own default. */
    Res print(File body, String type, String title, Res can, int copies, String sides, String media, String color, int quality) throws IOException {
        Req q = new Req(0x0002, uri()); q.str(0x42, "requesting-user-name", "Tablet"); q.str(0x42, "job-name", title.isEmpty() ? "Document" : title.length() > 80 ? title.substring(0, 80) : title); q.str(0x49, "document-format", type); q.d.writeByte(2);
        if (copies > 1) q.num(0x21, "copies", copies); if (can.all("sides-supported").contains(sides)) q.str(0x44, "sides", sides); if (can.all("media-supported").contains(media)) q.str(0x44, "media", media); if (can.all("print-color-mode-supported").contains(color)) q.str(0x44, "print-color-mode", color); if (can.all("print-quality-supported").contains(quality)) q.num(0x23, "print-quality", quality); if (can.all("print-scaling-supported").contains("fit")) q.str(0x44, "print-scaling", "fit");
        byte[] head = q.end(); Res r = send(head, body);
        for (int i = 0; i < 8 && r.status == 0x0507; i++) { try { Thread.sleep(4000); } catch (InterruptedException e) { break; } r = send(head, body); } // busy with another job
        if (r.status >= 0x0400) throw new IOException(why(r)); return r;
    }
}
