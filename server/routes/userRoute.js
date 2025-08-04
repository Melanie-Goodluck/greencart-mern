import express from 'express';
import { getUserProfile, isAuth, login, logout, register, updateAddresses, updateUserProfile } from '../controllers/userController.js';
import authUser from '../middlewares/authUser.js';
import { upload } from '../middlewares/upload.middleware.js';
import User from '../models/User.js';

const userRouter = express.Router();

userRouter.post('/register', register)
userRouter.post('/login', login)
userRouter.get('/is-auth', authUser , isAuth)
userRouter.post('/logout', authUser, logout)
userRouter.put("/addresses", updateAddresses);
userRouter.get("/profile", authUser, getUserProfile);
userRouter.put("/profile", authUser, updateUserProfile);// userRouter.put("/addresses", authUser, updateAddresses);


userRouter.post("/avatar", upload.single("avatar"), async (req, res) => {
  const user = await User.findById(req.userId); // from auth middleware
  user.avatar = `/uploads/${req.file.filename}`;
  await user.save();
  res.json({ success: true, avatar: user.avatar });
});

export default userRouter;