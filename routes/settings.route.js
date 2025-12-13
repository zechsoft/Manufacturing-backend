import express from "express";
import {
	getSettings,
	updateGeneralSettings,
	updateNotificationSettings,
	updateSecuritySettings,
	changePassword,
} from "../controllers/settings.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// All routes require authentication
router.get("/", verifyToken, getSettings);
router.put("/general", verifyToken, updateGeneralSettings);
router.put("/notifications", verifyToken, updateNotificationSettings);
router.put("/security", verifyToken, updateSecuritySettings);
router.put("/change-password", verifyToken, changePassword);

export default router;