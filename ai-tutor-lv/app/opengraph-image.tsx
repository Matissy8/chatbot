import { ImageResponse } from "next/og";

export const alt = "Maestro — mūzikas mācību platforma";
export const size = { width: 1200, height: 630 };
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
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -4 }}>Maestro</div>
        <div style={{ marginTop: 16, fontSize: 40, color: "#e0e7ff" }}>Solfedzo - Harmonija - AI skolotajs</div>
      </div>
    ),
    size,
  );
}
