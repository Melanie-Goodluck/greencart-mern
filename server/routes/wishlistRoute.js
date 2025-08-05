import express from "express";
import { toggleWishlist, getWishlist, checkWishlistStatus, removeFromWishlist, checkWishlist } from "../controllers/wishlistController.js";
import authUser from "../middlewares/authUser.js";

const wishlistRouter = express.Router();

wishlistRouter.post("/toggle", authUser, toggleWishlist);
wishlistRouter.get("/wishlist", authUser , getWishlist);
wishlistRouter.get('/check/:productId', authUser, checkWishlist);
wishlistRouter.delete('/wishlist/:productId', authUser, removeFromWishlist);


export default wishlistRouter;
