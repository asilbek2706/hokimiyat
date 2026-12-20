export type OrganizationModule =
  | "directions"
  | "mahallas"
  | "groups";

export type GroupStatus =
  | "ACTIVE"
  | "PENDING"
  | "DISABLED";

export interface OrganizationRecord {
  id: string;
  name: string;
  code?: string;
  deputy?: string | null;
  deputy_name?: string | null;
  manager?: string | null;
  manager_name?: string | null;
  active?: boolean;
  telegram_id?: string;
  direction?: string | null;
  direction_name?: string | null;
  mahalla?: string | null;
  mahalla_name?: string | null;
  status?: GroupStatus;
}

export interface OrganizationForm {
  name: string;
  code: string;
  deputy: string;
  manager: string;
  active: boolean;
  telegram_id: string;
  direction: string;
  mahalla: string;
  status: GroupStatus;
}

export interface OrganizationOption {
  id: string;
  name: string;
}

export interface OrganizationFilters {
  page: number;
  search: string;
}

export interface OrganizationResult {
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  results: OrganizationRecord[];
}
