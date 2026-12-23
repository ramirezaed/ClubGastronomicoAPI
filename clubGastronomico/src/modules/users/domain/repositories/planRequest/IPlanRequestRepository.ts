import {
  PlanRequestListItemDTO,
  PlanRequestResponseDTO,
} from "@/modules/users/application/dtos/planRequest/planRequestResponseDTO";
import { PlanRequest } from "@/modules/users/domain/entities/PlanRequest";

export interface IPlanRequestRepository {
  save(request: PlanRequest): Promise<PlanRequestResponseDTO>;
  getAll(): Promise<PlanRequestListItemDTO[]>;
}
