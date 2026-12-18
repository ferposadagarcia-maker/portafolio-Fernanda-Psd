import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { metadataContent } from "@/lib/content/metadata";

export const alt = metadataContent.ogImageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * ImageResponse no lee variables CSS: estos valores copian los tokens de
 * app/globals.css (darkroom, safelight, lamp-on, paper, paper-dim, film-amber).
 */
const tokens = {
  darkroom: "#0A0505",
  safelightDeep: "#6E120F",
  lampOn: "#D8392C",
  paper: "#E9DFCF",
  paperDim: "#A89A88",
  filmAmber: "#D9922E",
} as const;

/** Fuente de Google Fonts en TTF, solo con las letras que usa la imagen. */
async function loadGoogleFont(family: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`
    ).then((response) => response.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((response) => response.arrayBuffer());
  } catch {
    // Sin red en el build: se usa la fuente por defecto de ImageResponse.
    return null;
  }
}

function Perforations() {
  return (
    <div style={{ display: "flex", gap: 22, padding: "0 28px" }}>
      {Array.from({ length: 34 }, (_, index) => (
        <div
          key={index}
          style={{
            width: 12,
            height: 16,
            borderRadius: 3,
            background: tokens.filmAmber,
            opacity: 0.55,
          }}
        />
      ))}
    </div>
  );
}

export default async function OpengraphImage() {
  const { og } = metadataContent;
  const portrait = await readFile(join(process.cwd(), "public/images/portrait.jpg"));
  const portraitSrc = `data:image/jpeg;base64,${portrait.toString("base64")}`;
  const monoText = [og.frame, og.frameNumber, og.role, og.stack, og.location, " ·"].join("");
  const [displayFont, monoFont] = await Promise.all([
    loadGoogleFont("Space+Grotesk:wght@700", "FERNANDAPOSADA."),
    loadGoogleFont("Space+Mono:wght@400", monoText),
  ]);
  const fonts = [
    ...(displayFont
      ? [
          {
            name: "Space Grotesk",
            data: displayFont,
            style: "normal" as const,
            weight: 700 as const,
          },
        ]
      : []),
    ...(monoFont
      ? [{ name: "Space Mono", data: monoFont, style: "normal" as const, weight: 400 as const }]
      : []),
  ];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "22px 0",
        color: tokens.paper,
        backgroundColor: tokens.darkroom,
        backgroundImage: `radial-gradient(circle at 18% 0%, ${tokens.safelightDeep} 0%, ${tokens.darkroom} 62%)`,
        fontFamily: monoFont ? "Space Mono" : "monospace",
      }}
    >
      <Perforations />

      <div style={{ display: "flex", alignItems: "center", gap: 56, padding: "0 72px" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 6,
              color: tokens.filmAmber,
            }}
          >
            {`${og.frame} · ${og.frameNumber}`}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 18,
              fontFamily: displayFont ? "Space Grotesk" : "sans-serif",
              fontWeight: 700,
              fontSize: 104,
              lineHeight: 0.95,
              letterSpacing: -2,
            }}
          >
            <span>FERNANDA</span>
            <span style={{ color: tokens.lampOn }}>POSADA.</span>
          </div>

          <div style={{ display: "flex", marginTop: 30, fontSize: 27, whiteSpace: "nowrap" }}>
            {og.role}
          </div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 24, color: tokens.filmAmber }}>
            {og.stack}
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 20, color: tokens.paperDim }}>
            {og.location}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            padding: 10,
            border: `2px solid ${tokens.paperDim}`,
            boxShadow: `0 0 80px ${tokens.safelightDeep}`,
          }}
        >
          <img src={portraitSrc} alt="" width={276} height={380} style={{ objectFit: "cover" }} />
        </div>
      </div>

      <Perforations />
    </div>,
    {
      ...size,
      fonts: fonts.length > 0 ? fonts : undefined,
    }
  );
}
