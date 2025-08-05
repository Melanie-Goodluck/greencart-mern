import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    cartItems: {type: Object, default: {}},
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    addresses: [
    {
      _id: false, // let Mongoose handle IDs
      id: { type: String, required: true }, // we'll generate this manually on the frontend
      fullName: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
    },
  ],
}, {minimize: false})

const User = mongoose.models.user || mongoose.model('user', userSchema);

export default User;