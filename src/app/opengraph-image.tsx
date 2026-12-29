import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/lib/data";

export const alt = `${profile.name}, ${profile.role}. A pixel-art desktop portfolio.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const png = await readFile(join(process.cwd(), "public/wallpaper-cd.png"), "base64");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", paddingLeft: 80, background: "#36468c" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src={`data:image/png;base64,${png}`}
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
        />
        <div style={{ width: 760, display: "flex", flexDirection: "column", border: "8px solid #1b1838", boxShadow: "14px 14px 0 #1b1838", background: "#f7f6fd" }}>
          <div style={{ height: 60, padding: "0 20px", display: "flex", alignItems: "center", background: "#5546c8", color: "#ffffff", fontSize: 28 }}>
            System 26
          </div>
          <div style={{ padding: "48px 44px 52px", display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 80, color: "#1b1838", letterSpacing: -2 }}>{profile.name}</div>
            <div style={{ marginTop: 12, fontSize: 38, color: "#4a4670" }}>{profile.role}</div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
