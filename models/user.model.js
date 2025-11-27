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
		role:{
			type: String,
			enum: ["user", "admin", "planning","production","quality","material","engineer", "purchase", "logistics"],
			default: "user"
		}
	},
	{ timestamps: true }
);
const User = mongoose.model("User", userSchema);
export default User;
