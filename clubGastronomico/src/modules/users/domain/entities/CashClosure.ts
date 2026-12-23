import { cashClosureValidationError } from "@/modules/users/domain/exceptions/cashClosure/cashClosureValidationError";

export class CashClosure {
  constructor(
    public readonly id: string,
    public readonly company_id: string,
    public readonly employee_id: string,
    public readonly expected_amount: number,
    public readonly declared_amount: number,
    public readonly difference: number,
    public readonly notes: string | undefined,
    public readonly created_at: Date,
  ) {}

  static create(
    company_id: string,
    employee_id: string,
    expected_amount: number,
    declared_amount: number,
    notes?: string,
  ): CashClosure {
    if (!company_id) {
      throw new cashClosureValidationError("La empresa es requerida");
    }
    if (!employee_id) {
      throw new cashClosureValidationError("El empleado es requerido");
    }
    if (!Number.isFinite(expected_amount) || expected_amount < 0) {
      throw new cashClosureValidationError("El monto esperado no es válido");
    }
    if (typeof declared_amount !== "number" || !Number.isFinite(declared_amount) || declared_amount < 0) {
      throw new cashClosureValidationError("El monto declarado debe ser un número mayor o igual a 0");
    }

    const difference = Number((declared_amount - expected_amount).toFixed(2));

    return new CashClosure(
      "",
      company_id,
      employee_id,
      expected_amount,
      declared_amount,
      difference,
      notes?.trim() || undefined,
      new Date(),
    );
  }
}
