"use client";

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  INCIDENT_TYPE_LABELS,
  REPORT_CATEGORY_LABELS,
  SEVERITY_LABELS,
} from "@/lib/constants";
import type { AIClassification, IncidentType, ReportCategory } from "@/lib/types";
import type { ClassificationSource } from "./lib/rules";

type ClassificationLike = Omit<AIClassification, "category"> & {
  category: ReportCategory | IncidentType;
  source?: ClassificationSource;
};

type AIClassificationBadgeProps = {
  classification: ClassificationLike;
};

function getCategoryLabel(category: ReportCategory | IncidentType): string {
  if (category in REPORT_CATEGORY_LABELS) {
    return REPORT_CATEGORY_LABELS[category as ReportCategory];
  }
  if (category in INCIDENT_TYPE_LABELS) {
    return INCIDENT_TYPE_LABELS[category as IncidentType];
  }
  return category;
}

export function AIClassificationBadge({
  classification,
}: AIClassificationBadgeProps) {
  const pct = Math.round(classification.confidence * 100);
  const isRules = classification.source === "reglas";
  const badgeText = isRules ? `Reglas · ${pct} %` : `IA · ${pct} %`;

  return (
    <div
      title={classification.suggestedAction}
      className="space-y-1 rounded-lg border border-primary/30 bg-secondary/40 p-3 text-xs"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="gap-1">
          <Sparkles className="size-3 text-primary" aria-hidden="true" />
          {badgeText}
        </Badge>
        <Badge variant="outline">
          {getCategoryLabel(classification.category)}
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
