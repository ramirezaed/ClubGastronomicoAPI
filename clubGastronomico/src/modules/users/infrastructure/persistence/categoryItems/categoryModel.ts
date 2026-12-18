import { Schema, model, Types } from "mongoose";
import { IcategoryDocument } from "@/modules/users/infrastructure/persistence/categoryItems/categoryDocument";
const categorySchema = new Schema<IcategoryDocument>(
  {
    company_id: {
      type: Types.ObjectId,
      ref: "Company",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    deleted_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
);

// Una empresa no puede repetir la misma categoria (las eliminadas no cuentan).
categorySchema.index(
  { company_id: 1, name: 1 },
  {
    unique: true,
    partialFilterExpression: { deleted_at: null },
    name: "unique_company_category_name",
  },
);

const CategoryModel = model<IcategoryDocument>("Category", categorySchema);
export default CategoryModel;
