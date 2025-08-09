import React, { useState } from "react";
import { signup } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Signup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    isOwner: false,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const res = await signup(form);
    if (res.message && res.message.includes("successfully")) {
      setSuccess(res.message);
      setTimeout(() => {
        window.dispatchEvent(new Event("authchange"));
        navigate("/login");
      }, 1200);
    } else {
      setError(res.message || "Signup failed");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <h2 className="text-3xl font-bold mb-6">Create an Account</h2>
      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md flex flex-col gap-4">
        <input name="name" type="text" placeholder="Name" value={form.name} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required className="border rounded px-3 py-2" />
        <input name="phone" type="text" placeholder="Phone" value={form.phone} onChange={handleChange} required className="border rounded px-3 py-2" />
        <label className="flex items-center gap-2">
          <input name="isOwner" type="checkbox" checked={form.isOwner} onChange={handleChange} />
          Register as Property Owner
        </label>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-600 text-sm">{success}</p>}
        <Button type="submit" className="w-full">Sign Up</Button>
        <p className="text-center text-sm mt-2">Already have an account? <a href="/login" className="text-blue-700 underline">Login</a></p>
      </form>
    </div>
  );
};

export default Signup;
