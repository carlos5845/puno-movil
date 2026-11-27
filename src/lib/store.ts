"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "./types";

type AppState = {
  role: Role;
  selectedCitySlug: string;
  selectedRouteId: string | null;
  setRole: (role: Role) => void;
  setSelectedCitySlug: (citySlug: string) => void;
  setSelectedRouteId: (routeId: string | null) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      role: "pasajero",
      selectedCitySlug: "puno",
      selectedRouteId: null,
      setRole: (role) => set({ role }),
      setSelectedCitySlug: (selectedCitySlug) => set({ selectedCitySlug }),
      setSelectedRouteId: (selectedRouteId) => set({ selectedRouteId }),
    }),
    {
      name: "punomovil-app-state",
    },
  ),
);
