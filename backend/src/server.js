
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import { sequelize } from "./models/index.js";
import discoveryRoutes from "./routes/discoveryRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "20kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Coy Discover API is running!",
  });
});

// Discovery API
app.use("/", discoveryRoutes);

// Global error handler must be registered last.
app.use(errorHandler);

const PORT = process.env.PORT || 8000;

async function startServer() {
  try {
    await sequelize.authenticate();

    console.log("MySQL connected successfully!");

    await sequelize.sync();

    console.log("Database models synchronized!");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== "test") {
  startServer();
}

export default app;
