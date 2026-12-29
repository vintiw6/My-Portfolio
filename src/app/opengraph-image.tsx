import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/lib/data";

export const alt = `${profile.name}, ${profile.role}. A dark study lit by a single lamp.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const room = await readFile(join(process.cwd(), "public/room/share.jpg"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "26px 40px", color: "#f0e9d9" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" src={`data:image/jpeg;base64,${room}`} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ fontSize: 42 }}>{profile.name}</div>
        <div style={{ fontSize: 22, color: "#c4bdad" }}>{profile.role}</div>
      </div>
    ),
    size,
  );
}
