import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const CustomerProfile = () => {
  const { axios} = useAppContext();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", password: "" });
  const [newAddress, setNewAddress] = useState({
    street: "", city: "", state: "", zip: "", country: ""
  });
  const [orders, setOrders] = useState([]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get("/api/user/profile");
      if (data.success) {
        setProfile(data.user);
        setForm({ name: data.user.name, password: "" });
      }
    } catch {
      toast.error("Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get("/api/order/user");
      if (data.success) setOrders(data.orders);
    } catch {
      toast.error("Failed to fetch orders");
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchOrders();
  }, []);

  const handleUpdate = async () => {
    try {
      const { data } = await axios.put("/api/user/profile", form);
      toast.success(data.message);
    } catch {
      toast.error("Update failed");
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      const { data } = await axios.post("/api/user/avatar", formData);
      setProfile({ ...profile, avatar: data.avatar });
      toast.success("Avatar updated");
    } catch {
      toast.error("Avatar upload failed");
    }
  };

  const handleAddressChange = async (newAddresses) => {
    try {
      const { data } = await axios.put("/api/user/addresses", { addresses: newAddresses });
      toast.success(data.message);
    } catch {
      toast.error("Failed to update addresses");
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const { data } = await axios.post("/api/wishlist/toggle", { productId });
      if (data.success) {
        toast.success("Removed from wishlist");
        fetchProfile();
      }
    } catch {
      toast.error("Failed to remove from wishlist");
    }
  };

  const handleAddAddress = () => {
    const updated = [...profile.addresses, newAddress];
    setProfile({ ...profile, addresses: updated });
    handleAddressChange(updated);
    setNewAddress({ street: "", city: "", state: "", zip: "", country: "" });
  };

  const handleRemoveAddress = (index) => {
    const updated = [...profile.addresses];
    updated.splice(index, 1);
    setProfile({ ...profile, addresses: updated });
    handleAddressChange(updated);
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto my-10 p-4">
      <h1 className="text-2xl font-bold mb-4">Your Profile</h1>

      {/* Avatar */}
      <div className="mb-6">
        <img src={profile.avatar || "/default-avatar.png"} alt="Avatar" className="w-24 h-24 rounded-full" />
        <input type="file" onChange={handleAvatarUpload} className="mt-2" />
      </div>

      {/* Personal Info */}
      <div className="mb-6">
        <label>Name</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="block border p-2 mb-2 rounded"
        />
        <label>Password</label>
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="block border p-2 mb-2 rounded"
        />
        <button onClick={handleUpdate} className="bg-blue-500 text-white px-4 py-2 rounded">
          Save
        </button>
      </div>

      {/* Addresses */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Addresses</h2>
        {profile.addresses.map((addr, i) => (
          <div key={i} className="mb-2 border p-2 rounded flex justify-between items-center">
            <p>{addr.street}, {addr.city}, {addr.state}, {addr.zip}, {addr.country}</p>
            <button onClick={() => handleRemoveAddress(i)} className="text-red-500 text-sm">Remove</button>
          </div>
        ))}

        <h3 className="mt-4 font-medium">Add Address</h3>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {["street", "city", "state", "zip", "country"].map((field) => (
            <input
              key={field}
              placeholder={field}
              value={newAddress[field]}
              onChange={(e) => setNewAddress({ ...newAddress, [field]: e.target.value })}
              className="border p-2 rounded"
            />
          ))}
        </div>
        <button
          onClick={handleAddAddress}
          className="mt-2 bg-green-600 text-white px-4 py-2 rounded"
        >
          Add Address
        </button>
      </div>

      {/* Wishlist */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Wishlist</h2>
        {profile.wishlist.length === 0 ? (
          <p>No wishlist items.</p>
        ) : (
          profile.wishlist.map((item) => (
            <div key={item._id} className="flex items-center justify-between border-b py-2">
              <span>{item.name}</span>
              <button onClick={() => handleRemoveFromWishlist(item._id)} className="text-red-500 text-sm">Remove</button>
            </div>
          ))
        )}
      </div>

      {/* Past Orders */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Order History</h2>
        {orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <table className="w-full text-left border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2">Order ID</th>
                <th className="p-2">Status</th>
                <th className="p-2">Total</th>
                <th className="p-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="p-2">{order._id}</td>
                  <td className="p-2">{order.status}</td>
                  <td className="p-2">₦{order.total}</td>
                  <td className="p-2">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CustomerProfile;
