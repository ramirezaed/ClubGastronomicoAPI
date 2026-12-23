import { AmountSummaryDTO, CashClosureResponseDTO } from "@/modules/users/application/dtos/cashClosure/cashClosureResponseDTO";
import { IPaginatedResponseDTO, IPaginationDTO } from "@/modules/users/application/dtos/Pagination/paginationDTO";
import { CashClosure } from "@/modules/users/domain/entities/CashClosure";

export interface ICashClosureRepository {
  save(cashClosure: CashClosure): Promise<CashClosure>;
  findLastByEmployee(company_id: string, employee_id: string): Promise<CashClosureResponseDTO | null>;
  getSummary(company_id: string, employee_id: string, start: Date, end: Date): Promise<AmountSummaryDTO>;
  getAll(
    company_id: string,
    filter?: { employee_id?: string },
    pagination?: IPaginationDTO,
  ): Promise<IPaginatedResponseDTO<CashClosureResponseDTO>>;
}
