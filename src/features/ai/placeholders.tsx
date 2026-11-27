"use client";

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { REPORT_CATEGORY_LABELS, SEVERITY_LABELS } from "@/lib/constants";
import type { AIClassification } from "@/lib/types";

type VoiceInputButtonProps = {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  className?: string;
};

/** Placeholder temporal: se oculta hasta que el Agente M6 implemente Web Speech API. */
export function VoiceInputButton(_props: VoiceInputButtonProps) {
  void _props;
  return null;
}

type AIClassificationBadgeProps = {
  classification: AIClassification;
};

export function AIClassificationBadge({
  classification,
}: AIClassificationBadgeProps) {
  const pct = Math.round(classification.confidence * 100);
  return (
    <div className="space-y-1 rounded-lg border border-primary/30 bg-secondary/40 p-3 text-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="gap-1">
          <Sparkles className="size-3 text-primary" aria-hidden="true" />
          IA / Reglas · {pct} %
        </Badge>
        <Badge variant="outline">
          {REPORT_CATEGORY_LABELS[classification.category]}
        </Badge>
        <Badge variant="outline">
          Gravedad: {SEVERITY_LABELS[classification.severity]}
        </Badge>
      </div>
      <p className="text-muted-foreground">
        <strong className="text-foreground">Acción sugerida:</strong>{" "}
        {classification.suggestedAction}
      </p>
    </div>
  );
}
