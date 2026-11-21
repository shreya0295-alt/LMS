export const allowRoles=(req,res,next)=>{
        if(req.user.role !== "faculty" && req.user.role !=="admin"){
            return res.status(403).json({
                message:"You are not allowed"
            });
        }
        next();
    };
