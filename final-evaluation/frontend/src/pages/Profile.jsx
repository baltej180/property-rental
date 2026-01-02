import React, { useEffect, useState } from "react";
import { authFetch } from "@/lib/api";
import { getBookingsForOwnerProperty, updateBookingStatus, postReview, cancelBooking, getMyReviews } from "@/lib/propertyApi";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import PropertyImage from "@/components/PropertyImage";
import { Link } from "react-router-dom";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [ownerBookings, setOwnerBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const [bookingTenants, setBookingTenants] = useState({});
  const [tenantBookings, setTenantBookings] = useState([]);
  const [tenantBookingsLoading, setTenantBookingsLoading] = useState(false);
  const [tenantBookingsError, setTenantBookingsError] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewedBookings, setReviewedBookings] = useState([]);
  const [cancelingBookingId, setCancelingBookingId] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [openCancelDialogId, setOpenCancelDialogId] = useState("");
  const [activeTab, setActiveTab] = useState("bookings");
  const [ownerProperties, setOwnerProperties] = useState([]);
  const [tenantTab, setTenantTab] = useState("bookings");
  const [myReviews, setMyReviews] = useState([]);
  const [myReviewsLoading, setMyReviewsLoading] = useState(false);
  const [myReviewsError, setMyReviewsError] = useState("");
  const [queries, setQueries] = useState([]);
  const [queriesLoading, setQueriesLoading] = useState(false);
  const [answerText, setAnswerText] = useState({});
  const [answeringId, setAnsweringId] = useState("");

  useEffect(() => {
    async function fetchProfileAndBookings() {
      setLoading(true);
      setError("");
      try {
        const res = await authFetch("http://localhost:3000/profile/my-profile");
        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();
        setUser(data);
        // Only fetch bookings and properties if owner
        if (data.isOwner) {
          setBookingsLoading(true);
          setBookingsError("");
          try {
            const propertiesRes = await authFetch("http://localhost:3000/properties/all-properties");
            if (!propertiesRes.ok) throw new Error("Failed to fetch properties");
            const properties = await propertiesRes.json();
            const ownerProps = properties.filter(p => p.owner === data._id);
            setOwnerProperties(ownerProps);
            const ownerProperties = ownerProps;
            let allBookings = [];
            let tenantIds = new Set();
            for (const prop of ownerProperties) {
              try {
                const bookings = await getBookingsForOwnerProperty(prop._id);
                if (Array.isArray(bookings)) {
                  allBookings = allBookings.concat(bookings.map(b => ({ ...b, property: prop })));
                  bookings.forEach(b => tenantIds.add(b.userId));
                }
              } catch {
                // ignore property bookings fetch errors
              }
            }
            setOwnerBookings(allBookings);
            // Fetch tenant names
            const tenantsMap = {};
            await Promise.all(Array.from(tenantIds).map(async (tid) => {
              try {
                const res = await authFetch(`http://localhost:3000/profile/user/${tid}`);
                if (res.ok) {
                  const tdata = await res.json();
                  tenantsMap[tid] = tdata.name;
                }
              } catch {
                // ignore
              }
            }));
            setBookingTenants(tenantsMap);
          } catch {
            setBookingsError("Could not load bookings.");
            setOwnerBookings([]);
            setBookingTenants({});
            setOwnerProperties([]);
          } finally {
            setBookingsLoading(false);
          }
        } else {
          // Fetch tenant bookings
          setTenantBookingsLoading(true);
          setTenantBookingsError("");
          try {
            const bookingsRes = await authFetch("http://localhost:3000/bookings/my-bookings");
            if (!bookingsRes.ok) throw new Error("Failed to fetch bookings");
            const bookings = await bookingsRes.json();
            // Fetch property info for each booking
            const propertyIds = Array.from(new Set(bookings.map(b => b.propertyId)));
            const propertyMap = {};
            const propertiesRes = await authFetch("http://localhost:3000/properties/all-properties");
            if (propertiesRes.ok) {
              const allProperties = await propertiesRes.json();
              propertyIds.forEach(pid => {
                const prop = allProperties.find(p => p._id === pid);
                if (prop) propertyMap[pid] = prop;
              });
            }
            setTenantBookings(bookings.map(b => ({ ...b, property: propertyMap[b.propertyId] })));
          } catch {
            setTenantBookingsError("Could not load your bookings.");
            setTenantBookings([]);
          } finally {
            setTenantBookingsLoading(false);
          }
        }
      } catch {
        setError("Could not load profile. Please login again.");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchProfileAndBookings();
  }, []);

  // Fetch queries for owners
  useEffect(() => {
    async function fetchQueries() {
      if (user && user.isOwner) {
        setQueriesLoading(true);
        try {
          const res = await authFetch("http://localhost:3000/queries/all");
          if (res.ok) {
            const data = await res.json();
            setQueries(data);
          }
        } catch {
          // ignore
        } finally {
          setQueriesLoading(false);
        }
      }
    }
    fetchQueries();
  }, [user]);

  // Handle answering a query
  async function handleAnswerQuery(queryId) {
    if (!answerText[queryId] || !answerText[queryId].trim()) return;
    setAnsweringId(queryId);
    try {
      const res = await authFetch("http://localhost:3000/queries/answer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ queryId, answer: answerText[queryId] }),
      });
      if (res.ok) {
        // Refresh queries
        const refreshRes = await authFetch("http://localhost:3000/queries/all");
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          setQueries(data);
        }
        setAnswerText((prev) => ({ ...prev, [queryId]: "" }));
      }
    } catch {
      // ignore
    } finally {
      setAnsweringId("");
    }
  }

  // Handler for accept/reject booking
  async function handleBookingStatus(bookingId, status) {
    try {
      await updateBookingStatus({ bookingId, status });
      // Re-fetch bookings after update for accuracy
      if (user && user.isOwner) {
        setBookingsLoading(true);
        setBookingsError("");
        try {
          const propertiesRes = await authFetch("http://localhost:3000/properties/all-properties");
          if (!propertiesRes.ok) throw new Error("Failed to fetch properties");
          const properties = await propertiesRes.json();
          const ownerProperties = properties.filter(p => p.owner === user._id);
          let allBookings = [];
          let tenantIds = new Set();
          for (const prop of ownerProperties) {
            try {
              const bookings = await getBookingsForOwnerProperty(prop._id);
              if (Array.isArray(bookings)) {
                allBookings = allBookings.concat(bookings.map(b => ({ ...b, property: prop })));
                bookings.forEach(b => tenantIds.add(b.userId));
              }
            } catch {
              // ignore property bookings fetch errors
            }
          }
          setOwnerBookings(allBookings);
          // Fetch tenant names
          const tenantsMap = {};
          await Promise.all(Array.from(tenantIds).map(async (tid) => {
            try {
              const res = await authFetch(`http://localhost:3000/profile/user/${tid}`);
              if (res.ok) {
                const tdata = await res.json();
                tenantsMap[tid] = tdata.name;
              }
            } catch {
              // ignore
            }
          }));
          setBookingTenants(tenantsMap);
        } catch {
          setBookingsError("Could not load bookings.");
          setOwnerBookings([]);
          setBookingTenants({});
        } finally {
          setBookingsLoading(false);
        }
      }
    } catch {
      // ignore booking status update errors
    }
  }

  useEffect(() => {
    // Fetch bookings already reviewed by this tenant
    async function fetchReviewedBookings() {
      if (!user || user.isOwner) return;
      try {
        // Fetch all reviews for this user
        const res = await authFetch("http://localhost:3000/reviews/my-reviews");
        if (!res.ok) throw new Error();
        const reviews = await res.json();
        setReviewedBookings(reviews.map(r => r.bookingId));
      } catch {
        setReviewedBookings([]);
      }
    }
    fetchReviewedBookings();
  }, [user]);

  useEffect(() => {
    if (user && !user.isOwner && tenantTab === "reviews") {
      setMyReviewsLoading(true);
      setMyReviewsError("");
      getMyReviews()
        .then((reviews) => setMyReviews(reviews))
        .catch(() => setMyReviewsError("Could not load your reviews."))
        .finally(() => setMyReviewsLoading(false));
    }
  }, [user, tenantTab]);

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]">Loading...</div>;
  if (error) return <div className="flex justify-center items-center min-h-[60vh] text-red-500">{error}</div>;
  if (!user) return null;

  if (user && user.isOwner) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-3xl flex flex-col gap-4">
          <h2 className="text-3xl font-bold mb-4 text-center">Owner Profile</h2>
          <div className="flex flex-col gap-2 mb-6">
            <div><span className="font-semibold">Name:</span> {user.name}</div>
            <div><span className="font-semibold">Email:</span> {user.email}</div>
            <div><span className="font-semibold">Phone:</span> {user.phone}</div>
            <div><span className="font-semibold">Role:</span> Property Owner</div>
          </div>
          {/* Tabs */}
          <div className="flex gap-4 mb-6 flex-wrap">
            <button
              className={`px-4 py-2 rounded-full font-semibold border transition-all ${activeTab === "bookings" ? "bg-black text-white border-black" : "bg-gray-100 text-gray-700 border-gray-200"}`}
              onClick={() => setActiveTab("bookings")}
            >
              Bookings for Your Properties
            </button>
            <button
              className={`px-4 py-2 rounded-full font-semibold border transition-all ${activeTab === "properties" ? "bg-black text-white border-black" : "bg-gray-100 text-gray-700 border-gray-200"}`}
              onClick={() => setActiveTab("properties")}
            >
              Your Properties
            </button>
            <button
              className={`px-4 py-2 rounded-full font-semibold border transition-all ${activeTab === "queries" ? "bg-black text-white border-black" : "bg-gray-100 text-gray-700 border-gray-200"}`}
              onClick={() => setActiveTab("queries")}
            >
              Customer Queries
            </button>
          </div>
          {/* Tab Content */}
          {activeTab === "bookings" ? (
            <div className="mt-2">
              <h3 className="text-2xl font-semibold mb-2">Bookings for Your Properties</h3>
              {bookingsLoading ? (
                <div className="text-gray-500">Loading bookings...</div>
              ) : bookingsError ? (
                <div className="text-red-500">{bookingsError}</div>
              ) : ownerBookings.length === 0 ? (
                <div className="text-gray-500">No bookings yet.</div>
              ) : (
                <div className="flex flex-col gap-4">
                  {ownerBookings.map((booking) => (
                    <div key={booking._id} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                      <div className="font-semibold text-lg mb-1">{booking.property?.title || "Property"}</div>
                      <div className="text-sm text-gray-700 mb-1">Tenant: {bookingTenants[booking.userId] || booking.userId}</div>
                      <div className="text-sm text-gray-700 mb-1">From: {new Date(booking.startDate).toLocaleDateString()} To: {new Date(booking.endDate).toLocaleDateString()}</div>
                      <div className="text-sm text-gray-700 mb-1">Total: ${booking.totalPrice}</div>
                      <div className="text-sm mb-2">Status: <span className={booking.bookingStatus === "pending" ? "text-yellow-600" : booking.bookingStatus === "approved" ? "text-green-600" : "text-red-600"}>{booking.bookingStatus}</span></div>
                      {booking.bookingStatus === "pending" && (
                        <div className="flex gap-2">
                          <button className="px-3 py-1 rounded bg-green-500 text-white" onClick={() => handleBookingStatus(booking._id, "approved")}>Accept</button>
                          <button className="px-3 py-1 rounded bg-red-500 text-white" onClick={() => handleBookingStatus(booking._id, "cancelled")}>Reject</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === "properties" ? (
            <div className="mt-2">
              <h3 className="text-2xl font-semibold mb-2">Your Properties</h3>
              {ownerProperties.length === 0 ? (
                <div className="text-gray-500">You have not listed any properties yet.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {ownerProperties.map((p) => (
                    <Link
                      to={`/properties/${p._id}`}
                      key={p._id}
                      className="group block bg-white rounded-2xl shadow border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      <div className="h-40 w-full overflow-hidden rounded-t-2xl relative">
                        <PropertyImage imageUrl={p.imageUrl} alt={p.title} />
                        <span className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">{p.type}</span>
                        {p.averageRating && (
                          <span className="absolute top-3 right-3 bg-yellow-400 text-white text-xs font-bold px-2 py-1 rounded-full shadow flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4 inline"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z"/></svg>
                            {p.averageRating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h2 className="font-bold text-lg text-gray-900 group-hover:text-blue-700 transition line-clamp-1">{p.title}</h2>
                        <div className="flex gap-2 text-gray-500 text-xs mb-1">
                          <span>{p.size} sqft</span>
                        </div>
                        {Array.isArray(p.amenities) && p.amenities.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-1">
                            {p.amenities.slice(0, 3).map((a, i) => (
                              <span key={i} className="bg-blue-50 text-blue-800 px-2 py-1 rounded-full text-xs border border-blue-200 font-medium shadow-sm">{a}</span>
                            ))}
                            {p.amenities.length > 3 && (
                              <span className="text-xs text-gray-400">+{p.amenities.length - 3} more</span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-blue-700 font-bold text-lg">${p.price} <span className="text-xs font-normal text-gray-500">/ night</span></span>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.availabilityStatus ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{p.availabilityStatus ? "Available" : "Unavailable"}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === "queries" ? (
            <div className="mt-2">
              <h3 className="text-2xl font-semibold mb-4">Customer Queries</h3>
              {queriesLoading ? (
                <div className="text-gray-500">Loading queries...</div>
              ) : queries.length === 0 ? (
                <div className="text-gray-500">No customer queries yet.</div>
              ) : (
                <div className="flex flex-col gap-4">
                  {queries.map((query) => (
                    <div key={query._id} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{query.subject}</h4>
                          <p className="text-sm text-gray-500">From: {query.name} ({query.email})</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          query.status === "answered" 
                            ? "bg-green-100 text-green-700" 
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {query.status === "answered" ? "Answered" : "Pending"}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-3">{query.message}</p>
                      <p className="text-xs text-gray-400 mb-3">
                        Received on {new Date(query.createdAt).toLocaleDateString()}
                      </p>
                      
                      {query.status === "answered" ? (
                        <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                          <p className="text-sm font-semibold text-gray-700 mb-1">Your Response:</p>
                          <p className="text-gray-600">{query.answer}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            Answered on {new Date(query.answeredAt).toLocaleDateString()}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3">
                          <textarea
                            placeholder="Type your response..."
                            value={answerText[query._id] || ""}
                            onChange={(e) => setAnswerText((prev) => ({ ...prev, [query._id]: e.target.value }))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:outline-none resize-none"
                            rows={3}
                          />
                          <button
                            onClick={() => handleAnswerQuery(query._id)}
                            disabled={answeringId === query._id || !answerText[query._id]?.trim()}
                            className="mt-2 px-4 py-2 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
                          >
                            {answeringId === query._id ? "Sending..." : "Send Response"}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  // Tenant UI
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-2xl flex flex-col gap-4">
        <h2 className="text-3xl font-bold mb-4 text-center">User Profile</h2>
        <div className="flex flex-col gap-2 mb-6">
          <div><span className="font-semibold">Name:</span> {user.name}</div>
          <div><span className="font-semibold">Email:</span> {user.email}</div>
          <div><span className="font-semibold">Phone:</span> {user.phone}</div>
          <div><span className="font-semibold">Role:</span> Tenant</div>
        </div>
        {/* Tabs for tenant */}
        <div className="flex gap-4 mb-6">
          <button
            className={`px-4 py-2 rounded-full font-semibold border transition-all ${tenantTab === "bookings" ? "bg-black text-white border-black" : "bg-gray-100 text-gray-700 border-gray-200"}`}
            onClick={() => setTenantTab("bookings")}
          >
            Your Bookings
          </button>
          <button
            className={`px-4 py-2 rounded-full font-semibold border transition-all ${tenantTab === "reviews" ? "bg-black text-white border-black" : "bg-gray-100 text-gray-700 border-gray-200"}`}
            onClick={() => setTenantTab("reviews")}
          >
            Your Reviews
          </button>
        </div>
        {/* Tab Content */}
        {tenantTab === "bookings" ? (
          <div className="mt-4">
            <h3 className="text-2xl font-semibold mb-2">Your Bookings</h3>
            {tenantBookingsLoading ? (
              <div className="text-gray-500">Loading your bookings...</div>
            ) : tenantBookingsError ? (
              <div className="text-red-500">{tenantBookingsError}</div>
            ) : tenantBookings.length === 0 ? (
              <div className="text-gray-500">No bookings yet.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {tenantBookings.map((booking) => (
                  <div key={booking._id} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <div className="font-semibold text-lg mb-1">{booking.property?.title || "Property"}</div>
                    <div className="text-sm text-gray-700 mb-1">From: {new Date(booking.startDate).toLocaleDateString()} To: {new Date(booking.endDate).toLocaleDateString()}</div>
                    <div className="text-sm text-gray-700 mb-1">Total: ${booking.totalPrice}</div>
                    <div className="text-sm mb-2">Status: <span className={booking.bookingStatus === "pending" ? "text-yellow-600" : booking.bookingStatus === "approved" ? "text-green-600" : "text-red-600"}>{booking.bookingStatus}</span></div>
                    {/* Review form for approved bookings not yet reviewed */}
                    {booking.bookingStatus === "approved" && (!reviewedBookings.includes(booking._id)) && (
                      <form className="mt-2 flex flex-col gap-2" onSubmit={async (e) => {
                        e.preventDefault();
                        setReviewSubmitting(booking._id);
                        setReviewError("");
                        const form = e.target;
                        const rating = Number(form.rating.value);
                        const comment = form.comment.value;
                        const propertyId = booking.property?._id || booking.propertyId;
                        if (!propertyId) {
                          setReviewError("Property not found for this booking");
                          setReviewSubmitting("");
                          return;
                        }
                        try {
                          const res = await postReview({ propertyId, rating, comment, bookingId: booking._id });
                          if (res.message && res.message.toLowerCase().includes("success")) {
                            setReviewedBookings(prev => [...prev, booking._id]);
                            form.reset();
                            setReviewSubmitting("");
                          } else {
                            setReviewError(res.message || "Failed to submit review");
                            setReviewSubmitting("");
                          }
                        } catch (err) {
                          setReviewError("Network error: " + (err.message || "Unknown error"));
                          setReviewSubmitting("");
                        }
                      }}>
                        <div className="flex gap-2 items-center">
                          <label className="text-sm">Rating:</label>
                          <select name="rating" required className="border rounded px-2 py-1">
                            <option value="">Select</option>
                            {[1,2,3,4,5].map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </div>
                        <textarea name="comment" required placeholder="Write your review..." className="border rounded px-2 py-1" rows={2}></textarea>
                        <button type="submit" className="bg-black text-white rounded px-3 py-1 mt-1 disabled:opacity-60" disabled={reviewSubmitting === booking._id}>{reviewSubmitting === booking._id ? "Submitting..." : "Submit Review"}</button>
                        {reviewError && <div className="text-red-500 text-xs mt-1">{reviewError}</div>}
                      </form>
                    )}
                    {/* Cancel button for tenant bookings with confirmation modal */}
                    {booking.bookingStatus !== "cancelled" && (
                      <AlertDialog open={openCancelDialogId === booking._id} onOpenChange={open => setOpenCancelDialogId(open ? booking._id : "")}> 
                        <AlertDialogTrigger asChild>
                          <button
                            className="bg-red-500 text-white rounded px-3 py-1 mt-1 disabled:opacity-60"
                            disabled={cancelingBookingId === booking._id}
                          >
                            {cancelingBookingId === booking._id ? "Cancelling..." : "Cancel Booking"}
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to cancel your booking for <b>{booking.property?.title}</b>? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel disabled={cancelingBookingId === booking._id}>No, keep booking</AlertDialogCancel>
                            <AlertDialogAction
                              asChild
                              disabled={cancelingBookingId === booking._id}
                            >
                              <button
                                onClick={async () => {
                                  setCancelingBookingId(booking._id);
                                  setCancelError("");
                                  const res = await cancelBooking(booking._id);
                                  if (res.message && res.message.toLowerCase().includes("successfully deleted")) {
                                    setTenantBookings(prev => prev.filter(b => b._id !== booking._id));
                                    setCancelingBookingId("");
                                    setOpenCancelDialogId("");
                                  } else {
                                    setCancelError(res.message || "Failed to cancel booking");
                                    setCancelingBookingId("");
                                  }
                                }}
                              >
                                Yes, cancel booking
                              </button>
                            </AlertDialogAction>
                          </AlertDialogFooter>
                          {cancelError && <div className="text-red-500 text-xs mt-2">{cancelError}</div>}
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <h3 className="text-2xl font-semibold mb-2">Your Reviews</h3>
            {myReviewsLoading ? (
              <div className="text-gray-500">Loading your reviews...</div>
            ) : myReviewsError ? (
              <div className="text-red-500">{myReviewsError}</div>
            ) : myReviews.length === 0 ? (
              <div className="text-gray-500">You have not posted any reviews yet.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {myReviews.map((review) => (
                  <div key={review._id} className="bg-gray-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-yellow-500 font-bold text-lg">★ {review.rating}</span>
                      <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-gray-800 text-base mb-1">{review.comment}</div>
                    <div className="text-xs text-gray-500">Property ID: {review.propertyId}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
