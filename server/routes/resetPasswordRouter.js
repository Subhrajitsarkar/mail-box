import { Router } from "express";
import { body } from "express-validator";
import { resetPassword } from "../controllers/resetPasswordController.js";

const router = Router();

router.post(
    "/reset-password",
    [
        body("email").trim().isEmail().withMessage("A valid email is required."),
        body("password").trim().isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
        body("confirmPassword").trim().custom((value, { req }) => value === req.body.password).withMessage("Passwords do not match.")
    ],
    resetPassword
);

export default router;