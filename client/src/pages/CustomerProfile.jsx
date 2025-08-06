import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { useEffect, useState } from "react";


const CustomerProfile = () => {
  const { axios, setUser, currency, navigate, user } = useAppContext();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Wishlist state
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  
  // ✅ NEW: Order history state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState({});
  
  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'wishlist', or 'orders'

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

  // Fetch wishlist count on component mount
  useEffect(() => {
    const fetchWishlistCount = async () => {
      try {
        const { data } = await axios.get('/api/wishlist');
        if (data.success) {
          setWishlistCount(data.wishlist.length);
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

  // Fetch full wishlist when wishlist tab is active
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

  // ✅ NEW: Fetch orders when orders tab is active
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setOrdersLoading(true);
        const { data } = await axios.post('/api/order/user', { userId: user._id });
        if (data.success) {
          setOrders(data.orders);
        } else {
          toast.error(data.message || 'Failed to load orders');
        }
      } catch (error) {
        console.error('Failed to load orders:', error);
        toast.error('Failed to load orders');
      } finally {
        setOrdersLoading(false);
      }
    };

    if (activeTab === 'orders' && user?._id) {
      fetchOrders();
    }
  }, [activeTab, user]);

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
        setPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  // Remove item from wishlist
  const handleRemoveFromWishlist = async (productId) => {
    try {
      const { data } = await axios.post("/api/wishlist/toggle", { productId });
      
      if (data.success) {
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

  // ✅ NEW: Delete order function
  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) {
      return;
    }

    try {
      setDeleteLoading(prev => ({ ...prev, [orderId]: true }));
      const { data } = await axios.delete('/api/order/delete', { 
        data: { orderId }
      });
      
      if (data.success) {
        setOrders(prev => prev.filter(order => order._id !== orderId));
        toast.success('Order deleted successfully');
      } else {
        toast.error(data.message || 'Failed to delete order');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete order');
    } finally {
      setDeleteLoading(prev => ({ ...prev, [orderId]: false }));
    }
  };

  // ✅ NEW: Format date helper
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ✅ NEW: Get status color helper
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'order placed':
        return 'text-blue-600 bg-blue-100';
      case 'processing':
        return 'text-yellow-600 bg-yellow-100';
      case 'shipped':
        return 'text-purple-600 bg-purple-100';
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      {/* ✅ UPDATED TAB NAVIGATION */}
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
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'orders'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Order History
          </button>
        </div>

        <div className="p-6">
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="max-w-md mx-auto">
              <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>
              <form onSubmit={handleUpdate} className="space-y-4">
                <input
                  type="email"
                  className="w-full border p-2 rounded bg-gray-100 cursor-not-allowed"
                  value={email}
                  disabled
                  readOnly
                />
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full border p-2 rounded"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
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

          {/* WISHLIST TAB */}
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
                    if (!product || !product._id || !product.image || !product.image[0]) {
                      return null;
                    }
                    
                    return (
                    <div key={product._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100">
                        <img
                          src={product.image[0]}
                          alt={product.name || 'Product'}
                          className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                        />
                      </div>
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

          {/* ✅ NEW: ORDER HISTORY TAB */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Order History</h2>
              
              {ordersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading orders...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <p className="text-gray-500 mb-4">No orders found</p>
                  <button
                    onClick={() => navigate('/products')}
                    className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                      {/* Order Header */}
                      <div className="flex flex-wrap justify-between items-start mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Order ID: {order._id}</p>
                          <p className="text-sm text-gray-500">Date: {formatDate(order.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                          <button
                            onClick={() => handleDeleteOrder(order._id)}
                            disabled={deleteLoading[order._id]}
                            className="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200 transition-colors disabled:opacity-50"
                          >
                            {deleteLoading[order._id] ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="space-y-3 mb-4">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                            {item.product?.image && item.product.image[0] && (
                              <img
                                src={item.product.image[0]}
                                alt={item.product.name || 'Product'}
                                className="w-16 h-16 object-cover rounded cursor-pointer"
                                onClick={() => navigate(`/products/${item.product.category?.toLowerCase() || 'products'}/${item.product._id}`)}
                              />
                            )}
                            <div className="flex-1">
                              <h4 
                                className="font-medium cursor-pointer hover:text-green-600"
                                onClick={() => navigate(`/products/${item.product?.category?.toLowerCase() || 'products'}/${item.product?._id}`)}
                              >
                                {item.product?.name || 'Product not found'}
                              </h4>
                              <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                              <p className="text-sm font-medium text-green-600">
                                {currency}{item.product?.offerPrice || 0} each
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Order Summary */}
                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-500">
                            <p>Payment: {order.paymentType}</p>
                            <p>Status: {order.isPaid ? 'Paid' : 'Pending Payment'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold text-green-600">
                              Total: {currency}{order.amount}
                            </p>
                            <p className="text-sm text-gray-500">
                              (including 2% tax)
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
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