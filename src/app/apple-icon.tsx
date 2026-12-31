import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#14100E",
          borderRadius: "36px",
        }}
      >
        <div
          style={{
            width: "148px",
            height: "148px",
            borderRadius: "28px",
            background: "#1D1714",
            border: "3px solid #352A24",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "68px",
              height: "10px",
              borderRadius: "999px",
              background: "#F2B03F",
            }}
          />
          <div
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "999px",
              background: "#C84B24",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "999px",
                background: "#FBF7F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "999px",
                  background: "#D48817",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
