import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Order from "../models/Order.js";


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

// controllers/userController.js
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId); // ✅ Fetch actual user document

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, email, password } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;

    if (password) {
      const bcrypt = await import('bcryptjs');
      user.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all addresses
export const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add new address
export const addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const newAddress = { id: req.body.id, ...req.body }; // id comes from frontend
    user.addresses.push(newAddress);
    await user.save();
    res.json({ success: true, message: "Address added", addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Edit address
export const updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const addressIndex = user.addresses.findIndex(a => a.id === req.params.id);
    if (addressIndex === -1) return res.status(404).json({ success: false, message: "Address not found" });

    user.addresses[addressIndex] = { ...user.addresses[addressIndex], ...req.body };
    await user.save();
    res.json({ success: true, message: "Address updated", addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete address
export const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.addresses = user.addresses.filter(a => a.id !== req.params.id);
    await user.save();
    res.json({ success: true, message: "Address deleted", addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserSavedAddresses = async (req, res) => {
  try {
    const userId = req.userId;
    const orders = await Order.find({ userId }).select("address");

    const addresses = orders
      .map((order) => order.address)
      .filter(
        (addr) =>
          typeof addr === "object" &&
          addr?.street &&
          addr?.city &&
          addr?.state
      )
      .reduce((acc, curr) => {
        const exists = acc.some(
          (a) =>
            a.street === curr.street &&
            a.city === curr.city &&
            a.state === curr.state &&
            a.zip === curr.zip
        );
        if (!exists) acc.push(curr);
        return acc;
      }, []);

    res.status(200).json({ success: true, addresses });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching saved addresses" });
  }
};
