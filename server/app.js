import express from "express";
import cors from "cors";
import signupRouter from "./routes/signupRouter.js";
import loginRouter from "./routes/loginRouter.js";
import resetPasswordRouter from "./routes/resetPasswordRouter.js";
import mailRouter from "./routes/mailRouter.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", signupRouter);
app.use("/api", loginRouter);
app.use("/api", resetPasswordRouter);
app.use("/api", mailRouter);

app.use(errorHandler);

export default app;
