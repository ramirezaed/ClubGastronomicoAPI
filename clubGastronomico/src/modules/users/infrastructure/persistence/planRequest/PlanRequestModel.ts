import { IPlanRequestDocument } from "@/modules/users/infrastructure/persistence/planRequest/IPlanRequestDocument";
import { Schema, model } from "mongoose";

const PlanRequestSchema = new Schema<IPlanRequestDocument>(
  {
    company_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Company",
    },
    owner_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Users",
    },
    contact_phone: {
      type: String,
      required: false,
      trim: true,
    },
    contact_email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    message: {
      type: String,
      required: true,
      default: "Cambio de plan",
      trim: true,
    },
    status: {
      type: String,
      required: true,
      default: "pending",
      enum: ["pending", "approved", "rejected"],
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: false,
    },
  },
);

PlanRequestSchema.index({ created_at: -1 });

const PlanRequestModel = model("PlanRequest", PlanRequestSchema);
export default PlanRequestModel;
