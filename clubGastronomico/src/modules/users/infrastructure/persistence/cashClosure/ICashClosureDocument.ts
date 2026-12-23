import { Document, Types } from "mongoose";

export interface ICashClosureDocument extends Document {
  company_id: Types.ObjectId;
  employee_id: Types.ObjectId;
  expected_amount: number;
  declared_amount: number;
  difference: number;
  notes?: string;
  created_at: Date;
}
