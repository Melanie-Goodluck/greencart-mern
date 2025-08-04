import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import connectDB from './configs/db.js';
import 'dotenv/config'; 
import userRouter from './routes/userRoute.js';
import sellerRouter from './routes/sellerRoute.js';
import connectCloudinary from './configs/cloudinary.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import addressRouter from './routes/addressRoute.js';
import orderRouter from './routes/orderRoute.js';
import { stripeWebhooks } from './controllers/orderController.js';
import wishlistRouter from './routes/wishlistRoute.js';

const app = express();
const port = process.env.PORT || 4000;

await connectDB();
await connectCloudinary();  

// ✅ Set CORS and cookieParser first
const allowedOrigins = ['http://localhost:5173', 'https://greencart-beta-eight.vercel.app'];
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(cookieParser());

// ✅ Stripe webhook must come BEFORE express.json()
app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);

// ✅ Other middleware (after /stripe)
app.use(express.json());

// ✅ Your routes
app.get('/', (req, res) => res.send('API is working!'));
app.use('/api/user', userRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRouter);
app.use('/api/order', orderRouter);
// app.use('/api/wishlist', wishlistRouter);

// ✅ Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
