import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    machineType: { type: String, required: true },
    rawMaterials: { type: String, default: "" },
    manPower: { type: Number, default: 0 },
    partNumber: { type: String, required: true },
    timeDuration: { type: String, default: "" }, // free text for now
    tooling: { type: String, default: "" },
    machineAvailability: { type: String, default: "" },
    shiftTimings: { type: String, default: "" },
    status: { type: String, enum: ["planned", "in_progress", "completed", "blocked"], default: "planned" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

export const Plan = mongoose.model("Plan", planSchema);
export default Plan;
