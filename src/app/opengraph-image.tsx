import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt =
  "Greenville Ping Pong — adult table tennis in Greenville, South Carolina";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [gabarito, figtree] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/gabarito-800.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/figtree-600.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#1557c9",
          color: "#fff",
          fontFamily: "Figtree",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 22,
            right: 22,
            bottom: 22,
            display: "flex",
            border: "8px solid #fff",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 760,
            padding: "64px 48px 64px 72px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 23,
              fontWeight: 600,
              letterSpacing: 3,
              color: "#ffd9ad",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 16,
                height: 16,
                borderRadius: 8,
                background: "#ff9330",
                marginRight: 14,
              }}
            />
            ADULT TABLE TENNIS · GREENVILLE, SC
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Gabarito",
              fontWeight: 800,
              fontSize: 108,
              lineHeight: 0.95,
              letterSpacing: -2,
              marginTop: 24,
            }}
          >
            <span>Greenville</span>
            <span>Ping Pong</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 28,
              fontWeight: 600,
              lineHeight: 1.3,
              color: "#dbe7ff",
              marginTop: 28,
            }}
          >
            <span>Come solo or bring a friend.</span>
            <span>All skill levels welcome.</span>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderLeft: "4px solid #fff",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 26,
              top: 74,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: "rotate(-24deg)",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 148,
                height: 176,
                borderRadius: "74px 74px 58px 58px",
                background: "#e5323a",
                border: "8px solid #0a1c44",
              }}
            />
            <div
              style={{
                display: "flex",
                width: 32,
                height: 88,
                marginTop: -6,
                borderRadius: "0 0 12px 12px",
                background: "#e5323a",
                border: "8px solid #0a1c44",
                borderTop: "none",
              }}
            />
          </div>

          <div
            style={{
              position: "absolute",
              right: 64,
              bottom: 78,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: "rotate(26deg)",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 148,
                height: 176,
                borderRadius: "74px 74px 58px 58px",
                background: "#1b1f2a",
                border: "8px solid #0a1c44",
              }}
            />
            <div
              style={{
                display: "flex",
                width: 32,
                height: 88,
                marginTop: -6,
                borderRadius: "0 0 12px 12px",
                background: "#1b1f2a",
                border: "8px solid #0a1c44",
                borderTop: "none",
              }}
            />
          </div>

          <div
            style={{
              position: "absolute",
              left: 170,
              top: 132,
              display: "flex",
              width: 86,
              height: 86,
              borderRadius: 43,
              background: "#ff9330",
              boxShadow: "0 10px 24px rgba(10, 28, 68, 0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 24,
                height: 24,
                borderRadius: 12,
                background: "#ffd9ad",
                marginLeft: 18,
                marginTop: 16,
                opacity: 0.85,
              }}
            />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Gabarito",
          data: gabarito,
          style: "normal",
          weight: 800,
        },
        {
          name: "Figtree",
          data: figtree,
          style: "normal",
          weight: 600,
        },
      ],
    },
  );
}
