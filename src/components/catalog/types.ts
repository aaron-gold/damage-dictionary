export type Severity = "SEV 1" | "SEV 2" | "SEV 3";
export interface CatalogImage {
  path: string;
  camera?: string;
  gt?: boolean;
  bbox?: { left: number; top: number; width: number; height: number };
}
export interface DamageLine {
  id: string;
  carPart: string;
  detection: string;
  sev: Severity;
  category: string;
  area: string;
  vehicle: string;
  orientation: string;
  impact: string;
  cost?: string;
  criteria?: string;
  action?: string;
  method?: string;
  scanLinks: { url: string; scanner?: string; isGoodExample?: boolean }[];
  images: { healthy: CatalogImage[]; damaged: CatalogImage[] };
  dot: {
    regTier?: string;
    cfr?: string;
    oosTrigger?: string;
    csaPoints?: string;
    whyFindIt?: string;
    fleetImpact?: string;
    yardAction?: string;
    recImpact?: string;
    detectionMethod?: string | null;
    visibleUveye?: string;
    auditNotes?: string;
    ruleId?: string;
    auditStatus?: string;
    recommendedSev?: string;
    correctedDetection?: string | null;
  };
}
export interface PartGroup {
  name: string;
  rows: DamageLine[];
  worst: Severity;
  photo?: CatalogImage;
  photoCount: number;
}
export interface CatalogFilters {
  search: string;
  vehicle: string;
  severity: string;
  category: string;
  photosOnly: boolean;
  dot?: string;
  area?: string;
  detection?: string;
  coverage?: string;
}
