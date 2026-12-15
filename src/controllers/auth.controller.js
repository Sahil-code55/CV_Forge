const userModel = require("../models/user.model")

/**
 * @name registerUserController
   * @description Register a new user, expects username, email, and password in the request body.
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

    const newUser = new userModel({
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
        message:"User not found with this email"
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

module.exports = {registerUserController, loginUserController};