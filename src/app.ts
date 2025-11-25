import express from "express";
import cors from "cors";
import morgan from "morgan";
import  linkRouter  from "./routes/linkRouter/routes";
import  healthRouter  from "./routes/health.routes";
import  redirectRouter  from "./routes/redirect.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/healthz", healthRouter);
app.use("/api/links", linkRouter);
app.use("/", redirectRouter);

export default app;
