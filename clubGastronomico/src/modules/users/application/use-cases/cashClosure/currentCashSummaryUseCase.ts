import { CashSummaryResponseDTO } from "@/modules/users/application/dtos/cashClosure/cashClosureResponseDTO";
import { CompanyNotFoundError } from "@/modules/users/domain/exceptions/Company/CompanyNotFoundError";
import { cashClosureValidationError } from "@/modules/users/domain/exceptions/cashClosure/cashClosureValidationError";
import { ICashClosureRepository } from "@/modules/users/domain/repositories/cashClosure/ICashClosureRepository";
import { ICompanyQueryRepository } from "@/modules/users/domain/repositories/company/ICompanyQueryrepository";

export class currentCashSummaryUseCase {
  constructor(
    private readonly icashClosureRepository: ICashClosureRepository,
    private readonly icompanyQueryRepository: ICompanyQueryRepository,
  ) {}

  async execute(company_id: string, employee_id: string, now = new Date()): Promise<CashSummaryResponseDTO> {
    if (!company_id) {
      throw new CompanyNotFoundError();
    }

    const company = await this.icompanyQueryRepository.findById(company_id);
    if (!company) {
      throw new CompanyNotFoundError();
    }

    if (!employee_id) {
      throw new cashClosureValidationError("El empleado es requerido");
    }

    const lastClosure = await this.icashClosureRepository.findLastByEmployee(company_id, employee_id);

    // Misma convención UTC que usan los reportes diarios del proyecto.
    const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const start = lastClosure ? new Date(lastClosure.created_at) : startOfDay;

    const summary = await this.icashClosureRepository.getSummary(company_id, employee_id, start, now);

    return {
      expected_amount: summary.expected_amount,
      total_orders: summary.total_orders,
      period_start: start,
      last_closure_at: lastClosure ? lastClosure.created_at : null,
    };
  }
}
