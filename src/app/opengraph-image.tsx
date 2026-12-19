import { ImageResponse } from "next/og";

export const alt = "Ketan Jakhar — Fullstack AI Engineer · Backend, Product & Design";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #0b1120 0%, #111827 52%, #1e1b4b 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Row Badges */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(244, 114, 182, 0.16)",
              border: "1.5px solid rgba(244, 114, 182, 0.55)",
              color: "#f9a8d4",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            REMOTE AT SEPHORA
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.16)",
              border: "1.5px solid rgba(16, 185, 129, 0.55)",
              color: "#6ee7b7",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            OPEN TO CONSULTING &amp; FREELANCE
          </div>
        </div>

        {/* Main Identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "84px",
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-0.02em",
              color: "#fde68a",
            }}
          >
            Ketan Jakhar
          </div>
          <div
            style={{
              fontSize: "38px",
              fontWeight: 600,
              color: "#e2e8f0",
              lineHeight: 1.25,
            }}
          >
            Fullstack AI Engineer · Backend, Product &amp; Design
          </div>
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "10px",
              fontSize: "21px",
              color: "#bae6fd",
            }}
          >
            <span>Backend &amp; APIs</span>
            <span>·</span>
            <span>AI &amp; Automation</span>
            <span>·</span>
            <span>Frontend &amp; UI</span>
            <span>·</span>
            <span>MVPs &amp; Advisory</span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148, 163, 184, 0.25)",
            paddingTop: "24px",
            fontSize: "24px",
            color: "#94a3b8",
          }}
        >
          <span>Chittorgarh, India · Interactive Walkable Portfolio</span>
          <span style={{ color: "#38bdf8", fontWeight: 700 }}>
            ketanjakhar.com
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
