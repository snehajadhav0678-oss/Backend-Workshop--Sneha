const express = require("express");
const { getHelloWorld } = require("../controller/helloworldController");
const { updateUserProfile } = require("../controller/authController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/hello", getHelloWorld);
router.put("/user/update", authMiddleware, updateUserProfile);

module.exports = router;
