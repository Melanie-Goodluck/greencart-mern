import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';


// Register a new user : /api/user/register
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.json({success: false, message: "All fields are required" });
        }
        const existingUser = await User.findOne({email})
        if (existingUser) 
            return res.json({success: false, message: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        }); 

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});

        res.cookie('token', token, {
            httpOnly: true, // prevents javascript from accessing the cookie
            secure: process.env.NODE_ENV === 'production', // use secure cookies in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // CSRF protection
            maxAge: 7 * 24 * 60 * 60 * 1000 // cookie expiration time in millisecond (7 days)
        })

        return res.json({
            success: true,
            // message: "User registered successfully",
            user: {
                email: user.email,
                name: user.name
            }
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message});
    }
}

// Login a user : /api/user/login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.json({success: false, message: "All fields are required" });
        }

        const user = await User.findOne({email});
        if (!user) {
            return res.json({success: false, message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) 
            return res.json({success: false, message: "Invalid email or password" });

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({
            success: true,
            // message: "User logged in successfully",
            user: {
                email: user.email,
                name: user.name
            }
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message});
    }
}

// Check Auth : /api/user/is-auth
export const isAuth = async (req, res) => {
    try {
        // const { userId } = req.body;
        const user = await User.findById(req.userId).select('-password')
        return res.json({
            success: true,
            user
        })
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}

// Logout a user : /api/user/logout
export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
        });
        return res.json({ success: true, message: "User logged out successfully" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}

export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.userId).populate("wishlist");
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  res.json({
    success: true,
    user: {
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      wishlist: user.wishlist,
      addresses: user.addresses,
    }
  });
};

export const updateUserProfile = async (req, res) => {
  const { name, password } = req.body;
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  if (name) user.name = name;
  if (password) user.password = password; // hash in middleware/model

  await user.save();
  res.json({ success: true, message: "Profile updated successfully" });
};

export const updateAddresses = async (req, res) => {
  const { addresses } = req.body;

  const user = await User.findById(req.userId);
  user.addresses = addresses;

  await user.save();
  res.json({ success: true, message: "Addresses updated" });
};

