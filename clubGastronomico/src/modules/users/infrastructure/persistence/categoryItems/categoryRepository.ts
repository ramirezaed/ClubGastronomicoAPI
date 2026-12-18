import { QueryFilter } from "mongoose";
import { Category } from "@/modules/users/domain/entities/Category";
import { categoryDuplicateNameError } from "@/modules/users/domain/exceptions/category/categoryDuplicateNameError";
import { IcategoryRepository } from "@/modules/users/domain/repositories/Category/IcategoryRepository";
import { IcategoryDocument } from "@/modules/users/infrastructure/persistence/categoryItems/categoryDocument";
import CategoryModel from "@/modules/users/infrastructure/persistence/categoryItems/categoryModel";

export class CategoryRepository implements IcategoryRepository {
  private toEntity(doc: any): Category {
    return new Category(doc._id.toString(), doc.company_id.toString(), doc.name, doc.is_active, doc.deleted_at);
  }
  async findById(id: string, company_id?: string): Promise<Category | null> {
    try {
      const query: QueryFilter<IcategoryDocument> = { _id: id, deleted_at: null };
      if (company_id) query.company_id = company_id;

      const doc = await CategoryModel.findOne(query);
      if (!doc) return null;
      return this.toEntity(doc);
    } catch (error) {
      console.error(error);
      throw new Error("error al busar categoria por id");
    }
  }
  async save(category: Category): Promise<Category> {
    try {
      const doc = new CategoryModel({
        company_id: category.company_id,
        name: category.name,
        is_active: category.is_active,
        deleted_at: category.deleted_at,
      });
      const saved = await doc.save();
      return this.toEntity(saved);
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000) {
        throw new categoryDuplicateNameError();
      }
      console.error(error);
      throw new Error("error al crear una nueva categoria");
    }
  }
  async update(category: Category): Promise<Category> {
    try {
      const doc = await CategoryModel.findOneAndUpdate(
        { _id: category.id, deleted_at: null },
        {
          $set: {
            name: category.name,
            is_active: category.is_active,
            deleted_at: category.deleted_at,
          },
        },
        { returnDocument: "after" },
      );
      return this.toEntity(doc);
    } catch (error) {
      console.error(error);
      throw new Error("error al actualizar categoria");
    }
  }
}
