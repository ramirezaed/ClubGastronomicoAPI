import { CashClosureResponseDTO } from "@/modules/users/application/dtos/cashClosure/cashClosureResponseDTO";
import { IPaginatedResponseDTO, IPaginationDTO } from "@/modules/users/application/dtos/Pagination/paginationDTO";
import { CompanyNotFoundError } from "@/modules/users/domain/exceptions/Company/CompanyNotFoundError";
import { ICashClosureRepository } from "@/modules/users/domain/repositories/cashClosure/ICashClosureRepository";
import { ICompanyQueryRepository } from "@/modules/users/domain/repositories/company/ICompanyQueryrepository";

export class getCashClosuresUseCase {
  constructor(
    private readonly icashClosureRepository: ICashClosureRepository,
    private readonly icompanyQueryRepository: ICompanyQueryRepository,
  ) {}

  async execute(
    company_id: string,
    user: { id: string; role_name: string },
    pagination?: IPaginationDTO,
  ): Promise<IPaginatedResponseDTO<CashClosureResponseDTO>> {
    if (!company_id) {
      throw new CompanyNotFoundError();
    }

    const company = await this.icompanyQueryRepository.findById(company_id);
    if (!company) {
      throw new CompanyNotFoundError();
    }

    const filter = user.role_name === "owner" ? undefined : { employee_id: user.id };

    return this.icashClosureRepository.getAll(company_id, filter, pagination);
  }
}
