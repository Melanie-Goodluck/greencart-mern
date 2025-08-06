import express from "express";
import { toggleWishlist, getWishlist, checkWishlistStatus } from "../controllers/wishlistController.js";
import authUser from "../middlewares/authUser.js";

const wishlistRouter = express.Router();

wishlistRouter.post("/toggle", authUser, toggleWishlist);
wishlistRouter.get("/", authUser , getWishlist);
wishlistRouter.get('/check/:productId', authUser, checkWishlistStatus);


export default wishlistRouter;
