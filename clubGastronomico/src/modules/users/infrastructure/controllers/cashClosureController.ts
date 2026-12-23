import { registerCashClosureDTO } from "@/modules/users/application/dtos/cashClosure/registerCashClosureDTO";
import { currentCashSummaryUseCase } from "@/modules/users/application/use-cases/cashClosure/currentCashSummaryUseCase";
import { getCashClosuresUseCase } from "@/modules/users/application/use-cases/cashClosure/getCashClosuresUseCase";
import { registerCashClosureUseCase } from "@/modules/users/application/use-cases/cashClosure/registerCashClosureUseCase";
import { CompanyNotFoundError } from "@/modules/users/domain/exceptions/Company/CompanyNotFoundError";
import { cashClosureValidationError } from "@/modules/users/domain/exceptions/cashClosure/cashClosureValidationError";
import { Request, Response } from "express";

export class CashClosureController {
  constructor(
    private readonly currentSummary: currentCashSummaryUseCase,
    private readonly registerClosure: registerCashClosureUseCase,
    private readonly getClosures: getCashClosuresUseCase,
  ) {}

  async current(req: Request, res: Response): Promise<void> {
    try {
      const company_id = req.user.company_id as string;
      const employee_id = req.user.id;

      const summary = await this.currentSummary.execute(company_id, employee_id);
      res.status(200).json(summary);
      return;
    } catch (error) {
      if (error instanceof cashClosureValidationError) {
        res.status(400).json({ message: error.message });
        return;
      }
      if (error instanceof CompanyNotFoundError) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }

  async register(req: Request, res: Response): Promise<void> {
    try {
      const company_id = req.user.company_id as string;
      const employee_id = req.user.id;
      const data = req.body as registerCashClosureDTO;

      const closure = await this.registerClosure.execute(company_id, employee_id, data);
      res.status(201).json(closure);
      return;
    } catch (error) {
      if (error instanceof cashClosureValidationError) {
        res.status(400).json({ message: error.message });
        return;
      }
      if (error instanceof CompanyNotFoundError) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const company_id = req.user.company_id as string;
      const user = { id: req.user.id, role_name: req.user.role_name };

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const closures = await this.getClosures.execute(company_id, user, { page, limit });
      res.status(200).json(closures);
      return;
    } catch (error) {
      if (error instanceof CompanyNotFoundError) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }
}
