export type SafeTripPayload = {
  /** Código de la unidad (ej. PUN-L12-034) */
  v: string;
  /** Fecha/hora ISO de inicio del viaje compartido */
  t: string;
};

function toBase64Url(input: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(input, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(token: string): string {
  const padded = token
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(token.length / 4) * 4, "=");

  if (typeof Buffer !== "undefined") {
    return Buffer.from(padded, "base64").toString("utf8");
  }
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSafeTripToken(
  vehicleCode: string,
  startedAt: string = new Date().toISOString(),
): string {
  const payload: SafeTripPayload = {
    v: vehicleCode.trim().toUpperCase(),
    t: startedAt,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeSafeTripToken(token: string): SafeTripPayload | null {
  try {
    const raw = fromBase64Url(token);
    const parsed = JSON.parse(raw) as Partial<SafeTripPayload>;
    if (typeof parsed.v !== "string" || typeof parsed.t !== "string") {
      return null;
    }
    const code = parsed.v.trim().toUpperCase();
    if (!code) return null;
    return { v: code, t: parsed.t };
  } catch {
    return null;
  }
}

/**
 * Extrae el código de unidad desde un QR escaneado (URL con ?unidad=CODIGO o texto plano).
 */
export function extractVehicleCodeFromQr(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(
      trimmed.startsWith("http") ? trimmed : `https://punomovil.local${trimmed.startsWith("/") ? "" : "/"}${trimmed}`,
    );
    const param = url.searchParams.get("unidad");
    if (param) {
      return param.trim().toUpperCase();
    }
  } catch {
    // No es URL, usar texto plano
  }

  return trimmed.toUpperCase();
}
