const express = require("express");
const { createProfile, getAllProfiles, updateProfile, deleteProfile } = require("../controller/Profile");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, createProfile);
router.get("/", authMiddleware, getAllProfiles);
router.put("/:profileId", authMiddleware, updateProfile);
router.delete("/:profileId", authMiddleware, deleteProfile);

module.exports = router;
