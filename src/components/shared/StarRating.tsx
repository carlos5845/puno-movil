"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type StarRatingProps = {
  value: number;
  onChange?: (value: 1 | 2 | 3 | 4 | 5) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASSES: Record<NonNullable<StarRatingProps["size"]>, string> = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

export function StarRating({
  value,
  onChange,
  readOnly = false,
  size = "md",
  className,
}: StarRatingProps) {
  const stars: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

  return (
    <div
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`Calificación: ${value.toFixed(1)} de 5 estrellas`}
      className={cn("inline-flex items-center gap-1", className)}
    >
      {stars.map((star) => {
        const filled = star <= Math.round(value);
        if (readOnly) {
          return (
            <Star
              key={star}
              className={cn(
                SIZE_CLASSES[size],
                filled
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground/30",
              )}
              aria-hidden="true"
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
            onClick={() => onChange?.(star)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Star
              className={cn(
                SIZE_CLASSES[size],
                filled
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground/40",
              )}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
