import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const dataDirectory = path.join(process.cwd(), "data");
const usersFile = path.join(dataDirectory, "users.json");

fs.mkdirSync(dataDirectory, { recursive: true });

const loadUsers = () => {
    try {
        return new Map(Object.entries(JSON.parse(fs.readFileSync(usersFile, "utf8"))));
    } catch {
        return new Map();
    }
};

const users = loadUsers();
const SECRET_KEY = "your-secret-key-change-this";

const saveUsers = () => {
    fs.writeFileSync(usersFile, JSON.stringify(Object.fromEntries(users), null, 2));
};

export const findUserByEmail = (email) => {
    if (!email) {
        return null;
    }
    return users.get(email.trim().toLowerCase()) || null;
};

export const createUser = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = {
        id: crypto.randomUUID(),
        email: normalizedEmail,
        password,
        createdAt: new Date().toISOString()
    };
    users.set(normalizedEmail, user);
    saveUsers();
    return user;
};

export const verifyPassword = (storedPassword, providedPassword) => {
    return storedPassword === providedPassword;
};

export const updatePassword = (email, password) => {
    const user = findUserByEmail(email);
    if (!user) {
        return null;
    }
    user.password = password;
    saveUsers();
    return user;
};

export const getSecretKey = () => SECRET_KEY;