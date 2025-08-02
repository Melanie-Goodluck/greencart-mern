import express from 'express';
import { isSellerAuth, registerSeller, sellerLogin, sellerLogout } from '../controllers/sellerController.js';
import authSeller from '../middlewares/authSeller.js';

const sellerRouter = express.Router();

sellerRouter.post('/login', sellerLogin);
sellerRouter.post('/register', registerSeller); // POST /api/seller/register
sellerRouter.get('/is-auth',authSeller, isSellerAuth);
sellerRouter.post('/logout', sellerLogout);

export default sellerRouter;