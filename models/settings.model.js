import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			unique: true,
		},
		// General Settings
		general: {
			companyName: {
				type: String,
				default: "",
			},
			timezone: {
				type: String,
				default: "Asia/Kolkata",
			},
			dateFormat: {
				type: String,
				enum: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
				default: "DD/MM/YYYY",
			},
			currency: {
				type: String,
				enum: ["INR", "USD", "EUR", "GBP"],
				default: "INR",
			},
		},
		// Notification Settings
		notifications: {
			emailNotifications: {
				type: Boolean,
				default: true,
			},
			orderUpdates: {
				type: Boolean,
				default: true,
			},
			productionAlerts: {
				type: Boolean,
				default: true,
			},
			qualityReports: {
				type: Boolean,
				default: false,
			},
			weeklyDigest: {
				type: Boolean,
				default: true,
			},
			smsNotifications: {
				type: Boolean,
				default: false,
			},
		},
		// Security Settings
		security: {
			twoFactorAuth: {
				type: Boolean,
				default: false,
			},
			sessionTimeout: {
				type: String,
				enum: ["15", "30", "60", "120"],
				default: "30",
			},
		},
	},
	{ timestamps: true }
);

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;