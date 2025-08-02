import mongoose from "mongoose";

const sellerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { minimize: false });

const Seller = mongoose.models.seller || mongoose.model("seller", sellerSchema);

export default Seller;
