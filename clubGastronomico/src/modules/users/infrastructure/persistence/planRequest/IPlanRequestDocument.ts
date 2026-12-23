import { Document, Types } from "mongoose";

export interface IPlanRequestDocument extends Document {
  company_id: Types.ObjectId;
  owner_id: Types.ObjectId;
  contact_phone?: string;
  contact_email: string;
  message: string;
  status: string;
  created_at: Date;
}
