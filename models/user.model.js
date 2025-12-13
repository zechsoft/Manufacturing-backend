import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
	{
		email: {
			type: String,
			required: true,
			unique: true,
		},
		password: {
			type: String,
			required: true,
		},
		name: {
			type: String,
			required: true,
		},
		lastLogin: {
			type: Date,
			default: Date.now,
		},
		role: {
			type: String,
			enum: ["user", "admin", "planning", "production", "quality", "material", "engineer", "purchase", "logistics"],
			default: "user"
		},
		// Profile fields
		phone: {
			type: String,
			default: ""
		},
		companyName: {
			type: String,
			default: ""
		},
		department: {
			type: String,
			default: ""
		},
		location: {
			type: String,
			default: ""
		},
		bio: {
			type: String,
			default: "",
			maxlength: 500
		},
		profileImage: {
			type: String,
			default: ""
		}
	},
	{ timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;