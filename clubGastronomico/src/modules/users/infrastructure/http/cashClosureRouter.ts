import { currentCashSummaryUseCase } from "@/modules/users/application/use-cases/cashClosure/currentCashSummaryUseCase";
import { getCashClosuresUseCase } from "@/modules/users/application/use-cases/cashClosure/getCashClosuresUseCase";
import { registerCashClosureUseCase } from "@/modules/users/application/use-cases/cashClosure/registerCashClosureUseCase";
import { CashClosureController } from "@/modules/users/infrastructure/controllers/cashClosureController";
import { CompanyQueryRepository } from "@/modules/users/infrastructure/persistence/company/CompanyQueryRepository";
import { cashClosureRepository } from "@/modules/users/infrastructure/persistence/cashClosure/cashClosureRepository";
import { authMiddleware } from "@/shared/infraestructure/http/middleware/auth.middleware";
import { authorizeRoles } from "@/shared/infraestructure/http/middleware/authorize.middleware";
import { Router } from "express";

const cashClosureRouter = Router();

const companyQueryRepository = new CompanyQueryRepository();
const cashClosure = new cashClosureRepository();

const currentSummaryUseCase = new currentCashSummaryUseCase(cashClosure, companyQueryRepository);
const registerCashClosure = new registerCashClosureUseCase(cashClosure, currentSummaryUseCase);
const getCashClosures = new getCashClosuresUseCase(cashClosure, companyQueryRepository);

const cashClosureController = new CashClosureController(
  currentSummaryUseCase,
  registerCashClosure,
  getCashClosures,
);

/**
 * @swagger
 * components:
 *   schemas:
 *     CashSummary:
 *       type: object
 *       properties:
 *         expected_amount:
 *           type: number
 *           example: 125000
 *         total_orders:
 *           type: integer
 *           example: 18
 *         period_start:
 *           type: string
 *           format: date-time
 *           example: "2026-06-02T00:00:00.000Z"
 *         last_closure_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2026-06-01T23:00:00.000Z"
 *
 *     CashClosure:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "685c1d2f9a4f4c0012ab3456"
 *         company_id:
 *           type: string
 *           example: "685c1d2f9a4f4c0012ab2222"
 *         employee_id:
 *           type: string
 *           example: "685c1d2f9a4f4c0012ab1111"
 *         employee:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *             name:
 *               type: string
 *             lastname:
 *               type: string
 *             email:
 *               type: string
 *         expected_amount:
 *           type: number
 *           example: 125000
 *         declared_amount:
 *           type: number
 *           example: 124500
 *         difference:
 *           type: number
 *           example: -500
 *         notes:
 *           type: string
 *           nullable: true
 *           example: "Faltante en cambio"
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: "2026-06-02T23:30:00.000Z"
 */

/**
 * @swagger
 * /api/cash-closures/current:
 *   get:
 *     summary: Obtener resumen actual de caja
 *     description: Calcula el total recaudado por el empleado desde su último cierre de caja o desde el inicio del día actual si es el primero.
 *     tags: [CashClosures]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumen obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CashSummary'
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos (solo OWNER o EMPLOYEE)
 *       404:
 *         description: Compañía no encontrada
 *       500:
 *         description: Error interno del servidor
 */
cashClosureRouter.get("/current", authMiddleware, authorizeRoles("owner", "employee"), (req, res) =>
  cashClosureController.current(req, res),
);

/**
 * @swagger
 * /api/cash-closures:
 *   post:
 *     summary: Registrar cierre de caja
 *     description: Calcula el monto esperado desde el último cierre del empleado y registra el monto declarado y la diferencia.
 *     tags: [CashClosures]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - declared_amount
 *             properties:
 *               declared_amount:
 *                 type: number
 *                 example: 124500
 *               notes:
 *                 type: string
 *                 example: "Faltante en cambio"
 *     responses:
 *       201:
 *         description: Cierre registrado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CashClosure'
 *       400:
 *         description: Datos de cierre inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos (solo OWNER o EMPLOYEE)
 *       404:
 *         description: Compañía no encontrada
 *       500:
 *         description: Error interno del servidor
 */
cashClosureRouter.post("/", authMiddleware, authorizeRoles("owner", "employee"), (req, res) =>
  cashClosureController.register(req, res),
);

/**
 * @swagger
 * /api/cash-closures:
 *   get:
 *     summary: Obtener historial de cierres de caja
 *     description: El owner ve todos los cierres de su empresa; el employee ve solo los propios.
 *     tags: [CashClosures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *         description: Cantidad de registros por página
 *     responses:
 *       200:
 *         description: Historial obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CashClosure'
 *                 total:
 *                   type: integer
 *                   example: 4
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *                 totalPages:
 *                   type: integer
 *                   example: 1
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos (solo OWNER o EMPLOYEE)
 *       404:
 *         description: Compañía no encontrada
 *       500:
 *         description: Error interno del servidor
 */
cashClosureRouter.get("/", authMiddleware, authorizeRoles("owner", "employee"), (req, res) =>
  cashClosureController.getAll(req, res),
);

export default cashClosureRouter;
