import { createPlanRequestDTO } from "@/modules/users/application/dtos/planRequest/createPlanRequestDTO";
import { PlanRequestResponseDTO } from "@/modules/users/application/dtos/planRequest/planRequestResponseDTO";
import { PlanRequest } from "@/modules/users/domain/entities/PlanRequest";
import { IPlanRequestRepository } from "@/modules/users/domain/repositories/planRequest/IPlanRequestRepository";

export class createPlanRequestUseCase {
  constructor(private readonly planRequestRepository: IPlanRequestRepository) {}

  async execute(
    user: { id: string; email: string; company_id: string | null },
    dto: createPlanRequestDTO,
  ): Promise<PlanRequestResponseDTO> {
    const request = PlanRequest.create(
      user.company_id as string,
      user.id,
      dto?.phone,
      dto?.email?.trim() || user.email,
      dto?.message,
    );

    return this.planRequestRepository.save(request);
  }
}
