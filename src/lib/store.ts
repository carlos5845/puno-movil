"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "./types";

type AppState = {
  role: Role;
  selectedCitySlug: string;
  selectedRouteId: string | null;
  driverVehicleId: string | null;
  setRole: (role: Role) => void;
  setSelectedCitySlug: (citySlug: string) => void;
  setSelectedRouteId: (routeId: string | null) => void;
  setDriverVehicleId: (vehicleId: string | null) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      role: "pasajero",
      selectedCitySlug: "puno",
      selectedRouteId: null,
      driverVehicleId: null,
      setRole: (role) => set({ role }),
      setSelectedCitySlug: (selectedCitySlug) => set({ selectedCitySlug }),
      setSelectedRouteId: (selectedRouteId) => set({ selectedRouteId }),
      setDriverVehicleId: (driverVehicleId) => set({ driverVehicleId }),
    }),
    {
      name: "punomovil-app-state",
    },
  ),
);
