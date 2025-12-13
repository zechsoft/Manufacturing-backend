import express from "express";
import { 
	getUserProfile, 
	updateUserProfile, 
	updateProfileImage,
	getUserStats,
	changePassword
} from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// All routes require authentication
router.get("/profile", verifyToken, getUserProfile);
router.put("/profile", verifyToken, updateUserProfile);
router.put("/profile/image", verifyToken, updateProfileImage);
router.get("/profile/stats", verifyToken, getUserStats);
router.put("/profile/change-password", verifyToken, changePassword);

export default router;