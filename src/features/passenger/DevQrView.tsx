"use client";

import Link from "next/link";
import { Printer, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { Route, Vehicle } from "@/lib/types";

type QrUnitCard = {
  vehicle: Vehicle;
  route: Route | null;
  driverName: string;
};

type DevQrViewProps = {
  units: QrUnitCard[];
};

export function DevQrView({ units }: DevQrViewProps) {
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "https://punomovil.vercel.app");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Códigos QR imprimibles para la demo
          </h1>
          <p className="text-sm text-muted-foreground">
            Escanea cualquiera de estas 4 unidades desde un celular o haz clic
            para abrir la ficha directa en <code>/pasajero?unidad=...</code>.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 gap-2"
        >
          <Printer className="size-4" aria-hidden="true" />
          Imprimir hoja de QR
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {units.map(({ vehicle, route, driverName }) => {
          const url = `${baseUrl}/pasajero?unidad=${encodeURIComponent(vehicle.code)}`;
          return (
            <Card key={vehicle.id} className="break-inside-avoid">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <QrCode className="size-5 text-primary" aria-hidden="true" />
                    {vehicle.code}
                  </CardTitle>
                  {route ? (
                    <Badge variant="secondary">
                      {TRANSPORT_TYPE_LABELS[route.type]}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  Placa: <strong>{vehicle.plate}</strong> · {driverName}
                </p>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-3 pt-2">
                <div className="rounded-xl border border-border bg-white p-4">
                  <QRCodeSVG
                    value={url}
                    size={196}
                    level="M"
                    fgColor="#083344"
                    bgColor="#FFFFFF"
                  />
                </div>
                <p className="text-center text-xs font-semibold text-foreground">
                  {route?.name ?? "Ruta regional PunoMóvil"}
                </p>
                <Link
                  href={`/pasajero?unidad=${encodeURIComponent(vehicle.code)}`}
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline print:hidden"
                >
                  Abrir ficha directa en /pasajero?unidad={vehicle.code}
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
