import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URI!);
    console.log("DB Conectada");
  } catch (error) {
    console.error("Error de Coneccion", error);
  }
};
