import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";

// Get user profile
export const getUserProfile = async (req, res) => {
	try {
		const user = await User.findById(req.userId).select("-password");
		
		if (!user) {
			return res.status(404).json({ 
				success: false, 
				message: "User not found" 
			});
		}

		res.status(200).json({
			success: true,
			user: {
				_id: user._id,
				name: user.name,
				email: user.email,
				phone: user.phone || "",
				role: user.role,
				companyName: user.companyName || "",
				department: user.department || "",
				location: user.location || "",
				bio: user.bio || "",
				profileImage: user.profileImage || "",
				joinedDate: user.createdAt,
				lastLogin: user.lastLogin,
			}
		});
	} catch (error) {
		console.log("Error in getUserProfile:", error);
		res.status(500).json({ 
			success: false, 
			message: "Error fetching profile" 
		});
	}
};

// Update user profile
export const updateUserProfile = async (req, res) => {
	try {
		const { name, phone, companyName, department, location, bio } = req.body;

		const user = await User.findById(req.userId);

		if (!user) {
			return res.status(404).json({ 
				success: false, 
				message: "User not found" 
			});
		}

		// Update only allowed fields
		if (name) user.name = name;
		if (phone) user.phone = phone;
		if (companyName) user.companyName = companyName;
		if (department) user.department = department;
		if (location) user.location = location;
		if (bio !== undefined) user.bio = bio;

		await user.save();

		res.status(200).json({
			success: true,
			message: "Profile updated successfully",
			user: {
				_id: user._id,
				name: user.name,
				email: user.email,
				phone: user.phone,
				role: user.role,
				companyName: user.companyName,
				department: user.department,
				location: user.location,
				bio: user.bio,
				profileImage: user.profileImage,
				joinedDate: user.createdAt,
				lastLogin: user.lastLogin,
			}
		});
	} catch (error) {
		console.log("Error in updateUserProfile:", error);
		res.status(500).json({ 
			success: false, 
			message: "Error updating profile" 
		});
	}
};

// Update profile image
export const updateProfileImage = async (req, res) => {
	try {
		const { profileImage } = req.body;

		if (!profileImage) {
			return res.status(400).json({ 
				success: false, 
				message: "Profile image is required" 
			});
		}

		const user = await User.findById(req.userId);

		if (!user) {
			return res.status(404).json({ 
				success: false, 
				message: "User not found" 
			});
		}

		user.profileImage = profileImage;
		await user.save();

		res.status(200).json({
			success: true,
			message: "Profile image updated successfully",
			profileImage: user.profileImage
		});
	} catch (error) {
		console.log("Error in updateProfileImage:", error);
		res.status(500).json({ 
			success: false, 
			message: "Error updating profile image" 
		});
	}
};

// Get user activity stats
export const getUserStats = async (req, res) => {
	try {
		// TODO: Replace with actual data from your orders/projects collections
		// This is a placeholder implementation
		const stats = {
			ordersManaged: 42,
			activeProjects: 8,
			completionRate: 95
		};

		res.status(200).json({
			success: true,
			stats
		});
	} catch (error) {
		console.log("Error in getUserStats:", error);
		res.status(500).json({ 
			success: false, 
			message: "Error fetching user statistics" 
		});
	}
};

// Change password
export const changePassword = async (req, res) => {
	try {
		const { currentPassword, newPassword } = req.body;

		if (!currentPassword || !newPassword) {
			return res.status(400).json({ 
				success: false, 
				message: "Current password and new password are required" 
			});
		}

		if (newPassword.length < 6) {
			return res.status(400).json({ 
				success: false, 
				message: "Password must be at least 6 characters" 
			});
		}

		const user = await User.findById(req.userId);

		if (!user) {
			return res.status(404).json({ 
				success: false, 
				message: "User not found" 
			});
		}

		// Verify current password
		const isPasswordValid = await bcryptjs.compare(currentPassword, user.password);
		
		if (!isPasswordValid) {
			return res.status(400).json({ 
				success: false, 
				message: "Current password is incorrect" 
			});
		}

		// Hash new password
		const hashedPassword = await bcryptjs.hash(newPassword, 10);
		user.password = hashedPassword;
		await user.save();

		res.status(200).json({
			success: true,
			message: "Password changed successfully"
		});
	} catch (error) {
		console.log("Error in changePassword:", error);
		res.status(500).json({ 
			success: false, 
			message: "Error changing password" 
		});
	}
};