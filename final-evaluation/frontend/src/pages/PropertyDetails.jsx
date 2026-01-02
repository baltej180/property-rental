import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { authFetch } from "@/lib/api";
import { getUserProfile, bookProperty, getPropertyById, postReview } from "@/lib/propertyApi";
import { Button } from "@/components/ui/button";
import PropertyImage from "@/components/PropertyImage";

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [bookingStatus, setBookingStatus] = useState("");
  const [owner, setOwner] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [reviewUsers, setReviewUsers] = useState({});
  const [bookingTotal, setBookingTotal] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  // Review form state
  const [approvedBooking, setApprovedBooking] = useState(null);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFormError, setReviewFormError] = useState("");
  const [reviewFormSuccess, setReviewFormSuccess] = useState(false);

  useEffect(() => {
    async function fetchProperty() {
      setLoading(true);
      setError("");
      try {
        const found = await getPropertyById(id);
        setProperty(found);
        // Fetch owner info if property found
        if (found && found.owner) {
          try {
            const ownerRes = await authFetch(`http://localhost:3000/profile/user/${found.owner}`);
            if (ownerRes.ok) {
              const ownerData = await ownerRes.json();
              setOwner(ownerData);
            } else {
              setOwner(null);
            }
          } catch {
            setOwner(null);
          }
        } else {
          setOwner(null);
        }
      } catch {
        setError("Could not load property.");
      } finally {
        setLoading(false);
      }
    }
    fetchProperty();
    // Fetch reviews
    async function fetchReviews() {
      setReviewsLoading(true);
      setReviewsError("");
      try {
        const res = await fetch(`http://localhost:3000/reviews/${id}`);
        if (!res.ok) throw new Error("Failed to fetch reviews");
        const data = await res.json();
        setReviews(data);
        // Fetch user info for each review
        const userIds = Array.from(new Set(data.map(r => r.userId)));
        const usersMap = {};
        await Promise.all(userIds.map(async (uid) => {
          try {
            const userRes = await authFetch(`http://localhost:3000/profile/user/${uid}`);
            if (userRes.ok) {
              const userData = await userRes.json();
              usersMap[uid] = userData.name;
            }
          } catch {
            // ignore user fetch errors
          }
        }));
        setReviewUsers(usersMap);
      } catch {
        setReviewsError("Could not load reviews.");
        setReviews([]);
        setReviewUsers({});
      } finally {
        setReviewsLoading(false);
      }
    }
    fetchReviews();
  }, [id]);

  useEffect(() => {
    async function fetchUser() {
      try {
        const profile = await getUserProfile();
        setUser(profile);
      } catch {
        setUser(null);
      }
    }
    if (localStorage.getItem("token")) fetchUser();
  }, []);

  // Fetch approved booking for this user and property to allow review
  useEffect(() => {
    async function fetchApprovedBooking() {
      if (!user || user.isOwner) {
        setApprovedBooking(null);
        return;
      }
      try {
        const res = await authFetch("http://localhost:3000/bookings/my-bookings");
        if (!res.ok) return;
        const bookings = await res.json();
        // Find an approved booking for this property that hasn't been reviewed
        const approved = bookings.find(b => b.propertyId === id && b.bookingStatus === "approved");
        if (approved) {
          // Check if already reviewed
          const alreadyReviewed = reviews.some(r => r.bookingId === approved._id);
          if (!alreadyReviewed) {
            setApprovedBooking(approved);
          } else {
            setApprovedBooking(null);
          }
        } else {
          setApprovedBooking(null);
        }
      } catch {
        setApprovedBooking(null);
      }
    }
    fetchApprovedBooking();
  }, [user, id, reviews]);

  useEffect(() => {
    setEditForm(null); // reset edit form on property change
  }, [id]);

  // Calculate total price when dates change
  function handleDateChange(e) {
    const form = e.target.form || e.target.closest('form');
    if (!form) return;
    const startDate = form.startDate.value;
    const endDate = form.endDate.value;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diff = (end - start) / (1000 * 60 * 60 * 24);
      if (diff > 0) {
        setBookingTotal(property.price * diff);
      } else {
        setBookingTotal(null);
      }
    } else {
      setBookingTotal(null);
    }
  }

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingStatus("loading");
    const formData = new FormData(e.target);
    const startDate = formData.get("startDate");
    const endDate = formData.get("endDate");
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = (end - start) / (1000 * 60 * 60 * 24);
    const totalPrice = diff > 0 ? property.price * diff : property.price;
    const res = await bookProperty({
      propertyId: id,
      startDate,
      endDate,
      totalPrice,
    });
    if (res.message && res.message.toLowerCase().includes("success")) {
      setBookingStatus("success");
    } else if (res.message && res.message.toLowerCase().includes("pending booking")) {
      setBookingStatus("You already have a pending booking for these dates. Please wait for approval or cancel your pending booking.");
    } else if (res.message && res.message.toLowerCase().includes("approved booking")) {
      setBookingStatus("You already have an approved booking for these dates.");
    } else if (res.message && res.message.toLowerCase().includes("already booked for the selected dates")) {
      setBookingStatus("This property is already booked for the selected dates.");
    } else {
      setBookingStatus(res.message || "error");
    }
  };

  function handleEditImageChange(e) {
    const file = e.target.files[0];
    setEditImageFile(file);
    if (file) {
      setEditImagePreview(URL.createObjectURL(file));
    } else {
      setEditImagePreview(null);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    setEditError("");
    setEditSuccess("");
    let imageUrl = property.imageUrl || "";
    if (editImageFile) {
      const formData = new FormData();
      formData.append("image", editImageFile);
      const res = await authFetch("http://localhost:3000/properties/upload-image", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        imageUrl = data.imageUrl;
      } else {
        setEditError(data.message || "Image upload failed");
        return;
      }
    }
    try {
      const payload = {
        ...editForm,
        price: Number(editForm.price),
        size: Number(editForm.size),
        amenities: typeof editForm.amenities === "string" ? editForm.amenities.split(",").map(a => a.trim()).filter(Boolean) : editForm.amenities,
        ...(imageUrl ? { imageUrl } : {}),
      };
      const res = await authFetch(`http://localhost:3000/properties/update-property?propertyId=${property._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.updatedProperty) {
        setEditSuccess("Property updated!");
        setProperty(data.updatedProperty);
        setEditMode(false);
      } else {
        setEditError(data.message || "Failed to update property");
      }
    } catch {
      setEditError("Failed to update property");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this property? This action cannot be undone.")) return;
    setDeleteLoading(true);
    setEditError("");
    try {
      const res = await authFetch(`http://localhost:3000/properties/${property._id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.message && data.message.toLowerCase().includes("deleted")) {
        setDeleteLoading(false);
        navigate("/profile");
      } else {
        setEditError(data.message || "Failed to delete property");
        setDeleteLoading(false);
      }
    } catch {
      setEditError("Failed to delete property");
      setDeleteLoading(false);
    }
  }

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]">Loading...</div>;
  if (error || !property) return <div className="flex justify-center items-center min-h-[60vh] text-red-500">{error || "Property not found."}</div>;

  return (
    <div className="py-10 min-h-[80vh] w-full bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
        {/* Image section */}
        <div className="md:w-2/5 w-full h-80 md:h-[32rem] flex items-center justify-center bg-gradient-to-tr from-gray-100 to-gray-300 rounded-3xl shadow-xl overflow-hidden">
          <PropertyImage imageUrl={property.imageUrl} alt={property.title || 'Property'} />
        </div>
        {/* Details section */}
        <div className="md:w-3/5 w-full p-10 flex flex-col gap-6 bg-white rounded-3xl shadow-2xl border border-gray-100">
          {/* Owner edit/delete controls */}
          {user && user.isOwner && user._id === property.owner && !editMode && (
            <div className="flex gap-3 mb-2">
              <Button variant="outline" onClick={() => { setEditForm({ ...property, amenities: property.amenities.join(", ") }); setEditMode(true); }}>Edit</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={deleteLoading}>{deleteLoading ? "Deleting..." : "Delete"}</Button>
              {editError && <span className="text-red-500 ml-2">{editError}</span>}
            </div>
          )}
          {/* Edit form */}
          {editMode && (
            <form className="flex flex-col gap-3 mb-4" onSubmit={handleEditSubmit}>
              <h3 className="text-xl font-bold">Edit Property</h3>
              <input name="title" type="text" placeholder="Title" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} required className="border rounded px-3 py-2" />
              <textarea name="description" placeholder="Description" value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} required className="border rounded px-3 py-2" />
              <input name="location" type="text" placeholder="Location" value={editForm.location} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))} required className="border rounded px-3 py-2" />
              <input name="price" type="number" placeholder="Price" value={editForm.price} onChange={e => setEditForm(f => ({ ...f, price: e.target.value }))} required className="border rounded px-3 py-2" />
              <input name="type" type="text" placeholder="Type (e.g. Apartment)" value={editForm.type} onChange={e => setEditForm(f => ({ ...f, type: e.target.value }))} required className="border rounded px-3 py-2" />
              <input name="size" type="number" placeholder="Size (sqft)" value={editForm.size} onChange={e => setEditForm(f => ({ ...f, size: e.target.value }))} required className="border rounded px-3 py-2" />
              <label className="flex items-center gap-2">
                <input name="availabilityStatus" type="checkbox" checked={editForm.availabilityStatus} onChange={e => setEditForm(f => ({ ...f, availabilityStatus: e.target.checked }))} />
                Available
              </label>
              <input name="amenities" type="text" placeholder="Amenities (comma separated)" value={editForm.amenities} onChange={e => setEditForm(f => ({ ...f, amenities: e.target.value }))} className="border rounded px-3 py-2" />
              <input type="file" accept="image/*" onChange={handleEditImageChange} className="border rounded px-3 py-2" />
              {editImagePreview && (
                <img src={editImagePreview} alt="Preview" className="w-24 h-24 object-cover rounded mb-2" />
              )}
              {editError && <div className="text-red-500 text-sm">{editError}</div>}
              {editSuccess && <div className="text-green-600 text-sm">{editSuccess}</div>}
              <div className="flex gap-2">
                <Button type="submit">Save</Button>
                <Button variant="outline" type="button" onClick={() => setEditMode(false)}>Cancel</Button>
              </div>
            </form>
          )}
          <h2 className="text-4xl font-extrabold mb-2 text-black leading-tight">{property.title}</h2>
          <div className="flex items-center gap-3 text-gray-700 text-lg">
            <span className="inline-block w-2 h-2 bg-gray-400 rounded-full"></span>
            {property.location}
          </div>
          <div className="flex gap-6 text-gray-500 text-base">
            <span>{property.type}</span>
            <span>•</span>
            <span>{property.size} sqft</span>
          </div>
          <div className="text-black font-bold text-3xl mb-2">${property.price}</div>
          <div className="text-gray-800 text-lg mb-2 leading-relaxed">{property.description}</div>
          <div className="flex flex-wrap gap-2 mb-2">
            {property.amenities && property.amenities.map((a, i) => (
              <span key={i} className="bg-gray-100 text-black px-3 py-1 rounded-full text-xs border border-gray-300 font-medium shadow-sm">{a}</span>
            ))}
          </div>
          <div className="flex items-center gap-2 text-yellow-500 font-semibold text-xl mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20" className="w-6 h-6"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z"/></svg>
            {property.averageRating ? property.averageRating.toFixed(1) : "N/A"}
          </div>
          {owner && (
            <div className="mb-2 p-4 bg-gray-100 rounded-xl border border-gray-300 shadow flex flex-col gap-1">
              <div className="text-xs text-black mb-1 uppercase tracking-wide font-semibold">Listed by</div>
              <div className="font-semibold text-gray-800 text-lg">{owner.name}</div>
              <div className="text-xs text-gray-600">Email: {owner.email}</div>
              <div className="text-xs text-gray-600">Phone: {owner.phone}</div>
            </div>
          )}
          {user && user.isOwner === false && (
            <form className="flex flex-col gap-3 mt-2" onSubmit={handleBook}>
              <div className="flex gap-4">
                <div className="flex flex-col flex-1">
                  <label className="text-xs text-gray-500">Start Date</label>
                  <input type="date" name="startDate" required min={new Date().toISOString().split('T')[0]} className="border rounded px-2 py-1" onChange={handleDateChange} />
                </div>
                <div className="flex flex-col flex-1">
                  <label className="text-xs text-gray-500">End Date</label>
                  <input type="date" name="endDate" required min={new Date().toISOString().split('T')[0]} className="border rounded px-2 py-1" onChange={handleDateChange} />
                </div>
              </div>
              {bookingTotal !== null && (
                <div className="text-right text-base font-semibold text-blue-700">Total: ${bookingTotal}</div>
              )}
              <Button className="mt-2 w-full text-lg py-2" type="submit" disabled={bookingStatus === "loading" || bookingStatus === "success"}>
                {bookingStatus === "loading" ? "Booking..." : bookingStatus === "success" ? "Booked!" : "Book Now"}
              </Button>
            </form>
          )}
          {user && user.isOwner === false && bookingStatus && bookingStatus !== "loading" && bookingStatus !== "success" && (
            <div className="text-red-500 text-sm mt-1">{bookingStatus}</div>
          )}
          {/* Reviews Section */}
          <div className="mt-8">
            <div className="font-semibold text-xl mb-3 text-gray-800">Reviews</div>
            
            {/* Review Form - Show if user has an approved booking for this property */}
            {approvedBooking && !reviewFormSuccess && (
              <form 
                className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-100"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setReviewSubmitting(true);
                  setReviewFormError("");
                  const form = e.target;
                  const rating = Number(form.rating.value);
                  const comment = form.comment.value;
                  try {
                    const res = await postReview({ 
                      propertyId: id, 
                      rating, 
                      comment, 
                      bookingId: approvedBooking._id 
                    });
                    if (res.message && res.message.toLowerCase().includes("success")) {
                      setReviewFormSuccess(true);
                      setApprovedBooking(null);
                      form.reset();
                      // Refresh reviews
                      const reviewsRes = await fetch(`http://localhost:3000/reviews/${id}`);
                      if (reviewsRes.ok) {
                        const newReviews = await reviewsRes.json();
                        setReviews(newReviews);
                      }
                    } else {
                      setReviewFormError(res.message || "Failed to submit review");
                    }
                  } catch (err) {
                    setReviewFormError("Error: " + (err.message || "Network error"));
                  } finally {
                    setReviewSubmitting(false);
                  }
                }}
              >
                <div className="font-semibold text-lg mb-2 text-gray-800">Write a Review</div>
                <div className="text-sm text-gray-600 mb-3">Share your experience with this property</div>
                <div className="flex gap-2 items-center mb-3">
                  <label className="text-sm font-medium">Rating:</label>
                  <select name="rating" required className="border rounded px-3 py-2">
                    <option value="">Select Rating</option>
                    {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <textarea 
                  name="comment" 
                  required 
                  placeholder="Write your review here..." 
                  className="w-full border rounded px-3 py-2 mb-3" 
                  rows={3}
                ></textarea>
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={reviewSubmitting}
                >
                  {reviewSubmitting ? "Submitting..." : "Submit Review"}
                </Button>
                {reviewFormError && <div className="text-red-500 text-sm mt-2">{reviewFormError}</div>}
              </form>
            )}
            {reviewFormSuccess && (
              <div className="bg-green-50 text-green-700 rounded-lg p-4 mb-4 border border-green-200">
                ✓ Thank you! Your review has been submitted successfully.
              </div>
            )}
            
            {reviewsLoading ? (
              <div className="text-gray-400 text-sm">Loading reviews...</div>
            ) : reviewsError ? (
              <div className="text-red-500 text-sm">{reviewsError}</div>
            ) : reviews.length === 0 ? (
              <div className="text-gray-400 text-sm">No reviews yet.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {reviews.map((review) => (
                  <div key={review._id} className="bg-gray-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-yellow-500 font-bold text-lg">★ {review.rating}</span>
                      <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-gray-800 text-base mb-1">{review.comment}</div>
                    <div className="text-xs text-gray-500">By {reviewUsers[review.userId] ? reviewUsers[review.userId] : `User: ${review.userId}`}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
