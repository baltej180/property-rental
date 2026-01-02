import React, { useState } from "react";
import { authFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const AddProperty = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    price: "",
    type: "",
    size: "",
    availabilityStatus: true,
    amenities: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    let imageUrl = "";
    if (imageFile) {
      const formData = new FormData();
      formData.append("image", imageFile);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/properties/upload-image", {
        method: "POST",
        headers: { token: token || "" },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        imageUrl = data.imageUrl;
      } else {
        setError(data.message || "Image upload failed");
        return;
      }
    }
    const payload = {
      ...form,
      price: Number(form.price),
      size: Number(form.size),
      amenities: form.amenities.split(",").map((a) => a.trim()).filter(Boolean),
      ...(imageUrl ? { imageUrl } : {}),
    };
    try {
      const res = await authFetch("http://localhost:3000/properties/list-property", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.message && data.message.toLowerCase().includes("listed")) {
        setSuccess("Property added successfully!");
        setTimeout(() => navigate("/properties"), 1200);
      } else {
        setError(data.message || "Failed to add property");
      }
    } catch (err) {
      setError("Failed to add property. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <h2 className="text-3xl font-bold mb-6">Add New Property</h2>
      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-8 w-full max-w-lg flex flex-col gap-4">
        <input name="title" type="text" placeholder="Title" value={form.title} onChange={handleChange} required className="border rounded px-3 py-2" />
        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="location" type="text" placeholder="Location" value={form.location} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="type" type="text" placeholder="Type (e.g. Apartment)" value={form.type} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="size" type="number" placeholder="Size (sqft)" value={form.size} onChange={handleChange} required className="border rounded px-3 py-2" />
        <label className="flex items-center gap-2">
          <input name="availabilityStatus" type="checkbox" checked={form.availabilityStatus} onChange={handleChange} />
          Available
        </label>
        <input name="amenities" type="text" placeholder="Amenities (comma separated)" value={form.amenities} onChange={handleChange} className="border rounded px-3 py-2" />
        <input type="file" accept="image/*" onChange={handleImageChange} className="border rounded px-3 py-2" />
        {imagePreview && (
          <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover rounded mb-2" />
        )}
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-600 text-sm">{success}</p>}
        <Button type="submit" className="w-full">Add Property</Button>
      </form>
    </div>
  );
};

export default AddProperty;
