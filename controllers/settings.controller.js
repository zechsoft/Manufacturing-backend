import Settings from "../models/settings.model.js";
import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";

// Get user settings
export const getSettings = async (req, res) => {
	try {
		let settings = await Settings.findOne({ userId: req.userId });

		// If settings don't exist, create default settings
		if (!settings) {
			settings = await Settings.create({
				userId: req.userId,
				general: {
					companyName: "",
					timezone: "Asia/Kolkata",
					dateFormat: "DD/MM/YYYY",
					currency: "INR",
				},
				notifications: {
					emailNotifications: true,
					orderUpdates: true,
					productionAlerts: true,
					qualityReports: false,
					weeklyDigest: true,
					smsNotifications: false,
				},
				security: {
					twoFactorAuth: false,
					sessionTimeout: "30",
				},
			});
		}

		res.status(200).json({
			success: true,
			settings: {
				general: settings.general,
				notifications: settings.notifications,
				security: {
					twoFactorAuth: settings.security.twoFactorAuth,
					sessionTimeout: settings.security.sessionTimeout,
				},
			},
		});
	} catch (error) {
		console.log("Error in getSettings:", error);
		res.status(500).json({
			success: false,
			message: "Error fetching settings",
		});
	}
};

// Update general settings
export const updateGeneralSettings = async (req, res) => {
	try {
		const { companyName, timezone, dateFormat, currency } = req.body;

		let settings = await Settings.findOne({ userId: req.userId });

		if (!settings) {
			settings = await Settings.create({ userId: req.userId });
		}

		// Update only provided fields
		if (companyName !== undefined) settings.general.companyName = companyName;
		if (timezone !== undefined) settings.general.timezone = timezone;
		if (dateFormat !== undefined) settings.general.dateFormat = dateFormat;
		if (currency !== undefined) settings.general.currency = currency;

		await settings.save();

		res.status(200).json({
			success: true,
			message: "General settings updated successfully",
			settings: settings.general,
		});
	} catch (error) {
		console.log("Error in updateGeneralSettings:", error);
		res.status(500).json({
			success: false,
			message: "Error updating general settings",
		});
	}
};

// Update notification settings
export const updateNotificationSettings = async (req, res) => {
	try {
		const {
			emailNotifications,
			orderUpdates,
			productionAlerts,
			qualityReports,
			weeklyDigest,
			smsNotifications,
		} = req.body;

		let settings = await Settings.findOne({ userId: req.userId });

		if (!settings) {
			settings = await Settings.create({ userId: req.userId });
		}

		// Update only provided fields
		if (emailNotifications !== undefined)
			settings.notifications.emailNotifications = emailNotifications;
		if (orderUpdates !== undefined)
			settings.notifications.orderUpdates = orderUpdates;
		if (productionAlerts !== undefined)
			settings.notifications.productionAlerts = productionAlerts;
		if (qualityReports !== undefined)
			settings.notifications.qualityReports = qualityReports;
		if (weeklyDigest !== undefined)
			settings.notifications.weeklyDigest = weeklyDigest;
		if (smsNotifications !== undefined)
			settings.notifications.smsNotifications = smsNotifications;

		await settings.save();

		res.status(200).json({
			success: true,
			message: "Notification settings updated successfully",
			settings: settings.notifications,
		});
	} catch (error) {
		console.log("Error in updateNotificationSettings:", error);
		res.status(500).json({
			success: false,
			message: "Error updating notification settings",
		});
	}
};

// Update security settings (2FA and session timeout)
export const updateSecuritySettings = async (req, res) => {
	try {
		const { twoFactorAuth, sessionTimeout } = req.body;

		let settings = await Settings.findOne({ userId: req.userId });

		if (!settings) {
			settings = await Settings.create({ userId: req.userId });
		}

		// Update only provided fields
		if (twoFactorAuth !== undefined)
			settings.security.twoFactorAuth = twoFactorAuth;
		if (sessionTimeout !== undefined)
			settings.security.sessionTimeout = sessionTimeout;

		await settings.save();

		res.status(200).json({
			success: true,
			message: "Security settings updated successfully",
			settings: {
				twoFactorAuth: settings.security.twoFactorAuth,
				sessionTimeout: settings.security.sessionTimeout,
			},
		});
	} catch (error) {
		console.log("Error in updateSecuritySettings:", error);
		res.status(500).json({
			success: false,
			message: "Error updating security settings",
		});
	}
};

// Change password
export const changePassword = async (req, res) => {
	try {
		const { currentPassword, newPassword, confirmPassword } = req.body;

		// Validation
		if (!currentPassword || !newPassword || !confirmPassword) {
			return res.status(400).json({
				success: false,
				message: "All password fields are required",
			});
		}

		if (newPassword !== confirmPassword) {
			return res.status(400).json({
				success: false,
				message: "New passwords do not match",
			});
		}

		if (newPassword.length < 6) {
			return res.status(400).json({
				success: false,
				message: "Password must be at least 6 characters long",
			});
		}

		// Get user
		const user = await User.findById(req.userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Verify current password
		const isPasswordValid = await bcryptjs.compare(
			currentPassword,
			user.password
		);

		if (!isPasswordValid) {
			return res.status(400).json({
				success: false,
				message: "Current password is incorrect",
			});
		}

		// Hash new password
		const hashedPassword = await bcryptjs.hash(newPassword, 10);
		user.password = hashedPassword;
		await user.save();

		res.status(200).json({
			success: true,
			message: "Password changed successfully",
		});
	} catch (error) {
		console.log("Error in changePassword:", error);
		res.status(500).json({
			success: false,
			message: "Error changing password",
		});
	}
};