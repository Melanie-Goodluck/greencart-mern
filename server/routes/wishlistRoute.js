import express from "express";
import { toggleWishlist, getWishlist } from "../controllers/wishlistController.js";
import authUser from "../middleware/authUser.js";

const wishlistRouter = express.Router();

router.post("/toggle", authUser, toggleWishlist);
router.get("/", authUser , getWishlist);

export default wishlistRouter;
