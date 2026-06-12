const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authorization token is missing." });
    }

    const token = authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        return res.status(500).json({ message: "JWT secret is not configured." });
    }

    try {
        const decoded = jwt.verify(token, jwtSecret);

        if (!decoded || !decoded.id) {
            return res.status(401).json({ message: "Invalid token payload." });
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ message: "User not found or token invalid." });
        }

        req.user = { id: decoded.id };
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
    }
};

module.exports = authMiddleware;
