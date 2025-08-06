import User from "../models/User.js";
import Product from "../models/Product.js";

export const toggleWishlist = async (req, res) => {
  try {
    console.log("Toggle wishlist called");
    const userId = req.userId;
    const { productId } = req.body;

    console.log("UserId:", userId);
    console.log("ProductId:", productId);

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
      user.wishlist.splice(index, 1);
    } else {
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
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

export const checkWishlistStatus = async (req, res) => {
  try {
    console.log("Check wishlist status called");
    const userId = req.userId;
    const { productId } = req.params;

    console.log("UserId:", userId);
    console.log("ProductId:", productId);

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
    console.log("Is in wishlist:", inWishlist);

    res.json({ success: true, inWishlist });
  } catch (error) {
    console.error("Check wishlist status error:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

export const getWishlist = async (req, res) => {
  try {
    console.log("=== GET WISHLIST CALLED ===");
    const userId = req.userId;
    console.log("User ID from auth middleware:", userId);

    if (!userId) {
      console.log("No userId found - authentication failed");
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    console.log("Finding user by ID:", userId);
    const user = await User.findById(userId);
    console.log("User found:", user ? "Yes" : "No");

    if (!user) {
      console.log("User not found in database");
      return res.status(404).json({ success: false, message: "User not found" });
    }

    console.log("User wishlist array:", user.wishlist);
    console.log("Wishlist length:", user.wishlist.length);

    // Try without populate first to see if basic query works
    console.log("Returning basic wishlist without populate...");
    res.json({ 
      success: true, 
      wishlist: user.wishlist,
      debug: {
        userId: userId,
        wishlistIds: user.wishlist,
        count: user.wishlist.length
      }
    });

  } catch (error) {
    console.error("=== GET WISHLIST ERROR ===");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Full error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error", 
      error: error.message,
      stack: error.stack 
    });
  }
};