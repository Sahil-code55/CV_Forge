const userModel = require("../models/user.model")
bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("./blacklist.model");

/**
 * @name registerUserController
 * @description Register a new user, expects username, email, and      password in the request body.
 * @route POST /api/auth/register
 * @access Public
 */
async function registerUserController(req,res){
    const {username,email,password} = req.body;

    if(!username || !email || !password){
        return res.status(400).json({
            message:"Please provide all the required fields"
        });
    }
   const isUserAlreadyExist= await userModel.findOne({ 
    $or: [{ username }, { email }] });

    if(isUserAlreadyExist){
        return res.status(400).json({
            message:"User already exists with this username or email"
        });
    }

    const hash = await bcrypt.hash(password,10);

    const newUser = await userModel.create({
        username,
        email,
        password:hash
    });

    const token = jwt.sign(
        {id:newUser._id, username:newUser.username},
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    res.cookie("token", token);

    return res.status(201).json({
        message:"User registered successfully",
        user:{
            id:newUser._id,
            username:newUser.username,
            email:newUser.email
        }
    })

}
/**
 * @name loginUserController
 * @description Login a user, expects email and password in the request body.
 * @route POST /api/auth/login
 * @access Public
 */
async function loginUserController(req,res){

    const {email , password} = req.body;

    if(!email || !password){
        return res.status(400).json({
        message:"Please provide all the required fields"
        })
    }
    
    const user = await userModel.findOne({email});

    if(!user){
    return res.status(400).json({
        message:"Invalid email or password"
    })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if(!isPasswordValid){
        return res.status(400).json({
            message:"Invalid password"
        })
    } 
      const token = jwt.sign(
        {id:user._id, username:user.username},
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    res.cookie("token", token);

    return res.status(200).json({
        message:"User logged in successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    });

}
/**
 * @name logoutUserController
 * @description Logout a user, clears the token from the cookie and adds it to the blacklist.       
 * @route POST /api/auth/logout
 * @access Public
    */

async function logoutUserController(req,res){
//taking the token from the cookie
 const token = req.cookies.token;

 if(token){
    //adding the token to the blacklist
    await tokenBlacklistModel.create({token});
    //clearing the cookie
    res.clearCookie("token");
     
    return res.status(200).json({
        message:"User logged out successfully"
    })
 }
}


/**
 * @name getMeController
 * @description Get the current logged-in user's information, expects a valid token in the cookie.  
 * @route GET /api/auth/get-me
 * @access Private
 */


async function getMeController(req,res){
 const user = await userModel.findById(req.user.id);

 return res.status(200).json({
    message:"User details fetched successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }
 })

}

module.exports = {registerUserController, loginUserController,logoutUserController,getMeController};
  