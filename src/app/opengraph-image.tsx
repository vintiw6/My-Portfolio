import { ImageResponse } from "next/og";
import { profile } from "@/lib/data";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "90px 80px", color: "#12294f", background: "linear-gradient(#5fadee, #fdeed6 72%)" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <path d="M0 440 C240 350 460 370 700 440 S1040 420 1200 395 V630 H0Z" fill="#8cc84a" />
          <path d="M0 540 C300 490 560 560 820 535 S1100 505 1200 520 V630 H0Z" fill="#4f9c46" />
        </svg>
        <div style={{ fontSize: 104, letterSpacing: -3 }}>{profile.name}</div>
        <div style={{ marginTop: 12, fontSize: 42 }}>{profile.role}</div>
      </div>
    ),
    size,
  );
}
