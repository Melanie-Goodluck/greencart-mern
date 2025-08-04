import express from "express";
import { toggleWishlist, getWishlist } from "../controllers/wishlistController.js";
import authUser from "../middlewares/authUser.js";

const wishlistRouter = express.Router();

wishlistRouter.post("/toggle", authUser, toggleWishlist);
wishlistRouter.get("/", authUser , getWishlist);

export default wishlistRouter;
