import { PlanRequestListItemDTO } from "@/modules/users/application/dtos/planRequest/planRequestResponseDTO";
import { IPlanRequestRepository } from "@/modules/users/domain/repositories/planRequest/IPlanRequestRepository";

export class getPlanRequestsUseCase {
  constructor(private readonly planRequestRepository: IPlanRequestRepository) {}

  async execute(): Promise<PlanRequestListItemDTO[]> {
    return this.planRequestRepository.getAll();
  }
}
