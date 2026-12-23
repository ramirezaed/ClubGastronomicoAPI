import { Request, Response } from "express";
import { createPlanRequestDTO } from "@/modules/users/application/dtos/planRequest/createPlanRequestDTO";
import { createPlanRequestUseCase } from "@/modules/users/application/use-cases/planRequest/createPlanRequestUseCase";
import { getPlanRequestsUseCase } from "@/modules/users/application/use-cases/planRequest/getPlanRequestsUseCase";
import { planRequestValidationError } from "@/modules/users/domain/exceptions/planRequest/planRequestValidationError";

export class PlanRequestController {
  constructor(
    private readonly createPlanRequest: createPlanRequestUseCase,
    private readonly getPlanRequests: getPlanRequestsUseCase,
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    try {
      const user = {
        id: req.user.id,
        email: req.user.email,
        company_id: req.user.company_id,
      };
      const data = req.body as createPlanRequestDTO;

      const request = await this.createPlanRequest.execute(user, data);
      res.status(201).json(request);
      return;
    } catch (error) {
      if (error instanceof planRequestValidationError) {
        res.status(400).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const requests = await this.getPlanRequests.execute();
      res.status(200).json(requests);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }
}
