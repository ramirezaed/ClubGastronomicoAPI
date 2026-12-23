import {
  PlanRequestListItemDTO,
  PlanRequestResponseDTO,
} from "@/modules/users/application/dtos/planRequest/planRequestResponseDTO";
import { PlanRequest } from "@/modules/users/domain/entities/PlanRequest";
import { IPlanRequestRepository } from "@/modules/users/domain/repositories/planRequest/IPlanRequestRepository";
import { IPlanRequestDocument } from "@/modules/users/infrastructure/persistence/planRequest/IPlanRequestDocument";
import PlanRequestModel from "@/modules/users/infrastructure/persistence/planRequest/PlanRequestModel";

export class planRequestRepository implements IPlanRequestRepository {
  private toDTO(doc: IPlanRequestDocument): PlanRequestResponseDTO {
    return {
      id: doc._id.toString(),
      company_id: doc.company_id.toString(),
      owner_id: doc.owner_id.toString(),
      contact_phone: doc.contact_phone,
      contact_email: doc.contact_email,
      message: doc.message,
      status: doc.status,
      created_at: doc.created_at,
    };
  }

  async save(request: PlanRequest): Promise<PlanRequestResponseDTO> {
    try {
      const doc = new PlanRequestModel({
        company_id: request.company_id,
        owner_id: request.owner_id,
        contact_phone: request.contact_phone,
        contact_email: request.contact_email,
        message: request.message,
        status: request.status,
      });
      const saved = await doc.save();
      return this.toDTO(saved);
    } catch (error) {
      console.error("error al registrar solicitud de cambio de plan", error);
      throw new Error("error al registrar solicitud de cambio de plan");
    }
  }

  async getAll(): Promise<PlanRequestListItemDTO[]> {
    try {
      const docs = await PlanRequestModel.find()
        .sort({ created_at: -1 })
        .populate("owner_id", "name lastname email")
        .populate({
          path: "company_id",
          select: "name phone subscription_plan_id",
          populate: { path: "subscription_plan_id", select: "name" },
        })
        .lean();

      return docs.map((doc: any) => ({
        id: doc._id.toString(),
        company_id: doc.company_id?._id?.toString() ?? "",
        owner_id: doc.owner_id?._id?.toString() ?? "",
        contact_phone: doc.contact_phone,
        contact_email: doc.contact_email,
        message: doc.message,
        status: doc.status,
        created_at: doc.created_at,
        owner: doc.owner_id
          ? {
              id: doc.owner_id._id.toString(),
              name: doc.owner_id.name,
              lastname: doc.owner_id.lastname,
              email: doc.owner_id.email,
            }
          : null,
        company: doc.company_id
          ? {
              id: doc.company_id._id.toString(),
              name: doc.company_id.name,
              phone: doc.company_id.phone,
              subscription_plan: doc.company_id.subscription_plan_id
                ? {
                    id: doc.company_id.subscription_plan_id._id.toString(),
                    name: doc.company_id.subscription_plan_id.name,
                  }
                : null,
            }
          : null,
      }));
    } catch (error) {
      console.error("error al listar solicitudes de cambio de plan", error);
      throw new Error("error al listar solicitudes de cambio de plan");
    }
  }
}
