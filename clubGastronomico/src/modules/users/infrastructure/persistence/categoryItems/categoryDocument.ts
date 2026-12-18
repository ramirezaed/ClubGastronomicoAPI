import { Document, Types } from "mongoose";
import { Category } from "@/modules/users/domain/entities/Category";

export interface IcategoryDocument extends Omit<Category, "id" | "company_id">, Document {
  company_id: Types.ObjectId;
}
