
import User from "../models/user.model.js";
export const checkRole = (allowedRoles) => {
    return async(req, res, next) => {
        try {
            const userRole = await User.findOne({ _id: req.userId }).select("role");
            console.log("User role:", userRole.role);
            console.log("Allowed roles:", allowedRoles);
            if (!allowedRoles.includes(userRole.role)) {
                return res.status(403).json({ 
                    success: false, 
                    message: "You don't have permission to access this resource" 
                });
            }
            
            next();
        } catch (error) {
            res.status(403).json({ 
                success: false, 
                message: "Authorization failed" 
            });
        }
    };
};
