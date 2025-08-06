import express from 'express';
import { 
  isSellerAuth, 
  registerSeller, 
  sellerLogin, 
  sellerLogout,
  updateProduct,
  deleteProduct,
  getProduct
} from '../controllers/sellerController.js';
import authSeller from '../middlewares/authSeller.js';

const sellerRouter = express.Router();

// Authentication routes
sellerRouter.post('/login', sellerLogin);
sellerRouter.post('/register', registerSeller);
sellerRouter.get('/is-auth', authSeller, isSellerAuth);
sellerRouter.post('/logout', sellerLogout);

// Product management routes
sellerRouter.get('/product/:id', authSeller, getProduct);
sellerRouter.put('/product/:id', authSeller, updateProduct);
sellerRouter.delete('/product/:id', authSeller, deleteProduct);

export default sellerRouter;