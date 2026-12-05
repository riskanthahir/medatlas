"use client";

const ID_KEY = "medatlas_learner_id";
const PLAN_KEY = "medatlas_plan";

export function getLearnerId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(ID_KEY);
  if (!id) {
    id = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `learner-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(ID_KEY, id);
  }
  return id;
}

export function getLocalPlan(): string {
  if (typeof window === "undefined") return "free";
  return window.localStorage.getItem(PLAN_KEY) ?? "free";
}

export function setLocalPlan(plan: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PLAN_KEY, plan);
  window.dispatchEvent(new CustomEvent("medatlas:plan-change", { detail: plan }));
}

export function getInitials(name: string) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}
