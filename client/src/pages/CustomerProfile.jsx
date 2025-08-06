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
  
  // Order history state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState({});
  
  // Pagination state
  const [wishlistPage, setWishlistPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const itemsPerPage = 6;
  
  const [activeTab, setActiveTab] = useState('profile');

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

  // Fetch orders when orders tab is active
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

  // Delete order function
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

  // Format date helper
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status color helper
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'order placed':
        return 'text-blue-700 bg-blue-50 border border-blue-200';
      case 'processing':
        return 'text-amber-700 bg-amber-50 border border-amber-200';
      case 'shipped':
        return 'text-purple-700 bg-purple-50 border border-purple-200';
      case 'delivered':
        return 'text-emerald-700 bg-emerald-50 border border-emerald-200';
      case 'cancelled':
        return 'text-red-700 bg-red-50 border border-red-200';
      default:
        return 'text-gray-700 bg-gray-50 border border-gray-200';
    }
  };

  // Pagination helpers
  const getPaginatedItems = (items, page) => {
    const startIndex = (page - 1) * itemsPerPage;
    return items.slice(startIndex, startIndex + itemsPerPage);
  };

  const getTotalPages = (totalItems) => {
    return Math.ceil(totalItems / itemsPerPage);
  };

  const PaginationComponent = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages = [];
      const maxVisible = 5;
      
      if (totalPages <= maxVisible) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        if (currentPage <= 3) {
          for (let i = 1; i <= 4; i++) pages.push(i);
          pages.push('...');
          pages.push(totalPages);
        } else if (currentPage >= totalPages - 2) {
          pages.push(1);
          pages.push('...');
          for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
        } else {
          pages.push(1);
          pages.push('...');
          for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
          pages.push('...');
          pages.push(totalPages);
        }
      }
      
      return pages;
    };

    return (
      <div className="flex items-center justify-center gap-2 mt-8">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Previous
        </button>
        
        {getPageNumbers().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={page === '...'}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              page === currentPage
                ? 'text-white bg-gradient-to-r from-green-500 to-green-600 shadow-lg'
                : page === '...'
                ? 'text-gray-400 cursor-default'
                : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {page}
          </button>
        ))}
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Account</h1>
          <p className="text-gray-600">Manage your profile, wishlist, and orders</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Tab Navigation */}
          <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
            <div className="flex">
              {[
                { key: 'profile', label: 'Edit Profile', icon: '👤' },
                { key: 'wishlist', label: `My Wishlist (${wishlistCount})`, icon: '❤️' },
                { key: 'orders', label: 'Order History', icon: '📦' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-3 px-6 py-4 font-semibold text-sm transition-all duration-200 relative ${
                    activeTab === tab.key
                      ? 'text-green-600 bg-white border-b-2 border-green-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-lg">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-8">
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="max-w-md mx-auto">
                <div className="text-center mb-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="text-3xl text-white">👤</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Edit Profile</h2>
                  <p className="text-gray-600">Update your personal information</p>
                </div>
                
                <form onSubmit={handleUpdate} className="space-y-6">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      className="w-full border border-gray-300 rounded-xl p-4 bg-gray-50 cursor-not-allowed text-gray-500 focus:outline-none"
                      value={email}
                      disabled
                      readOnly
                    />
                    <div className="absolute inset-y-0 right-0 top-8 flex items-center pr-4">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      className="w-full border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current password"
                      className="w-full border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-4 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Updating...
                      </div>
                    ) : (
                      'Update Profile'
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* WISHLIST TAB */}
            {activeTab === 'wishlist' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">My Wishlist</h2>
                    <p className="text-gray-600">{wishlistCount} item{wishlistCount !== 1 ? 's' : ''} saved</p>
                  </div>
                </div>
                
                {wishlistLoading ? (
                  <div className="text-center py-16">
                    <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading wishlist...</p>
                  </div>
                ) : wishlist.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 bg-gradient-to-r from-pink-100 to-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="text-4xl">💝</span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
                    <p className="text-gray-500 mb-6">Save items you love and we'll keep them safe for you</p>
                    <button
                      onClick={() => navigate('/products')}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {getPaginatedItems(wishlist, wishlistPage).map((product) => {
                        if (!product || !product._id || !product.image || !product.image[0]) {
                          return null;
                        }
                        
                        return (
                          <div key={product._id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                              <img
                                src={product.image[0]}
                                alt={product.name || 'Product'}
                                className="w-full h-full object-cover cursor-pointer group-hover:scale-110 transition-transform duration-500"
                                onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                              />
                              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <button
                                  onClick={() => handleRemoveFromWishlist(product._id)}
                                  className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                                  </svg>
                                </button>
                              </div>
                            </div>
                            
                            <div className="p-4">
                              <h3 
                                className="font-semibold text-gray-900 cursor-pointer hover:text-green-600 transition-colors mb-2 line-clamp-2"
                                onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                                style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                              >
                                {product.name || 'Unnamed Product'}
                              </h3>
                              
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-gray-400 line-through text-sm">
                                  {currency}{product.price || 0}
                                </span>
                                <span className="font-bold text-green-600 text-lg">
                                  {currency}{product.offerPrice || product.price || 0}
                                </span>
                              </div>
                              
                              <p className="text-sm text-gray-500 capitalize mb-4">{product.category || 'Uncategorized'}</p>
                              
                              <div className="flex gap-2">
                                <button
                                  onClick={() => navigate(`/products/${product.category?.toLowerCase() || 'products'}/${product._id}`)}
                                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-200"
                                >
                                  View Product
                                </button>
                                <button
                                  onClick={() => handleRemoveFromWishlist(product._id)}
                                  className="bg-red-50 text-red-600 py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors border border-red-200"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      }).filter(Boolean)}
                    </div>
                    
                    <PaginationComponent
                      currentPage={wishlistPage}
                      totalPages={getTotalPages(wishlist.length)}
                      onPageChange={setWishlistPage}
                    />
                  </div>
                )}
              </div>
            )}

            {/* ORDER HISTORY TAB */}
            {activeTab === 'orders' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Order History</h2>
                    <p className="text-gray-600">{orders.length} order{orders.length !== 1 ? 's' : ''} found</p>
                  </div>
                </div>
                
                {ordersLoading ? (
                  <div className="text-center py-16">
                    <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading orders...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="text-4xl">📦</span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
                    <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
                    <button
                      onClick={() => navigate('/products')}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="space-y-6">
                      {getPaginatedItems(orders, ordersPage).map((order) => (
                        <div key={order._id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                          {/* Order Header */}
                          <div className="flex flex-wrap justify-between items-start mb-6 pb-4 border-b border-gray-100">
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-gray-900">Order #{order._id.slice(-8)}</p>
                              <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                {order.status}
                              </span>
                              <button
                                onClick={() => handleDeleteOrder(order._id)}
                                disabled={deleteLoading[order._id]}
                                className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors disabled:opacity-50 border border-red-200"
                              >
                                {deleteLoading[order._id] ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                    Deleting...
                                  </div>
                                ) : (
                                  'Delete'
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="space-y-4 mb-6">
                            {order.items.map((item, index) => (
                              <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                {item.product?.image && item.product.image[0] && (
                                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-white shadow-sm">
                                    <img
                                      src={item.product.image[0]}
                                      alt={item.product.name || 'Product'}
                                      className="w-full h-full object-cover cursor-pointer hover:scale-110 transition-transform duration-200"
                                      onClick={() => navigate(`/products/${item.product.category?.toLowerCase() || 'products'}/${item.product._id}`)}
                                    />
                                  </div>
                                )}
                                <div className="flex-1">
                                  <h4 
                                    className="font-semibold text-gray-900 cursor-pointer hover:text-green-600 transition-colors mb-1"
                                    onClick={() => navigate(`/products/${item.product?.category?.toLowerCase() || 'products'}/${item.product?._id}`)}
                                  >
                                    {item.product?.name || 'Product not found'}
                                  </h4>
                                  <p className="text-sm text-gray-500 mb-1">Quantity: {item.quantity}</p>
                                  <p className="text-sm font-semibold text-green-600">
                                    {currency}{item.product?.offerPrice || 0} each
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Order Summary */}
                          <div className="border-t border-gray-100 pt-4">
                            <div className="flex justify-between items-center">
                              <div className="space-y-1">
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Payment:</span> {order.paymentType}
                                </p>
                                <p className="text-sm">
                                  <span className="font-medium">Status:</span> 
                                  <span className={`ml-1 ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
                                    {order.isPaid ? 'Paid' : 'Pending Payment'}
                                  </span>
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-bold text-green-600 mb-1">
                                  {currency}{order.amount}
                                </p>
                                <p className="text-xs text-gray-500">
                                  (including 2% tax)
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <PaginationComponent
                      currentPage={ordersPage}
                      totalPages={getTotalPages(orders.length)}
                      onPageChange={setOrdersPage}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;