# GreenCart

[Visit GreenCart](https://greencart-beta-eight.vercel.app) · [Browse groceries](https://greencart-beta-eight.vercel.app/products)

GreenCart is a full-stack grocery shopping and delivery app. Customers can browse groceries, build a basket, save a delivery address and review their orders. Sellers have a separate dashboard for adding products, viewing the catalogue and reviewing incoming orders.

## Try the live app

1. Open **All Product** to browse the catalogue, or search for a grocery item by name.
2. Open a product to view its details, then add it to your cart.
3. Select **Login** to create a customer account or sign in with an existing one.
4. Open the cart to review your items. You can explore the storefront without placing an order.

Seller access is separate from customer registration.

## How it works

The React storefront and Express API live in one repository and deploy as separate Vercel projects. The storefront uses Axios to call the API at the address configured by `VITE_BACKEND_URL`. The API connects to MongoDB through Mongoose and integrates with Cloudinary for product images and Stripe for payments.

| Area | Implementation |
| --- | --- |
| Storefront | React 19, React Router 7, Context API, Tailwind CSS 4 and Vite 6 |
| Backend | Node.js, Express 5 and Mongoose 8 |
| Accounts | JSON Web Tokens, cookies and bcryptjs |
| Product images | Multer and Cloudinary |
| Payments | Stripe and a webhook endpoint at `POST /stripe` |
| Hosting | Vercel for the frontend and API, MongoDB Atlas for the database |

### Customer and seller routes

| Area | Pages |
| --- | --- |
| Catalogue | `/products`, `/products/:category`, `/products/:category/:id` |
| Basket and delivery | `/cart`, `/add-address` |
| Customer account | `/profile`, `/my-orders` |
| Seller dashboard | `/seller`, `/seller/add-product`, `/seller/product-list`, `/seller/orders` |

The API groups routes by resource: `/api/user`, `/api/seller`, `/api/product`, `/api/cart`, `/api/address`, `/api/order` and `/api/wishlist`.

## Run locally

Install Git, Node.js with npm, and set up a development MongoDB database. For image uploads and payment testing, use your own Cloudinary configuration and Stripe test credentials. The commands below use PowerShell.

### 1. Clone and install

```powershell
git clone https://github.com/Melanie-Goodluck/greencart.git
cd greencart
npm ci --prefix client
npm ci --prefix server
```

### 2. Configure the environment

From the repository root, copy the templates on first setup:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

In `client/.env`, set the local API address and your currency symbol. For example:

```dotenv
VITE_BACKEND_URL=http://localhost:4000
VITE_CURRENCY=£
```

In `server/.env`, fill in the following groups:

| Purpose | Variables |
| --- | --- |
| Runtime and authentication | `NODE_ENV=development`, `JWT_SECRET` |
| Seller login | `SELLER_EMAIL`, `SELLER_PASSWORD` |
| Database | `MONGODB_URI` |
| Product images | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Payment integration | `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |

Keep credentials in the server environment. Commit only the example files. For local Stripe webhook testing, forward test events to `http://localhost:4000/stripe` and use the signing secret for that listener.

### 3. Allow the local storefront

In `server/server.js`, the `allowedOrigins` array includes both the local and hosted storefronts. If the CORS middleware is set to the production URL alone, use the existing array for local development:

```js
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
```

Replace the existing CORS block rather than adding a second one. Keep the production configuration restricted to trusted origins.

### 4. Start the API and storefront

Open two terminals at the repository root.

**API**

```powershell
cd server
npm run server
```

**Storefront**

```powershell
cd client
npm run dev
```

Visit [localhost:5173](http://localhost:5173). The API root at [localhost:4000](http://localhost:4000) should return `API is working!`. That response confirms the server is reachable. To check database access, open the catalogue and look for a product you added through the seller dashboard.

### 5. Check the frontend before deployment

From the repository root:

```powershell
npm --prefix client run lint
npm --prefix client run build
```

## Deployment

Configure two Vercel projects from the same repository. Use `client/` for the storefront and `server/` for the API. Set each project's environment variables separately. Point the storefront at the deployed API, allow the storefront origin in the API's CORS configuration and configure Stripe to send webhook events to the API's `/stripe` route.
