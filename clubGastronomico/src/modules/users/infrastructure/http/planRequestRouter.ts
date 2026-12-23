import { createPlanRequestUseCase } from "@/modules/users/application/use-cases/planRequest/createPlanRequestUseCase";
import { getPlanRequestsUseCase } from "@/modules/users/application/use-cases/planRequest/getPlanRequestsUseCase";
import { PlanRequestController } from "@/modules/users/infrastructure/controllers/planRequestController";
import { planRequestRepository } from "@/modules/users/infrastructure/persistence/planRequest/planRequestRepository";
import { authMiddleware } from "@/shared/infraestructure/http/middleware/auth.middleware";
import { authorizeRoles } from "@/shared/infraestructure/http/middleware/authorize.middleware";
import { Router } from "express";

const planRequestRouter = Router();

const planRequestRepo = new planRequestRepository();

const createPlanRequest = new createPlanRequestUseCase(planRequestRepo);
const getPlanRequests = new getPlanRequestsUseCase(planRequestRepo);

const planRequestController = new PlanRequestController(createPlanRequest, getPlanRequests);

/**
 * @swagger
 * components:
 *   schemas:
 *     PlanRequest:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "685c1d2f9a4f4c0012ab3456"
 *         company_id:
 *           type: string
 *           example: "685c1d2f9a4f4c0012ab2222"
 *         owner_id:
 *           type: string
 *           example: "685c1d2f9a4f4c0012ab1111"
 *         contact_phone:
 *           type: string
 *           nullable: true
 *           example: "1123456789"
 *         contact_email:
 *           type: string
 *           example: "owner@empresa.com"
 *         message:
 *           type: string
 *           example: "Cambio de plan"
 *         status:
 *           type: string
 *           example: "pending"
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: "2026-06-02T23:30:00.000Z"
 */

/**
 * @swagger
 * /api/plan-requests:
 *   post:
 *     summary: Crear solicitud de cambio de plan
 *     description: Registra una solicitud de cambio de plan usando la identidad del owner autenticado.
 *     tags: [PlanRequests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "1123456789"
 *               email:
 *                 type: string
 *                 example: "owner@empresa.com"
 *               message:
 *                 type: string
 *                 example: "Cambio de plan"
 *     responses:
 *       201:
 *         description: Solicitud creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PlanRequest'
 *       400:
 *         description: Datos de la solicitud inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos (solo OWNER)
 *       500:
 *         description: Error interno del servidor
 */
planRequestRouter.post("/", authMiddleware, authorizeRoles("owner"), (req, res) =>
  planRequestController.create(req, res),
);

/**
 * @swagger
 * /api/plan-requests:
 *   get:
 *     summary: Listar solicitudes de cambio de plan
 *     description: Lista todas las solicitudes ordenadas de la más reciente a la más antigua con los datos del owner y la empresa solicitante.
 *     tags: [PlanRequests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Solicitudes obtenidas correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PlanRequest'
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos (solo SuperAdmin)
 *       500:
 *         description: Error interno del servidor
 */
planRequestRouter.get("/", authMiddleware, authorizeRoles("SuperAdmin"), (req, res) =>
  planRequestController.getAll(req, res),
);

export default planRequestRouter;
