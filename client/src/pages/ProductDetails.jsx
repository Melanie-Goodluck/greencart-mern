import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import ProductCard from "../components/ProductCard";
import toast from "react-hot-toast";

const ProductDetails = () => {
    const { products, navigate, currency, addToCart, axios, user } = useAppContext();
    const { id } = useParams();

    const [relatedProducts, setRelatedProducts] = useState([]);
    const [thumbnail, setThumbnail] = useState(null);
    const [loadingWishlist, setLoadingWishlist] = useState(false);

    // ✅ [1] NEW STATE TO TRACK IF IN WISHLIST
    const [isWishlisted, setIsWishlisted] = useState(false);

    const product = products.find((item) => item._id === id);

    useEffect(() => {
        if (product && product.category) {
            let productsCopy = products.slice();
            productsCopy = productsCopy.filter((item) =>
                product.category === item.category
            );
            setRelatedProducts(productsCopy.slice(0, 5));
        }
    }, [product, products]);

    useEffect(() => {
        setThumbnail(product?.image[0] ? product.image[0] : null);
    }, [product]);

    // ✅ [2] CHECK IF PRODUCT IS IN WISHLIST
    useEffect(() => {
        const checkWishlist = async () => {
            if (user && product?._id) {
                try {
                    const { data } = await axios.get(`/api/wishlist/check/${product._id}`);
                    setIsWishlisted(data.inWishlist);
                } catch (err) {
                    console.error(err);
                }
            }
        };
        checkWishlist();
    }, [user, product]);

    // ✅ [3] HANDLE TOGGLE WISHLIST ACTION
    const handleAddToWishlist = async () => {
        if (!user) {
            toast.error("Please log in to manage wishlist");
            return;
        }

        try {
            setLoadingWishlist(true);
            const { data } = await axios.post("/api/wishlist/toggle", { productId: product._id });

            if (data.success) {
                setIsWishlisted(data.inWishlist);
                if (data.inWishlist) {
                    toast.success("Added to wishlist!");
                } else {
                    toast.success("Removed from wishlist!");
                }
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Action failed");
        } finally {
            setLoadingWishlist(false);
        }
    };

    return product && (
        <div className="mt-12">
            <p>
                <Link to={"/"}>Home</Link> /
                <Link to={"/products"}> Products</Link> /
                <Link to={`/products/${product.category.toLowerCase()}`}> {product.category}</Link> /
                <span className="text-primary"> {product.name}</span>
            </p>

            <div className="flex flex-col md:flex-row gap-16 mt-4">
                <div className="flex gap-3">
                    <div className="flex flex-col gap-3">
                        {product.image.map((image, index) => (
                            <div key={index} onClick={() => setThumbnail(image)} className="border max-w-24 border-gray-500/30 rounded overflow-hidden cursor-pointer">
                                <img src={image} alt={`Thumbnail ${index + 1}`} />
                            </div>
                        ))}
                    </div>

                    <div className="border border-gray-500/30 max-w-100 rounded overflow-hidden">
                        <img src={thumbnail} alt="Selected product" />
                    </div>
                </div>

                <div className="text-sm w-full md:w-1/2">
                    <h1 className="text-3xl font-medium">{product.name}</h1>

                    <div className="flex items-center gap-0.5 mt-1">
                        {Array(5).fill('').map((_, i) => (
                            <img 
                                key={i}
                                src={assets.star_icon}
                                alt=""
                                className="md:w-4 w-3.5"
                            />
                        ))}
                        <p className="text-base ml-2">(5)</p>
                    </div>

                    <div className="mt-6">
                        <p className="text-gray-500/70 line-through">MRP: {currency}{product.price}</p>
                        <p className="text-2xl font-medium">MRP: {currency}{product.offerPrice}</p>
                        <span className="text-gray-500/70">(inclusive of all taxes)</span>
                    </div>

                    <p className="text-base font-medium mt-6">About Product</p>
                    <ul className="list-disc ml-4 text-gray-500/70">
                        {product.description.map((desc, index) => (
                            <li key={index}>{desc}</li>
                        ))}
                    </ul>

                    <div className="flex items-center mt-10 gap-4 text-base">
                        <button onClick={() => addToCart(product._id)} className="w-full py-3.5 cursor-pointer font-medium bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition">
                            Add to Cart
                        </button>
                        <button onClick={() => { addToCart(product._id); navigate("/cart") }} className="w-full py-3.5 cursor-pointer font-medium bg-primary text-white hover:bg-primary-dull transition">
                            Buy now
                        </button>
                    </div>

                    {/* ✅ [4] UPDATED WISHLIST BUTTON */}
                    <button 
                        onClick={handleAddToWishlist} 
                        disabled={loadingWishlist}
                        className={`w-full mt-3 py-3.5 cursor-pointer font-medium border transition 
                            ${isWishlisted ? 'border-red-500 text-red-500 hover:bg-red-100' 
                                           : 'border-primary text-primary hover:bg-primary/10'}`}
                    >
                        {loadingWishlist
                            ? "Processing..."
                            : isWishlisted
                                ? "❤️ Remove from Wishlist"
                                : "🤍 Save to Wishlist"
                        }
                    </button>
                </div>
            </div>

            <div className="flex flex-col mt-20 items-center">
                <div className="flex flex-col items-center w-max">
                    <p className="font-medium text-3xl">Related Products</p>
                    <div className="w-20 h-0.5 bg-primary rounded-full mt-2"></div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6 w-full">
                    {relatedProducts.filter((product) => product.inStock).map((product, index) => (
                        <ProductCard key={index} product={product} />
                    ))}
                </div>
                <button onClick={() => { navigate('/products'); scrollTo(0, 0) }} className="mx-auto cursor-pointer px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10 transition">See more</button>
            </div>
        </div>
    );
};

export default ProductDetails;
