"use client";

import { useEffect, useState } from "react";
import { Radio, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AIClassificationBadge,
  classifyText,
  VoiceInputButton,
  type AnyClassificationResult,
} from "@/features/ai";
import { INCIDENT_TYPE_LABELS } from "@/lib/constants";
import type { Incident } from "@/lib/types";
import { LiveIndicator } from "./LiveIndicator";
import { publishIncidentEvent } from "./publish";
import { useLiveIncidents } from "./useLiveIncidents";

type DevRealtimeViewProps = {
  initialIncidents: Incident[];
};

const SAMPLE_ALERTS = [
  {
    type: "bloqueo" as const,
    severity: "critica" as const,
    description:
      "Bloqueo simulado en la salida a Juliaca (km 4) por manifestación.",
    lat: -15.8121,
    lng: -70.0298,
    routeId: "route-int-pj",
  },
  {
    type: "clima" as const,
    severity: "alta" as const,
    description: "Granizada repentina en la Av. Costanera de Puno.",
    lat: -15.8458,
    lng: -70.0155,
    routeId: "route-pun-l18",
  },
  {
    type: "congestion" as const,
    severity: "media" as const,
    description: "Congestión fuerte en Plaza de Armas de Juliaca.",
    lat: -15.4997,
    lng: -70.1333,
    routeId: "route-jul-l07",
  },
];

export function DevRealtimeView({ initialIncidents }: DevRealtimeViewProps) {
  const { incidents, latest, connected, mode } =
    useLiveIncidents(initialIncidents);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [aiInput, setAiInput] = useState(
    "el cobrador no quiso aceptar pasaje escolar y le gritó a mi hijo",
  );
  const [aiResult, setAiResult] = useState<AnyClassificationResult | null>(
    null,
  );
  const [testingAi, setTestingAi] = useState(false);

  useEffect(() => {
    if (!latest) return;
    toast.warning(
      `Alerta recibida en vivo: ${INCIDENT_TYPE_LABELS[latest.type]}`,
    );
  }, [latest]);

  async function handleSimulateIncident() {
    const template = SAMPLE_ALERTS[sampleIdx % SAMPLE_ALERTS.length];
    if (!template) return;
    setSampleIdx((i) => i + 1);

    const simulated: Incident = {
      id: `sim-${Date.now().toString(36)}`,
      routeId: template.routeId,
      type: template.type,
      description: template.description,
      lat: template.lat,
      lng: template.lng,
      severity: template.severity,
      status: "reportado",
      source: "conductor",
      createdAt: new Date().toISOString(),
    };

    await publishIncidentEvent(simulated);
    toast.success(
      "Incidente simulado emitido. Revisa otra pestaña abierta en /dev/tiempo-real o /pasajero.",
    );
  }

  async function handleTestAi() {
    setTestingAi(true);
    const res = await classifyText(aiInput, "reporte");
    setAiResult(res);
    setTestingAi(false);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Prueba M6 · IA y Tiempo Real
          </h1>
          <p className="text-sm text-muted-foreground">
            Abre esta página en dos pestañas para probar la llegada en menos de
            1 segundo.
          </p>
        </div>
        <LiveIndicator connected={connected} mode={mode} />
      </div>

      {/* Probador de IA + Voz */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            Probar clasificación IA / Reglas y voz
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label="Texto de prueba para clasificación IA"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              className="h-11 flex-1"
            />
            <Button
              type="button"
              disabled={testingAi}
              onClick={() => void handleTestAi()}
              className="h-11 gap-1.5"
            >
              <Sparkles className="size-4" aria-hidden="true" />
              {testingAi ? "Clasificando..." : "Clasificar"}
            </Button>
          </div>

          <VoiceInputButton onTranscript={(text) => setAiInput(text)} />

          {aiResult ? <AIClassificationBadge classification={aiResult} /> : null}
        </CardContent>
      </Card>

      {/* Simulador de tiempo real */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Radio className="size-4 text-emerald-600" aria-hidden="true" />
            Canal en vivo ({incidents.length} incidentes)
          </CardTitle>
          <Button
            type="button"
            onClick={() => void handleSimulateIncident()}
            className="gap-1.5"
          >
            <Zap className="size-4" aria-hidden="true" />
            Simular incidente
          </Button>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="space-y-1 rounded-xl border border-border p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-foreground">
                  {INCIDENT_TYPE_LABELS[inc.type]} ·{" "}
                  <span className="font-mono text-muted-foreground">
                    {inc.id}
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.status} />
                </div>
              </div>
              <p className="text-muted-foreground">{inc.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
