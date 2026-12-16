import { validationResult } from "express-validator";
import { findUserByEmail, updatePassword } from "../models/userModel.js";

export const resetPassword = (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array().map((error) => error.msg).join(" ") });
    }

    const { email, password } = req.body;
    if (!findUserByEmail(email)) {
        return res.status(404).json({ message: "No account was found with that email." });
    }

    updatePassword(email, password);
    return res.status(200).json({ message: "Password reset successful." });
};