import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { connectDB } from "@/config/db";
import { swaggerSpec } from "@/config/swagger";
import { seedRoles } from "@/config/roleSeeder";
import router from "@/modules/users/infrastructure/http/auth.router";
import RoleRouter from "@/modules/users/infrastructure/http/role.router";
import UserRouter from "@/modules/users/infrastructure/http/user.router";
import CompanyRouter from "@/modules/users/infrastructure/http/company.router";
import PlansRouter from "@/modules/users/infrastructure/http/plans.router";
import categoryRouter from "@/modules/users/infrastructure/http/categoryRouter";
import MenuItemsRouter from "@/modules/users/infrastructure/http/MenuItemsRouter";
import orderRouter from "@/modules/users/infrastructure/http/orderRouter";
import orderCancellationRouter from "@/modules/users/infrastructure/http/orderCancellationRouter";
import reportsRouter from "@/modules/users/infrastructure/http/reportRouter";
import cashClosureRouter from "@/modules/users/infrastructure/http/cashClosureRouter";
import planRequestRouter from "@/modules/users/infrastructure/http/planRequestRouter";

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || "localhost";

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec)); //las rutas para swagger
app.use("/api/auth", router);
app.use("/api/user", UserRouter);
app.use("/api/roles", RoleRouter);
app.use("/api/company", CompanyRouter);
app.use("/api/plans", PlansRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/menu-items", MenuItemsRouter);
app.use("/api/orders", orderRouter);
app.use("/api/ordersLog", orderCancellationRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/cash-closures", cashClosureRouter);
app.use("/api/plan-requests", planRequestRouter);
const startServer = async () => {
  try {
    await connectDB();
    await seedRoles();
    app.listen(PORT, () => {
      console.log(`Server is running on http://${HOST}:${PORT}`);
      console.log(`Docs en http://${HOST}:${PORT}/api/docs`);
    });
  } catch (error) {
    console.error(" Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
