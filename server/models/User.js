import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    cartItems: {type: Object, default: {}},
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    addresses: [
  {
    street: String,
    city: String,
    state: String,
    zip: String,
    country: String,
    _id: false
  }
],
avatar: {
  type: String, // URL to the uploaded image
  default: ""
}

}, {minimize: false})

const User = mongoose.models.user || mongoose.model('user', userSchema);

export default User;