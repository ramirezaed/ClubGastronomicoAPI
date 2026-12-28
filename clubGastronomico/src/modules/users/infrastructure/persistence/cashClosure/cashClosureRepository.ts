import {
  AmountSummaryDTO,
  CashClosureResponseDTO,
} from "@/modules/users/application/dtos/cashClosure/cashClosureResponseDTO";
import { IPaginatedResponseDTO, IPaginationDTO } from "@/modules/users/application/dtos/Pagination/paginationDTO";
import { OrderStatus } from "@/modules/users/domain/entities/Order";
import { CashClosure } from "@/modules/users/domain/entities/CashClosure";
import { ICashClosureRepository } from "@/modules/users/domain/repositories/cashClosure/ICashClosureRepository";
import { ICashClosureDocument } from "@/modules/users/infrastructure/persistence/cashClosure/ICashClosureDocument";
import CashClosureModel from "@/modules/users/infrastructure/persistence/cashClosure/CashClosureModel";
import OrderModel from "@/modules/users/infrastructure/persistence/order/OrderModel";
import mongoose, { QueryFilter } from "mongoose";

export class cashClosureRepository implements ICashClosureRepository {
  private toEntity(doc: ICashClosureDocument): CashClosure {
    return new CashClosure(
      doc._id.toString(),
      doc.company_id.toString(),
      doc.employee_id.toString(),
      doc.expected_amount,
      doc.declared_amount,
      doc.difference,
      doc.notes,
      doc.created_at,
    );
  }

  private toDTO(doc: ICashClosureDocument): CashClosureResponseDTO {
    const employeeRef = doc.employee_id as unknown as {
      _id?: mongoose.Types.ObjectId;
      name?: string;
      lastname?: string;
      email?: string;
    } | null;

    const employee =
      employeeRef && employeeRef.name
        ? {
            id: (employeeRef._id ?? doc.employee_id).toString(),
            name: employeeRef.name,
            lastname: employeeRef.lastname ?? "",
            email: employeeRef.email ?? "",
          }
        : null;

    return {
      id: doc._id.toString(),
      company_id: doc.company_id.toString(),
      employee_id: (employeeRef?._id ?? doc.employee_id).toString(),
      employee,
      expected_amount: doc.expected_amount,
      declared_amount: doc.declared_amount,
      difference: doc.difference,
      notes: doc.notes,
      created_at: doc.created_at,
    };
  }

  async save(cashClosure: CashClosure): Promise<CashClosure> {
    try {
      const doc = new CashClosureModel({
        company_id: cashClosure.company_id,
        employee_id: cashClosure.employee_id,
        expected_amount: cashClosure.expected_amount,
        declared_amount: cashClosure.declared_amount,
        difference: cashClosure.difference,
        notes: cashClosure.notes,
      });
      const saved = await doc.save();
      return this.toEntity(saved);
    } catch (error) {
      console.error("error al registrar cierre de caja", error);
      throw new Error("error al registrar cierre de caja");
    }
  }

  async findLastByEmployee(company_id: string, employee_id: string): Promise<CashClosureResponseDTO | null> {
    try {
      const doc = await CashClosureModel.findOne({ company_id, employee_id }).sort({ created_at: -1 });
      if (!doc) return null;
      return this.toDTO(doc);
    } catch (error) {
      console.error(error);
      throw new Error("error al buscar ultimo cierre de caja");
    }
  }

  async getSummary(company_id: string, employee_id: string, start: Date, end: Date): Promise<AmountSummaryDTO> {
    try {
      const [result] = await OrderModel.aggregate([
        {
          $match: {
            company_id: new mongoose.Types.ObjectId(company_id),
            status: OrderStatus.COMPLETED,
            deleted_at: null,
            created_at: { $gt: start, $lte: end },
            // Incluye los pedidos del empleado y los pedidos sin empleado asignado (bot)
            $or: [
              { employee_id: new mongoose.Types.ObjectId(employee_id) },
              { employee_id: null },
            ],
          },
        },
        {
          $group: {
            _id: null,
            expected_amount: { $sum: "$total_amount" },
            total_orders: { $sum: 1 },
          },
        },
      ]);

      return {
        expected_amount: result?.expected_amount ?? 0,
        total_orders: result?.total_orders ?? 0,
      };
    } catch (error) {
      console.error(error);
      throw new Error("error al calcular resumen de caja");
    }
  }

  async getAll(
    company_id: string,
    filter?: { employee_id?: string },
    pagination?: IPaginationDTO,
  ): Promise<IPaginatedResponseDTO<CashClosureResponseDTO>> {
    try {
      const query: QueryFilter<ICashClosureDocument> = { company_id };
      if (filter?.employee_id) query.employee_id = filter.employee_id;

      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 10;
      const skip = (page - 1) * limit;

      const [docs, total] = await Promise.all([
        CashClosureModel.find(query)
          .sort({ created_at: -1 })
          .skip(skip)
          .limit(limit)
          .populate("employee_id", "name lastname email")
          .lean(),
        CashClosureModel.countDocuments(query),
      ]);

      return {
        data: docs.map((doc) => this.toDTO(doc as unknown as ICashClosureDocument)),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      console.error(error);
      throw new Error("error al buscar cierres de caja");
    }
  }
}
