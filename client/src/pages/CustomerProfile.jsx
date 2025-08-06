import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { useEffect, useState } from "react";

const CustomerProfile = () => {
  const { axios, setUser, currency, navigate } = useAppContext();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // ✅ NEW STATE FOR WISHLIST
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'wishlist'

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

    fetchProfile();
  }, []);

  // ✅ FETCH WISHLIST COUNT ON COMPONENT MOUNT
  useEffect(() => {
    const fetchWishlistCount = async () => {
      try {
        const { data } = await axios.get('/api/wishlist');
        if (data.success) {
          setWishlistCount(data.wishlist.length);
          // If we're on wishlist tab, also set the full wishlist
          if (activeTab === 'wishlist') {
            setWishlist(data.wishlist);
          }
        }
      } catch (error) {
        console.error('Failed to load wishlist count:', error);
      }
    };

    fetchWishlistCount();
  }, []);

  // ✅ FETCH FULL WISHLIST WHEN WISHLIST TAB IS ACTIVE (only if not already loaded)
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setWishlistLoading(true);
        const { data } = await axios.get('/api/wishlist');
        if (data.success) {
          setWishlist(data.wishlist);
          setWishlistCount(data.wishlist.length);
        }
      } catch (error) {
        console.error('Failed to load wishlist:', error);
        toast.error('Failed to load wishlist');
      } finally {
        setWishlistLoading(false);
      }
    };

    if (activeTab === 'wishlist' && wishlist.length === 0 && wishlistCount > 0) {
      fetchWishlist();
    }
  }, [activeTab]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.put('/api/user/profile', {
        name,
        password: password || undefined,
      });

      if (data.success) {
        toast.success('Profile updated');
        setUser(data.user);
        setPassword(''); // Clear password field after successful update
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  // ✅ REMOVE ITEM FROM WISHLIST
  const handleRemoveFromWishlist = async (productId) => {
    try {
      const { data } = await axios.post("/api/wishlist/toggle", { productId });
      
      if (data.success) {
        // Remove item from local state
        const updatedWishlist = wishlist.filter(item => item._id !== productId);
        setWishlist(updatedWishlist);
        setWishlistCount(updatedWishlist.length);
        toast.success("Removed from wishlist!");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove item");
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 p-4">
      {/* ✅ TAB NAVIGATION */}
      <div className="bg-white rounded-lg shadow">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'profile'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Edit Profile
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'wishlist'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Wishlist ({wishlistCount})
          </button>
        </div>

        <div className="p-6">
          {/* ✅ PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="max-w-md mx-auto">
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
                  required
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
                  className="bg-green-600 text-white w-full py-2 rounded hover:bg-green-700 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>
          )}

          {/* ✅ WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">My Wishlist</h2>
              
              {wishlistLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading wishlist...</p>
                </div>
              ) : wishlist.length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <p className="text-gray-500 mb-4">Your wishlist is empty</p>
                  <button
                    onClick={() => navigate('/products')}
                    className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlist.map((product) => {
                    // Safety check to ensure product has required properties
                    if (!product || !product._id || !product.image || !product.image[0]) {
                      return null;
                    }
                    
                    return (
                    <div key={product._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      {/* Product Image */}
                      <div className="aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100">
                        <img
                          src={product.image[0]}
                          alt={product.name || 'Product'}
                          className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                        />
                      </div>

                      {/* Product Info */}
                      <div className="space-y-2">
                        <h3 
                          className="font-medium text-gray-900 cursor-pointer hover:text-green-600 transition-colors"
                          onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                        >
                          {product.name || 'Unnamed Product'}
                        </h3>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 line-through text-sm">
                            {currency}{product.price || 0}
                          </span>
                          <span className="font-semibold text-green-600">
                            {currency}{product.offerPrice || product.price || 0}
                          </span>
                        </div>

                        <p className="text-sm text-gray-500 capitalize">{product.category || 'Uncategorized'}</p>

                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                            className="flex-1 bg-green-600 text-white py-2 px-3 rounded text-sm hover:bg-green-700 transition-colors"
                          >
                            View Product
                          </button>
                          <button
                            onClick={() => handleRemoveFromWishlist(product._id)}
                            className="bg-red-100 text-red-600 py-2 px-3 rounded text-sm hover:bg-red-200 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                    );
                  }).filter(Boolean)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;