import React, { useState, useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const SellerLogin = () => {
  const { isSeller, setIsSeller, axios, navigate } = useAppContext();

  const [authState, setAuthState] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // ✅ loading state
  const [showPassword, setShowPassword] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true); // ✅ start loader
    try {
      const url = `/api/seller/${authState}`;
      const payload =
        authState === "register"
          ? { name, email, password }
          : { email, password };
      const { data } = await axios.post(url, payload);

      if (data.success) {
        if (authState === "register") {
          toast.success("Registration successful! Please log in.");
          setAuthState("login");
        } else {
          setIsSeller(true);
          toast.success("Login successful");

          // Optional: fetch seller status
          try {
            const statusRes = await axios.get("/api/seller/status", {
              headers: {
                Authorization: `Bearer ${data.token}`,
              },
            });
            console.log("Seller status:", statusRes.data);
          } catch (statusError) {
            console.error(
              "Error fetching seller status:",
              statusError.response?.data?.message || statusError.message
            );
          }
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false); // ✅ stop loader
    }
  };

  useEffect(() => {
    if (isSeller) {
      navigate("/seller");
    }
  }, [isSeller]);

  return (
    !isSeller && (
      <form
        onSubmit={onSubmitHandler}
        className="min-h-screen flex items-center text-sm text-gray-600"
      >
        <div className="flex flex-col gap-5 m-auto items-start p-8 py-12 min-w-80 sm:min-w-88 rounded-lg shadow-xl border border-gray-200">
          <p className="text-2xl font-medium m-auto">
            <span className="text-primary">Seller</span>{" "}
            {authState === "login" ? "Login" : "Sign Up"}
          </p>

          {authState === "register" && (
            <div className="w-full">
              <p>Name</p>
              <input
                type="text"
                placeholder="Seller's name"
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="w-full">
            <p>Email</p>
            <input
              type="email"
              placeholder="Enter your email"
              className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="w-full">
            <p>Password</p>
            <div className="relative">
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                placeholder="type here"
                className="border border-gray-200 rounded w-full p-2 pr-10 mt-1 outline-primary"
                type={showPassword ? "text" : "password"}
                required
              />
              <span
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xl cursor-pointer select-none"
              >
                {showPassword ? "🙈" : "👁️"}
              </span>
            </div>
          </div>

          <p>
            {authState === "register" ? (
              <>
                Already have an account?{" "}
                <span
                  onClick={() => setAuthState("login")}
                  className="text-primary cursor-pointer"
                >
                  Login
                </span>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <span
                  onClick={() => setAuthState("register")}
                  className="text-primary cursor-pointer"
                >
                  Sign Up
                </span>
              </>
            )}
          </p>

          <button
            type="submit"
            disabled={loading}
            className={`bg-primary text-white w-full py-2 rounded-md cursor-pointer transition-all ${
              loading ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {loading
              ? authState === "register"
                ? "Creating..."
                : "Logging in..."
              : authState === "register"
              ? "Create Account"
              : "Login"}
          </button>
        </div>
      </form>
    )
  );
};

export default SellerLogin;
