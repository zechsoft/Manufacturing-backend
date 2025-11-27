import Plan from "../../models/plan.model.js";


// Create a new plan
export const createPlan = async (req, res) => {
  try {
    const {
      machineType,
      rawMaterials,
      manPower,
      partNumber,
      timeDuration,
      tooling,
      machineAvailability,
      shiftTimings
    } = req.body;

    if (!machineType || !partNumber) {
      return res.status(400).json({ success: false, message: "machineType and partNumber are required" });
    }

    const plan = new Plan({
      machineType,
      rawMaterials,
      manPower,
      partNumber,
      timeDuration,
      tooling,
      machineAvailability,
      shiftTimings,
      createdBy: req.userId || null
    });

    await plan.save();
    res.status(201).json({ success: true, plan });
  } catch (error) {
    console.error("createPlan error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all plans (support optional search/status query)
export const getPlans = async (req, res) => {
  try {
    const { q, status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (q) {
      // search partNumber or machineType or rawMaterials (simple)
      filter.$or = [
        { partNumber: { $regex: q, $options: "i" } },
        { machineType: { $regex: q, $options: "i" } },
        { rawMaterials: { $regex: q, $options: "i" } }
      ];
    }
    const plans = await Plan.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, plans });
  } catch (error) {
    console.error("getPlans error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch plans" });
  }
};

export const getPlanById = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
    res.json({ success: true, plan });
  } catch (error) {
    console.error("getPlanById error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updatePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

    Object.assign(plan, req.body);
    await plan.save();
    res.json({ success: true, plan });
  } catch (error) {
    console.error("updatePlan error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
    await plan.deleteOne();
    res.json({ success: true, message: "Plan deleted" });
  } catch (error) {
    console.error("deletePlan error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
