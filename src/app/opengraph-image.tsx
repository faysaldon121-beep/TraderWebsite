import { ImageResponse } from "next/og";

export const alt = "EasyQR — free QR code generator with live preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%", width: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
          background: "linear-gradient(135deg,#f5f3ff 0%,#ffffff 55%,#ede9fe 100%)", padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#7c3aed", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800 }}>S</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#18181b" }}>EasyQR</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 68, fontWeight: 800, color: "#18181b", lineHeight: 1.05, maxWidth: 900 }}>
          QR codes that look the way you designed them.
        </div>
        <div style={{ marginTop: 28, fontSize: 30, color: "#52525b", maxWidth: 820 }}>
          Free custom QR codes · live preview · PNG, SVG & PDF · no signup
        </div>
        <div style={{ marginTop: 40, display: "flex", gap: 12 }}>
          {["Wi-Fi", "vCard", "WhatsApp", "Events", "Dynamic + analytics"].map((t) => (
            <div key={t} style={{ background: "#fff", border: "1px solid #e4e4e7", borderRadius: 999, padding: "10px 22px", fontSize: 24, color: "#3f3f46" }}>{t}</div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
