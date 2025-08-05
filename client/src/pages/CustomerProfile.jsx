import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { useEffect, useState } from "react";

const CustomerProfile = () => {
  const { axios, setUser } = useAppContext();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  const fetchProfile = async () => {
    try {
      const { data } = await axios.get('/api/user/profile');
      if (data.success) {
        setName(data.user.name);
        setEmail(data.user.email);
      }
    } catch (error) {
      toast.error('Failed to load profile');
    }
  };

  const fetchWishlist = async () => {
    try {
      const { data } = await axios.get('/api/wishlist/wishlist');
      if (data.success) {
        setWishlist(data.wishlist);
      }
    } catch (err) {
      toast.error("Failed to load wishlist");
    }
  };

  // Call both functions here
  fetchProfile();
  fetchWishlist();
}, []);


  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.put('/api/user/profile', {
        name,
        password: password || undefined, // ✅ remove email from payload
      });

      if (data.success) {
        toast.success('Profile updated');
        setUser(data.user);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const { data } = await axios.delete(`/api/wishlist/wishlist/${productId}`);
      if (data.success) {
        toast.success(data.message);
        setWishlist(wishlist.filter(item => item._id !== productId));
      }
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };


  return (
    <div className="max-w-md mx-auto mt-10 p-4 shadow rounded bg-white">
      <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>
      <form onSubmit={handleUpdate} className="space-y-4">
        {/* Email - read-only */}
        <input
          type="email"
          className="w-full border p-2 rounded bg-gray-100 cursor-not-allowed"
          value={email}
          disabled
          readOnly
        />

        {/* Full Name - editable */}
        <input
          type="text"
          placeholder="Full Name"
          className="w-full border p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Password - optional */}
        <input
          type="password"
          placeholder="New Password (leave blank to keep current)"
          className="w-full border p-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          className="bg-green-600 text-white w-full py-2 rounded hover:bg-green-700"
          disabled={loading}
        >
          {loading ? 'Updating...' : 'Update Profile'}
        </button>
      </form>
      <div>
        <h2 className="text-xl font-semibold mb-2">My Wishlist</h2>
        {wishlist.length === 0 ? (
          <p className="text-gray-500">Your wishlist is empty</p>
        ) : (
          <ul className="space-y-4">
            {wishlist.map((product) => (
              <li
                key={product._id}
                className="border p-4 rounded flex justify-between items-center"
              >
                <div>
                  <h4 className="font-medium">{product.name}</h4>
                  <p className="text-sm text-gray-500">{product.description}</p>
                </div>
                <button
                  onClick={() => handleRemoveFromWishlist(product._id)}
                  className="text-red-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default CustomerProfile;
