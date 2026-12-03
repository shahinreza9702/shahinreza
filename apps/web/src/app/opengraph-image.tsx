
/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export const alt = "Shahin Reza - Web Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const profileImageUrl =
    "https://shahinreza.vercel.app/assets/images/shahin-reza-hero.png";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "linear-gradient(135deg, #080d1c 0%, #171338 55%, #29134b 100%)",
          color: "#ffffff",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "650px",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: 25,
              color: "#a78bfa",
              fontWeight: 700,
              letterSpacing: "3px",
            }}
          >
            PORTFOLIO
          </div>

          <div
            style={{
              fontSize: 68,
              fontWeight: 800,
              lineHeight: 1.1,
            }}
          >
            Shahin Reza
          </div>

          <div
            style={{
              fontSize: 34,
              color: "#c4b5fd",
              fontWeight: 600,
            }}
          >
            Web Developer
          </div>

          <div
            style={{
              fontSize: 23,
              color: "#cbd5e1",
              lineHeight: 1.5,
            }}
          >
            Building modern and user-friendly web experiences.
          </div>

          <div
            style={{
              marginTop: "12px",
              fontSize: 21,
              color: "#a78bfa",
            }}
          >
            shahinreza.vercel.app
          </div>
        </div>

        <div
          style={{
            width: "370px",
            height: "430px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "32px",
            padding: "8px",
            background:
              "linear-gradient(135deg, #a78bfa, #6d28d9)",
          }}
        >
          <img
            src={profileImageUrl}
            alt="Shahin Reza"
            width="354"
            height="414"
            style={{
              width: "354px",
              height: "414px",
              objectFit: "cover",
              objectPosition: "center",
              borderRadius: "26px",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
