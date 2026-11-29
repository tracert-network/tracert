import { ImageResponse } from "next/og";

// Default share card for every page (1200×630). Generated at build time.
export const alt = "Tracert: field guides for AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0d1413",
          color: "#e9e6e2",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 44, fontWeight: 600 }}>
          tracert
          <div style={{ width: 18, height: 18, borderRadius: 9, background: "#2dd4bf", marginLeft: 8, marginTop: 14 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.1, maxWidth: 980 }}>
            Your agent shouldn’t research the same websites twice.
          </div>
          <div style={{ fontSize: 30, color: "#2dd4bf", marginTop: 28 }}>
            Dated field guides for AI agents · open, free to read
          </div>
        </div>
      </div>
    ),
    size,
  );
}
