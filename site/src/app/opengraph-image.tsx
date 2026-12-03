import { ImageResponse } from "next/og";

// Default share card for every page (1200×630), drawn as the route sign. Generated at build time.
export const alt = "Tracert: field guides for AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 28, background: "#00703c" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "44px 56px",
            border: "6px solid #ffffff",
            borderRadius: 18,
            color: "#ffffff",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 46, fontWeight: 800 }}>
            <svg width="62" height="62" viewBox="0 0 30 30" style={{ marginRight: 18 }}>
              <rect width="30" height="30" rx="6" fill="#005a30" />
              <rect x="2.5" y="2.5" width="25" height="25" rx="4" fill="none" stroke="#fff" strokeWidth="1.5" />
              <path d="M9.5 20.5 20.5 9.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="9.5" cy="20.5" r="3" fill="#fff" />
              <circle cx="20.5" cy="9.5" r="3.2" fill="#ffd400" />
            </svg>
            tracert
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.08, maxWidth: 1000 }}>
              Your agent shouldn’t research the same websites twice.
            </div>
            <div style={{ fontSize: 32, marginTop: 26 }}>Dated field guides for AI agents. Open and free to read.</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
