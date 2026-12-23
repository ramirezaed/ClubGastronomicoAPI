import { ICashClosureDocument } from "@/modules/users/infrastructure/persistence/cashClosure/ICashClosureDocument";
import { Schema, model } from "mongoose";

const CashClosureSchema = new Schema<ICashClosureDocument>(
  {
    company_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Company",
    },
    employee_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Users",
    },
    expected_amount: {
      type: Number,
      required: true,
      min: 0,
    },
    declared_amount: {
      type: Number,
      required: true,
      min: 0,
    },
    difference: {
      type: Number,
      required: true,
    },
    notes: {
      type: String,
      required: false,
      trim: true,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: false,
    },
  },
);

CashClosureSchema.index({ company_id: 1, employee_id: 1, created_at: -1 });

const CashClosureModel = model("CashClosure", CashClosureSchema);
export default CashClosureModel;
