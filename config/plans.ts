export const PLANS = {
  FREE:     { monthlyGenerations: 10,   maxExport: 1024, styles: "standard", saveProjects: false, batch: false },
  PRO:      { monthlyGenerations: 200,  maxExport: 4096, styles: "all",      saveProjects: true,  batch: false },
  BUSINESS: { monthlyGenerations: 2000, maxExport: 4096, styles: "all",      saveProjects: true,  batch: true  },
} as const;
export type PlanKey = keyof typeof PLANS;
