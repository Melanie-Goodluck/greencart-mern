import React, { useState, useEffect } from "react";
import { assets, categories } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const AddProduct = () => {
  const [files, setFiles] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { axios, editingProduct, setEditingProduct, navigate } = useAppContext();

  // Check if we're in edit mode
  const isEditMode = editingProduct !== null;

  // Pre-fill form when editing
  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || "");
      setDescription(
        Array.isArray(editingProduct.description) 
          ? editingProduct.description.join("\n")
          : editingProduct.description || ""
      );
      setCategory(editingProduct.category || "");
      setPrice(editingProduct.price || "");
      setOfferPrice(editingProduct.offerPrice || "");
      
      // For existing images, we'll show them but not set as files
      // since files are for new uploads only
      setFiles([]);
    }
  }, [editingProduct]);

  const onSubmitHandler = async (event) => {
    setIsLoading(true);
    try {
      event.preventDefault();

      if (isEditMode) {
        // Update existing product
        const updateData = {
          name,
          description: description.split("\n"),
          category,
          price,
          offerPrice,
        };

        // Only include images if new ones are uploaded
        const formData = new FormData();
        formData.append("productData", JSON.stringify(updateData));
        
        // Add new images if any
        if (files.some(file => file)) {
          for (let i = 0; i < files.length; i++) {
            if (files[i]) {
              formData.append("images", files[i]);
            }
          }
        }

        const { data } = await axios.put(
          `/api/seller/product/${editingProduct._id}`, 
          files.some(file => file) ? formData : updateData,
          {
            headers: files.some(file => file) 
              ? { 'Content-Type': 'multipart/form-data' }
              : { 'Content-Type': 'application/json' }
          }
        );

        if (data.success) {
          toast.success(data.message);
          // Clear editing state and navigate back
          setEditingProduct(null);
          navigate('/seller/product-list');
        } else {
          toast.error(data.message);
        }
      } else {
        // Add new product (existing logic)
        const productData = {
          name,
          description: description.split("\n"),
          category,
          price,
          offerPrice,
        };

        const formData = new FormData();
        formData.append("productData", JSON.stringify(productData));
        for (let i = 0; i < files.length; i++) {
          if (files[i]) {
            formData.append("images", files[i]);
          }
        }

        const { data } = await axios.post("/api/product/add", formData);
        if (data.success) {
          toast.success(data.message);
          // Reset form
          setName("");
          setDescription("");
          setCategory("");
          setPrice("");
          setOfferPrice("");
          setFiles([]);
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (isEditMode) {
      setEditingProduct(null);
      navigate('/product-list');
    } else {
      // Reset form for add mode
      setName("");
      setDescription("");
      setCategory("");
      setPrice("");
      setOfferPrice("");
      setFiles([]);
    }
  };

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col justify-between">
      <form
        onSubmit={onSubmitHandler}
        className="md:p-10 p-4 space-y-5 max-w-lg"
      >
        {/* Header with title and cancel button for edit mode */}
        {isEditMode && (
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Edit Product</h2>
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        )}

        <div>
          <p className="text-base font-medium">Product Image</p>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            {Array(4)
              .fill("")
              .map((_, index) => (
                <label key={index} htmlFor={`image${index}`}>
                  <input
                    onChange={(e) => {
                      const updatedFiles = [...files];
                      updatedFiles[index] = e.target.files[0];
                      setFiles(updatedFiles);
                    }}
                    accept="image/*"
                    type="file"
                    id={`image${index}`}
                    hidden
                  />
                  <img
                    className="max-w-24 cursor-pointer border rounded"
                    src={
                      files[index]
                        ? URL.createObjectURL(files[index])
                        : (isEditMode && editingProduct.image && editingProduct.image[index])
                        ? editingProduct.image[index]
                        : assets.upload_area
                    }
                    alt="uploadArea"
                    width={100}
                    height={100}
                  />
                  {isEditMode && editingProduct.image && editingProduct.image[index] && !files[index] && (
                    <p className="text-xs text-gray-500 mt-1">Current image</p>
                  )}
                </label>
              ))}
          </div>
          {isEditMode && (
            <p className="text-sm text-gray-500 mt-2">
              Upload new images to replace existing ones, or leave empty to keep current images.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1 max-w-md">
          <label className="text-base font-medium" htmlFor="product-name">
            Product Name
          </label>
          <input
            onChange={(e) => setName(e.target.value)}
            value={name}
            id="product-name"
            type="text"
            placeholder="Type here"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
            required
          />
        </div>

        <div className="flex flex-col gap-1 max-w-md">
          <label
            className="text-base font-medium"
            htmlFor="product-description"
          >
            Product Description
          </label>
          <textarea
            onChange={(e) => setDescription(e.target.value)}
            value={description}
            id="product-description"
            rows={4}
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
            placeholder="Type here"
          ></textarea>
        </div>

        <div className="w-full flex flex-col gap-1">
          <label className="text-base font-medium" htmlFor="category">
            Category
          </label>
          <select
            onChange={(e) => setCategory(e.target.value)}
            value={category}
            id="category"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
          >
            <option value="">Select Category</option>
            {categories.map((item, index) => (
              <option key={index} value={item.path}>
                {item.path}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-5 flex-wrap">
          <div className="flex-1 flex flex-col gap-1 w-32">
            <label className="text-base font-medium" htmlFor="product-price">
              Product Price
            </label>
            <input
              onChange={(e) => setPrice(e.target.value)}
              value={price}
              id="product-price"
              type="number"
              placeholder="0"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              required
            />
          </div>
          <div className="flex-1 flex flex-col gap-1 w-32">
            <label className="text-base font-medium" htmlFor="offer-price">
              Offer Price
            </label>
            <input
              onChange={(e) => setOfferPrice(e.target.value)}
              value={offerPrice}
              id="offer-price"
              type="number"
              placeholder="0"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              required
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className={`flex items-center justify-center gap-2 px-8 py-2.5 font-medium rounded 
            ${isLoading ? "bg-gray-400 cursor-not-allowed" : "bg-primary text-white"}
          `}
          >
            {isLoading && (
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            )}
            {isLoading 
              ? (isEditMode ? "Updating..." : "Adding...") 
              : (isEditMode ? "UPDATE" : "ADD")
            }
          </button>

          {isEditMode && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-8 py-2.5 font-medium rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={isLoading}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AddProduct;