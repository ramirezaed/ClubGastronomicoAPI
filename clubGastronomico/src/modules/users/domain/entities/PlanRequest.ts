import { planRequestValidationError } from "@/modules/users/domain/exceptions/planRequest/planRequestValidationError";

export class PlanRequest {
  constructor(
    public readonly id: string,
    public readonly company_id: string,
    public readonly owner_id: string,
    public readonly contact_phone: string | undefined,
    public readonly contact_email: string,
    public readonly message: string,
    public readonly status: string,
    public readonly created_at: Date,
  ) {}

  static create(
    company_id: string,
    owner_id: string,
    contact_phone: string | undefined,
    contact_email: string,
    message?: string,
  ): PlanRequest {
    if (!company_id) {
      throw new planRequestValidationError("La empresa es requerida");
    }
    if (!owner_id) {
      throw new planRequestValidationError("El propietario es requerido");
    }

    const email = contact_email?.trim();
    if (!email) {
      throw new planRequestValidationError("El email de contacto es requerido");
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      throw new planRequestValidationError("Por favor ingrese un correo electrónico válido");
    }

    return new PlanRequest(
      "",
      company_id,
      owner_id,
      contact_phone?.trim() || undefined,
      email,
      message?.trim() || "Cambio de plan",
      "pending",
      new Date(),
    );
  }
}
