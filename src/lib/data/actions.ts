"use server";

import { revalidatePath } from "next/cache";
import { isUsingSupabase, resetMemoryStore } from "./runtime";
import {
  createIncident as createIncidentRecord,
  createLostItem as createLostItemRecord,
  createPassengerReport as createPassengerReportRecord,
  createRating as createRatingRecord,
  updateIncidentStatus as updateIncidentStatusRecord,
  updateLostItemStatus as updateLostItemStatusRecord,
  updateReportAI as updateReportAIRecord,
  updateReportStatus as updateReportStatusRecord,
} from "./index";
import type {
  AIClassification,
  Incident,
  IncidentInput,
  IncidentStatus,
  LostItem,
  LostItemInput,
  LostItemStatus,
  PassengerReport,
  PassengerReportInput,
  Rating,
  RatingInput,
  ReportStatus,
} from "@/lib/types";

export async function createRating(input: RatingInput): Promise<Rating> {
  const created = await createRatingRecord(input);
  revalidatePath("/pasajero");
  revalidatePath("/admin");
  return created;
}

export async function createPassengerReport(
  input: PassengerReportInput,
  ai?: AIClassification,
): Promise<PassengerReport> {
  const created = await createPassengerReportRecord(input, ai);
  revalidatePath("/pasajero");
  revalidatePath("/admin");
  return created;
}

export async function updateReportStatus(
  id: string,
  status: ReportStatus,
): Promise<PassengerReport | null> {
  const updated = await updateReportStatusRecord(id, status);
  revalidatePath("/admin");
  return updated;
}

export async function updateReportAI(
  id: string,
  ai: AIClassification,
): Promise<PassengerReport | null> {
  const updated = await updateReportAIRecord(id, ai);
  revalidatePath("/admin");
  return updated;
}

export async function createLostItem(input: LostItemInput): Promise<LostItem> {
  const created = await createLostItemRecord(input);
  revalidatePath("/pasajero");
  revalidatePath("/conductor");
  revalidatePath("/admin");
  return created;
}

export async function updateLostItemStatus(
  id: string,
  status: LostItemStatus,
): Promise<LostItem | null> {
  const updated = await updateLostItemStatusRecord(id, status);
  revalidatePath("/conductor");
  revalidatePath("/admin");
  return updated;
}

export async function createIncident(input: IncidentInput): Promise<Incident> {
  const created = await createIncidentRecord(input);
  revalidatePath("/");
  revalidatePath("/pasajero");
  revalidatePath("/conductor");
  revalidatePath("/admin");
  revalidatePath("/alertas");
  return created;
}

export async function updateIncidentStatus(
  id: string,
  status: IncidentStatus,
): Promise<Incident | null> {
  const updated = await updateIncidentStatusRecord(id, status);
  revalidatePath("/conductor");
  revalidatePath("/admin");
  revalidatePath("/alertas");
  return updated;
}

export async function resetDemoData(): Promise<{ reset: boolean }> {
  if (isUsingSupabase()) {
    return { reset: false };
  }
  resetMemoryStore();
  revalidatePath("/");
  revalidatePath("/pasajero");
  revalidatePath("/conductor");
  revalidatePath("/admin");
  revalidatePath("/alertas");
  return { reset: true };
}
