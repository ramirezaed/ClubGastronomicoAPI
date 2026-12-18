import { activateCategoryUseCase } from "@/modules/users/application/use-cases/category/activatecategoryUseCase";
import { deactivateCategoryUseCase } from "@/modules/users/application/use-cases/category/deactivateCategoryUseCase";
import { findByIdCategoryUseCase } from "@/modules/users/application/use-cases/category/findByIdUseCase";
import { getAllCategoryUseCase } from "@/modules/users/application/use-cases/category/getAllCategoryUseCase";
import { RegisterCategoryUseCase } from "@/modules/users/application/use-cases/category/registerCategoryUseCase";
import { softdeleteCategoryUseCase } from "@/modules/users/application/use-cases/category/softdeleteCategoryUseCase";
import { categoryAlreadyActiveError } from "@/modules/users/domain/exceptions/category/categoryAlreadyActive";
import { categoryAlreadyInactiveError } from "@/modules/users/domain/exceptions/category/categoryAlreadyInactive";
import { categoryDuplicateNameError } from "@/modules/users/domain/exceptions/category/categoryDuplicateNameError";
import { categoryNotFound } from "@/modules/users/domain/exceptions/category/categoryNotFound";
import { RegisterCategoryError } from "@/modules/users/domain/exceptions/category/registerCategoryError";
import { Request, Response } from "express";
export class CategoryController {
  constructor(
    private readonly registerCategory: RegisterCategoryUseCase,
    private readonly activateCategory: activateCategoryUseCase,
    private readonly deactivateCategory: deactivateCategoryUseCase,
    private readonly softDeleteCategory: softdeleteCategoryUseCase,
    private readonly findByIdCategory: findByIdCategoryUseCase,
    private readonly getAllCategory: getAllCategoryUseCase,
  ) {}

  async register(req: Request, res: Response): Promise<void> {
    try {
      const { name } = req.body;
      const company = req.user.company_id as string;
      const category = await this.registerCategory.execute(company, name);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof categoryDuplicateNameError) {
        res.status(409).json({ message: error.message });
        return;
      }
      if (error instanceof RegisterCategoryError) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }
  async activate(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const company_id = req.user.company_id as string;
      const category = await this.activateCategory.execute(id, company_id);
      res.status(200).json(category);
      return;
    } catch (error) {
      if (error instanceof categoryAlreadyActiveError) {
        res.status(409).json({ message: error.message });
        return;
      }
      if (error instanceof categoryNotFound) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }
  async deactivate(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const company_id = req.user.company_id as string;
      const category = await this.deactivateCategory.execute(id, company_id);
      res.status(200).json(category);
      return;
    } catch (error) {
      if (error instanceof categoryAlreadyInactiveError) {
        res.status(409).json({ message: error.message });
        return;
      }
      if (error instanceof categoryNotFound) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
      return;
    }
  }
  async softdelete(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const company_id = req.user.company_id as string;
      await this.softDeleteCategory.execute(id, company_id);
      res.status(200).json({ message: "categoria eliminada exitosamente" });
    } catch (error) {
      if (error instanceof categoryNotFound) {
        res.status(404).json({ message: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
    }
  }
  async findById(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const company_id = req.user.company_id as string;
      const category = await this.findByIdCategory.execute(id, company_id);
      res.status(200).json(category);
      return;
    } catch (error) {
      if (error instanceof categoryNotFound) {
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

      let is_active: boolean | undefined;
      let name: string | undefined;
      // parse boolean
      if (req.query.is_active === "true") is_active = true;
      else if (req.query.is_active === "false") is_active = false;
      // parse nombre
      if (typeof req.query.name === "string" && req.query.name.trim()) {
        name = req.query.name.trim();
      }
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const items = await this.getAllCategory.execute(company_id, { is_active, name }, { page, limit });
      res.status(200).json(items);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "error interno del servidor" });
    }
  }
}
