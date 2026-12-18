const jwt = require("jsonwebtoken");

// in this middleware we will check if the user is authenticated or not by checking the token in the cookie and verifying it
// in middleware there is a next() function which we need to call if the user is authenticated so that the request can proceed to the next middleware or controller. 
 async function authUserMiddleware(req,res,next){
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({
            message:"Token not found, please login to access this resource"
        });
    }

    const isTokenBlacklisted = await tokenBlacklistModel.findOne({token});

    if(isTokenBlacklisted){
        return res.status(401).json({
            message:"Token is Invalid"
        });
    }
    // if we find the token then we will verify it using jwt.verify() method and if the token is valid then we will attach the user data to the request object and call the next() function to proceed to the next middleware or controller.

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }catch(err){
        return res.status(401).json({
            message:"Invalid token, please login to access this resource"
        });
    }

}

module.exports = authUserMiddleware;