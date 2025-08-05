import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { v4 as uuidv4 } from "uuid";
import { useAppContext } from "../context/AppContext";

const CustomerProfile = () => {
  const { axios, setUser } = useAppContext();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Address management states
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState({
    id: "",
    street: "",
    city: "",
    state: "",
    zip: "",
  });
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Fetch user profile and addresses on load
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get("/api/user/profile");
        if (data.success) {
          setName(data.user.name);
          setEmail(data.user.email);
        }
      } catch (error) {
        toast.error("Failed to load profile");
      }
    };

    const fetchAddresses = async () => {
      try {
        const { data } = await axios.get("/api/user/addresses");
        if (data.success) {
          setAddresses(data.addresses);
        }
      } catch (error) {
        toast.error("Failed to load addresses");
      }
    };

    fetchProfile();
    fetchAddresses();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.put("/api/user/profile", {
        name,
        password: password || undefined,
      });

      if (data.success) {
        toast.success("Profile updated");
        setUser(data.user);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  // Address form input change
  const handleAddressChange = (e) => {
    setAddressForm({ ...addressForm, [e.target.name]: e.target.value });
  };

  // Submit new or updated address
  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditingAddress) {
        const { data } = await axios.put(
          `/api/user/addresses/${addressForm.id}`,
          addressForm
        );
        if (data.success) {
          setAddresses(data.addresses);
          toast.success("Address updated");
        }
      } else {
        const newId = uuidv4();
        const { data } = await axios.post("/api/user/addresses", {
          ...addressForm,
          id: newId,
        });
        if (data.success) {
          setAddresses(data.addresses);
          toast.success("Address added");
        }
      }
      setIsEditingAddress(false);
      setAddressForm({ id: "", street: "", city: "", state: "", zip: "" });
    } catch (err) {
      toast.error("Address save failed");
    }
  };

  // Edit address
  const editAddress = (addr) => {
    setAddressForm(addr);
    setIsEditingAddress(true);
  };

  // Delete address
  const deleteAddress = async (id) => {
    try {
      const { data } = await axios.delete(`/api/user/addresses/${id}`);
      if (data.success) {
        setAddresses(data.addresses);
        toast.success("Address deleted");
      }
    } catch (err) {
      toast.error("Failed to delete address");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-4 shadow rounded bg-white">
      <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>

      {/* Profile Form */}
      <form onSubmit={handleUpdate} className="space-y-4 mb-10">
        <input
          type="text"
          placeholder="Full Name"
          className="w-full border p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Email (read-only)"
          className="w-full border p-2 rounded bg-gray-100 text-gray-500"
          value={email}
          readOnly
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
          className="bg-green-600 text-white w-full py-2 rounded hover:bg-green-700"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </form>

      {/* Address Management */}
      <h2 className="text-lg font-semibold mb-2">Manage Addresses</h2>
      <form onSubmit={handleAddressSubmit} className="space-y-2 mb-6">
        <input
          type="text"
          name="street"
          value={addressForm.street}
          onChange={handleAddressChange}
          placeholder="Street"
          className="border p-2 w-full"
          required
        />
        <input
          type="text"
          name="city"
          value={addressForm.city}
          onChange={handleAddressChange}
          placeholder="City"
          className="border p-2 w-full"
          required
        />
        <input
          type="text"
          name="state"
          value={addressForm.state}
          onChange={handleAddressChange}
          placeholder="State"
          className="border p-2 w-full"
          required
        />
        <input
          type="text"
          name="zip"
          value={addressForm.zip}
          onChange={handleAddressChange}
          placeholder="Zip Code"
          className="border p-2 w-full"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white w-full py-2 rounded hover:bg-blue-700"
        >
          {isEditingAddress ? "Update Address" : "Add Address"}
        </button>
      </form>

      <h3 className="text-md font-semibold mb-2">Your Saved Addresses</h3>
      {addresses.length === 0 ? (
        <p className="text-gray-500">No addresses added yet.</p>
      ) : (
        <ul className="space-y-2">
          {addresses.map((a) => (
            <li
              key={a.id}
              className="border p-3 rounded shadow flex justify-between items-center"
            >
              <div>
                <p>
                  {a.street}, {a.city}, {a.state} - {a.zip}
                </p>
              </div>
              <div className="space-x-2">
                <button
                  onClick={() => editAddress(a)}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteAddress(a.id)}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomerProfile;
