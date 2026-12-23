import { CashClosureResponseDTO } from "@/modules/users/application/dtos/cashClosure/cashClosureResponseDTO";
import { registerCashClosureDTO } from "@/modules/users/application/dtos/cashClosure/registerCashClosureDTO";
import { currentCashSummaryUseCase } from "@/modules/users/application/use-cases/cashClosure/currentCashSummaryUseCase";
import { CashClosure } from "@/modules/users/domain/entities/CashClosure";
import { ICashClosureRepository } from "@/modules/users/domain/repositories/cashClosure/ICashClosureRepository";

export class registerCashClosureUseCase {
  constructor(
    private readonly icashClosureRepository: ICashClosureRepository,
    private readonly currentCashSummary: currentCashSummaryUseCase,
  ) {}

  async execute(company_id: string, employee_id: string, dto: registerCashClosureDTO): Promise<CashClosureResponseDTO> {
    const summary = await this.currentCashSummary.execute(company_id, employee_id);

    const closure = CashClosure.create(
      company_id,
      employee_id,
      summary.expected_amount,
      dto?.declared_amount,
      dto?.notes,
    );

    const saved = await this.icashClosureRepository.save(closure);

    return {
      id: saved.id,
      company_id: saved.company_id,
      employee_id: saved.employee_id,
      expected_amount: saved.expected_amount,
      declared_amount: saved.declared_amount,
      difference: saved.difference,
      notes: saved.notes,
      created_at: saved.created_at,
    };
  }
}
