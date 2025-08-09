import { response } from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import stripe from 'stripe'
import User from "../models/User.js";

// Place order COD : /api/order/cod
export const placeOrderCOD = async (req, res) => {
    try {
        const { userId, items, address } = req.body;
        if (!address || items.length === 0) {
            return res.json({ success: false, message: "Invalid data" });
        }
        // Calculate amount using items
        let amount = await items.reduce(async (acc, item) => {
            const product = await Product.findById(item.product);
            return (await acc) + product.offerPrice * item.quantity;
        }, 0)

        // Add Tax charge (2%)
        amount += Math.floor(amount * 0.02);

        // Create order to be saved in database
        await Order.create({
            userId,
            items,
            address,
            amount,
            paymentType: 'COD',
        });

      return res.json({ success: true, message: "Order placed successfully" });
    } catch (error) {
      return res.json({ success: false, message: error.message });
    }
}

// Place order stripe : /api/order/stripe
export const placeOrderStripe = async (req, res) => {
    try {
        const { userId, items, address } = req.body;
        const {origin} = req.headers;

        if (!address || items.length === 0) {
            return res.json({ success: false, message: "Invalid data" });
        }

        let productData = [];
        // Calculate amount using items
        let amount = await items.reduce(async (acc, item) => {
            const product = await Product.findById(item.product);
            productData.push({
                name: product.name,
                price: product.offerPrice,
                quantity: item.quantity,
            })
            return (await acc) + product.offerPrice * item.quantity;
        }, 0)

        // Add Tax charge (2%)
        amount += Math.floor(amount * 0.02);

        // Create order to be saved in database
        const order = await Order.create({
            userId,
            items,
            address,
            amount,
            paymentType: 'Online',
        });

        // Initialize Stripe
        const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

        // create line items for Stripe
        const line_items = productData.map((item) => {
            return {
                price_data: {
                 currency: 'gbp', // changed from 'usd' to 'gbp'
                 product_data: {
                  name: item.name,
            },
            unit_amount: Math.floor(item.price + item.price * 0.02) * 100
        },
        quantity: item.quantity,
    };
});

        // Create a checkout session
        const session = await stripeInstance.checkout.sessions.create({
            line_items,
            mode: 'payment',
            success_url: `${origin}/loader?next=my-orders`,
            cancel_url: `${origin}/cart`,
            metadata: {
                orderId: order._id.toString(),
                userId,
            }
        })


      return res.json({ success: true, url: session.url });
    } catch (error) {
      return res.json({ success: false, message: error.message });
    }
}

// Stripe webhooks to verify payments action :/stripe
export const stripeWebhooks = async (request, response) => {
    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY)

    const sig = request.headers['stripe-signature'];
    let event;

    try {
        event = stripeInstance.webhooks.constructEvent(request.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        response.status(400).send(`Webhook Error: ${error.message}`);
    }


// Handle the event
switch (event.type) {
    case "payment_intent.succeeded":{
        const paymentIntent = event.data.object;
        const paymentIntentId = paymentIntent.id;

        //  Getting session metadata
        const session = await stripeInstance.checkout.sessions.list({
            payment_intent: paymentIntentId,
        });

        const { orderId, userId } = session.data[0].metadata;

        // Mark Payment as paid
        await Order.findByIdAndUpdate(orderId, {isPaid: true})
        // Clear user cart
        await User.findByIdAndUpdate(userId, {cartItems: {}});
        break;
    }  
     case "payment_intent.failed": {
        const paymentIntent = event.data.object;
        const paymentIntentId = paymentIntent.id;

        //  Getting session metadata
        const session = await stripeInstance.checkout.sessions.list({
            payment_intent: paymentIntentId,
        });

        const { orderId } = session.data[0].metadata;
        await Order.findByIdAndDelete(orderId);
        break;
     }

    default: 
        console.error(`Unhandled event type ${event.type}`);
        break;
    }
    response.json({ received: true });
}

// Get order by user ID : /api/order/user
export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.body;

    let orders = await Order.find({
      userId,
      $or: [{ paymentType: 'COD' }, { isPaid: true }]
    })
      .populate('items.product address')
      .sort({ createdAt: -1 });

    // Sanitize orders so product is never null
    orders = orders.map(order => {
      order.items = order.items.map(item => {
        if (!item.product) {
          item.product = { name: "Unknown product", offerPrice: 0 };
        }
        return item;
      });
      return order;
    });

    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};


// Get all orders for sellers/ admin : /api/order/seller
export const getAllOrders = async (req, res) => {
  try {
    let orders = await Order.find({
      $or: [{ paymentType: 'COD' }, { isPaid: true }]
    })
      .populate('items.product address')
      .sort({ createdAt: -1 });

    // Sanitize
    orders = orders.map(order => {
      order.items = order.items.map(item => {
        if (!item.product) {
          item.product = { name: "Unknown product", offerPrice: 0 };
        }
        return item;
      });
      return order;
    });

    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};


// ✅ NEW: Delete order by user : /api/order/delete
export const deleteUserOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        const { userId } = req; // This comes from authUser middleware

        if (!orderId) {
            return res.json({ success: false, message: "Order ID is required" });
        }

        // Find the order and verify it belongs to the user
        const order = await Order.findOne({ _id: orderId, userId });
        
        if (!order) {
            return res.json({ success: false, message: "Order not found or unauthorized" });
        }

        // Only allow deletion if order is not paid (COD) or if it's in certain statuses
        if (order.paymentType === 'Online' && order.isPaid && order.status !== 'Order Placed') {
            return res.json({ 
                success: false, 
                message: "Cannot delete paid orders that are already being processed" 
            });
        }

        // Delete the order
        await Order.findByIdAndDelete(orderId);
        
        return res.json({ success: true, message: "Order deleted successfully" });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}