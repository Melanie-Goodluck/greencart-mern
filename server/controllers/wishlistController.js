import User from "../models/User.js";
import Product from "../models/Product.js";

export const toggleWishlist = async (req, res) => {
  try {
    const userId = req.userId; // from auth middleware
    const { productId } = req.body;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is required" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const index = user.wishlist.indexOf(productId);

    if (index > -1) {
      // Product already in wishlist, remove it
      user.wishlist.splice(index, 1);
    } else {
      // Add to wishlist
      user.wishlist.push(productId);
    }

    await user.save();

    res.json({
      success: true,
      message: index > -1 ? "Removed from wishlist" : "Added to wishlist",
      wishlist: user.wishlist,
      inWishlist: index === -1,
    });

  } catch (error) {
    console.error("Toggle wishlist error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const checkWishlistStatus = async (req, res) => {
  try {
    const userId = req.userId; // from auth middleware
    const { productId } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is required" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const inWishlist = user.wishlist.includes(productId);

    res.json({ success: true, inWishlist });
  } catch (error) {
    console.error("Check wishlist status error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const userId = req.userId; // from auth middleware

    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    console.log("Fetching wishlist for user:", userId); // Debug log

    const user = await User.findById(userId).populate({
      path: "wishlist",
      model: "Product" // Make sure this matches your Product model name exactly
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    console.log("User wishlist:", user.wishlist); // Debug log

    res.json({ success: true, wishlist: user.wishlist || [] });
  } catch (error) {
    console.error("Get wishlist error:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};