import { authFetch } from "./api";

export async function getUserProfile() {
  const res = await authFetch("http://localhost:3000/profile/my-profile");
  if (!res.ok) throw new Error("Failed to fetch user profile");
  return res.json();
}

export async function bookProperty({ propertyId, startDate, endDate, totalPrice }) {
  const res = await authFetch("http://localhost:3000/bookings/add-booking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ propertyId, startDate, endDate, totalPrice }),
  });
  return res.json();
}

export async function getUserById(userId) {
  const res = await authFetch(`http://localhost:3000/profile/user/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch user info");
  return res.json();
}

export async function getReviewsForProperty(propertyId) {
  const res = await authFetch(`http://localhost:3000/reviews/${propertyId}`);
  if (!res.ok) throw new Error("Failed to fetch reviews");
  return res.json();
}

export async function getBookingsForOwnerProperty(propertyId) {
  const res = await authFetch(`http://localhost:3000/bookings/${propertyId}`);
  if (!res.ok) throw new Error("Failed to fetch bookings");
  return res.json();
}

export async function updateBookingStatus({ bookingId, status }) {
  const res = await authFetch(`http://localhost:3000/bookings/update-status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId, status }),
  });
  return res.json();
}

export async function postReview({ propertyId, rating, comment, bookingId }) {
  const res = await authFetch("http://localhost:3000/reviews/add-review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ propertyId, rating, comment, bookingId }),
  });
  return res.json();
}

export async function cancelBooking(bookingId) {
  const res = await authFetch(`http://localhost:3000/bookings/delete?booking_id=${bookingId}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function getAllProperties() {
  const res = await authFetch("http://localhost:3000/properties/all-properties");
  if (!res.ok) throw new Error("Failed to fetch properties");
  return res.json();
}

export async function getPropertyById(id) {
  const res = await authFetch(`http://localhost:3000/properties/${id}`);
  if (!res.ok) throw new Error("Failed to fetch property");
  return res.json();
}

export async function getMyReviews() {
  const res = await authFetch("http://localhost:3000/reviews/my-reviews");
  if (!res.ok) throw new Error("Failed to fetch your reviews");
  return res.json();
}
