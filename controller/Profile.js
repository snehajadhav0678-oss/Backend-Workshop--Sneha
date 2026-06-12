const Profile = require("../models/profile");

const createProfile = async (req, res) => {
    try {
        const { name, rollNumber, class: className, department, teacher, phoneNumber } = req.body;

        if (!name || !rollNumber || !className || !department || !teacher || !phoneNumber) {
            return res.status(400).json({
                message: "All profile fields are required.",
                data: null
            });
        }

        if (
            typeof name !== "string" || name.trim() === "" ||
            typeof rollNumber !== "string" || rollNumber.trim() === "" ||
            typeof className !== "string" || className.trim() === "" ||
            typeof department !== "string" || department.trim() === "" ||
            typeof teacher !== "string" || teacher.trim() === "" ||
            typeof phoneNumber !== "string" || phoneNumber.trim() === ""
        ) {
            return res.status(400).json({
                message: "All profile fields must be non-empty strings.",
                data: null
            });
        }

        const profile = await Profile.create({
            user: req.user.id,
            name: name.trim(),
            rollNumber: rollNumber.trim(),
            class: className.trim(),
            department: department.trim(),
            teacher: teacher.trim(),
            phoneNumber: phoneNumber.trim()
        });

        return res.status(201).json({
            message: "Profile created successfully.",
            data: profile
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Server error while creating profile.",
            data: null
        });
    }
};

const getAllProfiles = async (req, res) => {
    try {
        const profiles = await Profile.find({ user: req.user.id }).sort({ createdAt: -1 });

        if (!profiles || profiles.length === 0) {
            return res.status(200).json({
                message: "No profile data found.",
                data: []
            });
        }

        return res.status(200).json({
            message: "Profiles fetched successfully.",
            data: profiles
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Server error while fetching profiles.",
            data: null
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { profileId } = req.params;
        const { name, rollNumber, class: className, department, teacher, phoneNumber } = req.body;

        if (!profileId) {
            return res.status(400).json({ message: "Profile ID is required.", data: null });
        }

        const updateData = {};
        const allowedFields = ["name", "rollNumber", "class", "department", "teacher", "phoneNumber"];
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

        if (name !== undefined) {
            if (typeof name !== "string" || name.trim() === "") {
                return res.status(400).json({ message: "Name must be a non-empty string.", data: null });
            }
            updateData.name = name.trim();
        }

        if (rollNumber !== undefined) {
            if (typeof rollNumber !== "string" || rollNumber.trim() === "") {
                return res.status(400).json({ message: "Roll number must be a non-empty string.", data: null });
            }
            updateData.rollNumber = rollNumber.trim();
        }

        if (className !== undefined) {
            if (typeof className !== "string" || className.trim() === "") {
                return res.status(400).json({ message: "Class must be a non-empty string.", data: null });
            }
            updateData.class = className.trim();
        }

        if (department !== undefined) {
            if (typeof department !== "string" || department.trim() === "") {
                return res.status(400).json({ message: "Department must be a non-empty string.", data: null });
            }
            updateData.department = department.trim();
        }

        if (teacher !== undefined) {
            if (typeof teacher !== "string" || teacher.trim() === "") {
                return res.status(400).json({ message: "Teacher must be a non-empty string.", data: null });
            }
            updateData.teacher = teacher.trim();
        }

        if (phoneNumber !== undefined) {
            if (typeof phoneNumber !== "string" || phoneNumber.trim() === "") {
                return res.status(400).json({ message: "Phone number must be a non-empty string.", data: null });
            }
            updateData.phoneNumber = phoneNumber.trim();
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: "At least one valid field is required for update.", data: null });
        }

        const profile = await Profile.findOne({ _id: profileId, user: req.user.id });

        if (!profile) {
            const availableProfiles = await Profile.find({ user: req.user.id }).select("_id name");
            return res.status(404).json({
                message: "Profile not found.",
                data: null,
                availableProfiles
            });
        }

        Object.assign(profile, updateData);
        await profile.save();

        return res.status(200).json({
            message: "Profile updated successfully.",
            data: profile
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid profile ID format.", data: null });
        }

        console.error(error);
        return res.status(500).json({
            message: "Server error while updating profile.",
            data: null,
            error: error.message
        });
    }
};

const deleteProfile = async (req, res) => {
    try {
        const { profileId } = req.params;

        if (!profileId) {
            return res.status(400).json({ message: "Profile ID is required.", data: null });
        }

        const profile = await Profile.findOneAndDelete({
            _id: profileId,
            user: req.user.id
        });

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
                data: null
            });
        }

        return res.status(200).json({
            message: "Profile deleted successfully.",
            data: null
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid profile ID format.", data: null });
        }

        console.error(error);
        return res.status(500).json({
            message: "Server error while deleting profile.",
            data: null
        });
    }
};

module.exports = { createProfile, getAllProfiles, updateProfile, deleteProfile };
