import { ImageResponse } from "next/og";
import { getCityBySlug, getRouteBySlug } from "@/lib/data";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

type OgProps = {
  params: Promise<{ ciudad: string; linea: string }>;
};

export default async function RouteOpenGraphImage({ params }: OgProps) {
  const { ciudad, linea } = await params;
  const [city, route] = await Promise.all([
    getCityBySlug(ciudad),
    getRouteBySlug(ciudad, linea),
  ]);

  const title = route ? route.name : `Ruta ${linea} en ${ciudad}`;
  const firstStop = route?.stops[0]?.name ?? city?.name ?? "Puno";
  const lastStop =
    route?.stops[route.stops.length - 1]?.name ?? "Región Puno";
  const fare = route ? `S/ ${route.fare.toFixed(2)}` : "Tarifa referencial";
  const code = route?.code ?? linea.toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          background: "linear-gradient(135deg, #0E7490 0%, #083344 100%)",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            <span
              style={{
                background: "#F59E0B",
                color: "#451A03",
                padding: "6px 18px",
                borderRadius: "999px",
                fontSize: "24px",
              }}
            >
              {code}
            </span>
            <span>PunoMóvil · Región Puno</span>
          </div>

          <div
            style={{
              background: "rgba(255,255,255,0.14)",
              padding: "10px 22px",
              borderRadius: "14px",
              fontSize: "30px",
              fontWeight: 800,
              color: "#FDE68A",
            }}
          >
            {fare}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "52px",
              fontWeight: 800,
              lineHeight: 1.15,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#CFFAFE",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <span>{firstStop}</span>
            <span>→</span>
            <span>{lastStop}</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#A5F3FC",
          }}
        >
          <span>Paraderos, horario y combis en vivo</span>
          <span>punomovil.vercel.app</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
