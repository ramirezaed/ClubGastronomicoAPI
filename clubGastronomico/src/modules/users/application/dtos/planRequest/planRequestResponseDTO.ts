export interface PlanRequestResponseDTO {
  id: string;
  company_id: string;
  owner_id: string;
  contact_phone?: string;
  contact_email: string;
  message: string;
  status: string;
  created_at: Date;
}

export interface PlanRequestListItemDTO extends PlanRequestResponseDTO {
  owner: {
    id: string;
    name: string;
    lastname: string;
    email: string;
  } | null;
  company: {
    id: string;
    name: string;
    phone?: string;
    subscription_plan: {
      id: string;
      name: string;
    } | null;
  } | null;
}
