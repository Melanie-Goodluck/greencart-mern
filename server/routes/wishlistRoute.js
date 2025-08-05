import express from "express";
import { toggleWishlist, getWishlist, checkWishlistStatus, removeFromWishlist } from "../controllers/wishlistController.js";
import authUser from "../middlewares/authUser.js";

const wishlistRouter = express.Router();

wishlistRouter.post("/wishlist/toggle", authUser, toggleWishlist);
wishlistRouter.get("/wishlist", authUser, getWishlist);
wishlistRouter.get('/wishlist/check/:productId', authUser, checkWishlistStatus);
wishlistRouter.delete('/wishlist/:productId', authUser, removeFromWishlist);


export default wishlistRouter;
