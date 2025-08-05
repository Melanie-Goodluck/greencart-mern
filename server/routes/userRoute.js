import express from 'express';
import { addAddress, deleteAddress, getAddresses, getUserProfile, getUserSavedAddresses, isAuth, login, logout, register, updateAddress, updateUserProfile } from '../controllers/userController.js';
import authUser from '../middlewares/authUser.js';

const userRouter = express.Router();

userRouter.post('/register', register)
userRouter.post('/login', login)
userRouter.get('/is-auth', authUser , isAuth)
userRouter.post('/logout', authUser, logout)
userRouter.get('/profile', authUser, getUserProfile);
userRouter.put('/profile', authUser, updateUserProfile);
userRouter.get("/addresses", authUser, getAddresses);
userRouter.post("/addresses", authUser, addAddress);
userRouter.put("/addresses/:id", authUser, updateAddress);
userRouter.delete("/addresses/:id", authUser, deleteAddress);
userRouter.get("/saved-addresses", authUser, getUserSavedAddresses);


export default userRouter;