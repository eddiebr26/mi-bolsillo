"use client";

import { useContext } from "react";

import { PlanContext } from "@/providers/PlanProvider";

export function usePlan() {
  const context = useContext(PlanContext);

  if (!context) {
    throw new Error(
      "usePlan debe utilizarse dentro de PlanProvider."
    );
  }

  return context;
}