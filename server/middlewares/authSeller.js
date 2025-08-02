import jwt from 'jsonwebtoken';
import Seller from '../models/Seller.js';

const authSeller = async (req, res, next) => {
  try {
    const token = req.cookies.sellerToken;
    if (!token) return res.status(401).json({ success: false, message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.seller = await Seller.findById(decoded.id).select("-password");
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

export default authSeller;
