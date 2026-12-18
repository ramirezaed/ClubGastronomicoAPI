import { categoryResponseDTO } from "@/modules/users/application/dtos/category/categoryResponseDTO";
import { categoryNotFound } from "@/modules/users/domain/exceptions/category/categoryNotFound";
import { IcategoryQueryRepository } from "@/modules/users/domain/repositories/Category/IcategoryQueryRepository";

export class findByIdCategoryUseCase {
  constructor(private readonly categoryQueryRepository: IcategoryQueryRepository) {}
  async execute(id: string, company_id: string): Promise<categoryResponseDTO | null> {
    const category = await this.categoryQueryRepository.findById(id, company_id);
    if (!category) {
      throw new categoryNotFound();
    }
    return {
      id: category.id,
      company_id: category.company_id,
      name: category.name,
      is_active: category.is_active,
    };
  }
}
