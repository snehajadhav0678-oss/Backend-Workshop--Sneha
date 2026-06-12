const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required." });
        }

        if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ message: "Name, email, and password must be strings." });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (trimmedName === "" || normalizedEmail === "" || password.length < 6) {
            return res.status(400).json({ message: "Please provide valid registration details." });
        }

        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({ message: "User already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: trimmedName,
            email: normalizedEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "User registered successfully.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error during registration." });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ message: "Email and password must be strings." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            return res.status(500).json({ message: "JWT secret is not configured." });
        }

        const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: "24h" });
        user.token = token;
        await user.save();

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error during login." });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const allowedFields = ["name", "email", "password"];
        const updateData = {};
        const validationErrors = [];
        const invalidFields = [];

        Object.keys(req.body).forEach((field) => {
            if (!allowedFields.includes(field)) {
                invalidFields.push(field);
            }
        });

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Validation failed.",
                errors: `Invalid field(s): ${invalidFields.join(", ")}`
            });
        }

        const providedFields = Object.keys(req.body);

        if (providedFields.length === 0) {
            return res.status(400).json({ message: "At least one field is required for update." });
        }

        providedFields.forEach((field) => {
            const value = req.body[field];

            if (field === "name") {
                if (typeof value !== "string" || value.trim() === "") {
                    validationErrors.push("name must be a non-empty string.");
                } else {
                    updateData.name = value.trim();
                }
            }

            if (field === "email") {
                if (typeof value !== "string" || !/^\S+@\S+\.\S+$/.test(value.trim())) {
                    validationErrors.push("email must be a valid email address.");
                } else {
                    updateData.email = value.trim().toLowerCase();
                }
            }

            if (field === "password") {
                if (typeof value !== "string" || value.length < 6) {
                    validationErrors.push("password must be at least 6 characters long.");
                } else {
                    updateData.password = bcrypt.hashSync(value, 10);
                }
            }
        });

        if (validationErrors.length > 0) {
            return res.status(400).json({ message: "Validation failed.", errors: validationErrors });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        Object.assign(user, updateData);
        await user.save();

        return res.status(200).json({
            message: "User updated successfully.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email already exists." });
        }

        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid user id format." });
        }

        console.error(error);
        return res.status(500).json({ message: "Server error while updating user.", error: error.message });
    }
};

module.exports = { registerUser, loginUser, updateUserProfile };