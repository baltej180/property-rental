# Property Rental Marketplace

A full-stack web application for property rental, built with a modern technology stack (React + Vite + Tailwind CSS frontend, Express.js + MongoDB backend). This project enables property owners to list rental properties and tenants to search, book, and review properties, with robust authentication and role-based access control.

---

## Table of Contents
- [Project Overview](#project-overview)
- [Features](#features)
- [Architecture](#architecture)
- [Backend](#backend)
- [Frontend](#frontend)
- [Database Schema](#database-schema)
- [Business Logic](#business-logic)
- [How to Run](#how-to-run)
- [Screenshots & UI Highlights](#screenshots--ui-highlights)
- [Future Improvements](#future-improvements)

---

## Project Overview
This Property Rental Marketplace is a platform where property owners can list their properties for rent, and tenants can browse, book, and review these properties. The application supports user authentication, role-based dashboards, property management, booking management, and review systems. The UI is modern, responsive, and user-friendly, leveraging Tailwind CSS and shadcn/ui components.

---

## Features
### Authentication & User Management
- JWT-based authentication (signup, login, logout)
- Role-based access: Owner and Tenant
- Profile page with user info and role-specific tabs

### Property Management
- Owners can add, edit, and delete their properties
- Single image upload for each property
- Amenities, price, location, and type fields
- Properties displayed as modern cards with images and badges
- Search and filter properties by title, location, or type

### Booking System
- Tenants can book available properties
- Booking price calculated by number of nights
- Owners can view, accept, or reject bookings for their properties
- Tenants can view and cancel their own bookings
- Booking status (pending, approved, rejected, cancelled) managed and displayed
- Booking logic prevents overlapping approved bookings

### Reviews
- Tenants can review properties only after an approved booking
- One review per booking enforced
- Owners and tenants can view reviews
- Tenants have a "Your Reviews" tab in their profile

### Dashboards
- Owner dashboard: Bookings for your properties, your properties (with edit/delete)
- Tenant dashboard: Your bookings, your reviews

### UI/UX
- Modern, responsive design with Tailwind CSS
- shadcn/ui components for dialogs, buttons, and tabs
- Property cards with hover effects, badges, and image display
- AlertDialog for booking cancellation confirmation

---

## Architecture
- **Frontend:** React (Vite), Tailwind CSS, shadcn/ui
- **Backend:** Express.js, MongoDB (Mongoose)
- **Image Uploads:** Handled via Express and stored in backend/uploads
- **Authentication:** JWT, role-based middleware

---

## Backend
- **Express.js REST API** with routes for authentication, properties, bookings, reviews, and profiles
- **MongoDB** with Mongoose models for Users, Properties, Bookings, and Reviews
- **Image Upload:** Single image per property, stored on server
- **Business Logic:**
  - Bookings only allowed if no overlapping approved booking exists
  - Bookings can be cancelled by tenants; property becomes available again
  - Reviews only allowed after approved booking, one per booking

---

## Frontend
- **React + Vite** for fast development and modern SPA experience
- **Tailwind CSS** for utility-first styling
- **shadcn/ui** for accessible, beautiful UI components
- **Pages:**
  - Home, Login, Signup
  - Properties (list, search, filter)
  - Property Details (info, booking, reviews)
  - Add/Edit Property (owner only)
  - Profile (role-based tabs: bookings, properties, reviews)

---

## Database Schema
- **User:** name, email, password (hashed), role (owner/tenant)
- **Property:** title, description, price, location, type, amenities, image, ownerId
- **Booking:** propertyId, tenantId, startDate, endDate, status, totalPrice
- **Review:** propertyId, tenantId, bookingId, rating, comment, createdAt

---

## Business Logic
- **Booking:**
  - Only tenants can book
  - Price = nightly rate × number of nights
  - Overlapping approved bookings are blocked
  - Cancelled bookings free up the property for new bookings
- **Review:**
  - Only tenants with approved bookings can review
  - One review per booking
- **Owner Actions:**
  - Accept/reject bookings
  - Edit/delete own properties
- **Tenant Actions:**
  - Cancel own bookings
  - View own reviews

---

## How to Run
### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local or Atlas)

### 1. Clone the repository
```powershell
git clone <repo-url>
cd final-evaluation
```

### 2. Install dependencies
```powershell
cd backend
npm install
cd ../frontend
npm install
```

### 3. Set up environment variables
- Create a `.env` file in `backend/` with MongoDB URI, JWT secret, etc.

### 4. Start the backend
```powershell
cd ../backend
npm start
```

### 5. Start the frontend
```powershell
cd ../frontend
npm run dev
```

### 6. Access the app
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## Screenshots & UI Highlights
- Modern property cards with images, price, location, and amenities
- Owner and tenant dashboards with tabbed navigation
- Booking and review modals/dialogs
- Responsive design for desktop and mobile

---

## Future Improvements
- Multiple image uploads per property
- Booking calendar and availability view
- Payment integration
- Notifications (email/SMS)
- Admin panel and analytics
- Image deletion and management

---

## Viva/Report Notes
- This README covers all technical and business aspects of the project
- Use this as a basis for your viva report: describe the architecture, features, business logic, and implementation details as outlined above
- Be ready to demo the booking, review, and property management flows, and explain the role-based access and business rules

---

**Project by:** Yasir Naseem
**Date:** May 2025
