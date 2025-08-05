import User from "../models/User.js";
import Product from "../models/Product.js";

export const toggleWishlist = async (req, res) => {
  try {
    const userId = req.userId;
 // from auth middleware
    const { productId } = req.body;

    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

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
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ✅ Add this to your wishlist.controller.js
export const checkWishlistStatus = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const { productId } = req.params;
    const inWishlist = user.wishlist.includes(productId);

    res.json({ success: true, inWishlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("wishlist");

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE /api/user/wishlist/:productId
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.userId);
    user.wishlist = user.wishlist.filter(
      (item) => item.toString() !== productId
    );

    await user.save();

    res.json({ success: true, message: 'Item removed from wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/wishlist/check/:productId
export const checkWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const productId = req.params.productId;

    const isWishlisted = await Wishlist.findOne({ user: userId, product: productId });

    res.status(200).json({ inWishlist: !!isWishlisted });
  } catch (err) {
    res.status(500).json({ message: "Server error while checking wishlist" });
  }
};


