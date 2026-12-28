export interface CashClosureEmployeeDTO {
  id: string;
  name: string;
  lastname: string;
  email: string;
}

export interface CashClosureResponseDTO {
  id: string;
  company_id: string;
  employee_id: string;
  employee?: CashClosureEmployeeDTO | null;
  expected_amount: number;
  declared_amount: number;
  difference: number;
  notes?: string;
  created_at: Date;
}

export interface CashSummaryResponseDTO {
  expected_amount: number;
  total_orders: number;
  period_start: Date;
  last_closure_at: Date | null;
}

export interface AmountSummaryDTO {
  expected_amount: number;
  total_orders: number;
}
