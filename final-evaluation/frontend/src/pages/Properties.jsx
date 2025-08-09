import React, { useEffect, useState } from "react";
import { getAllProperties } from "@/lib/propertyApi";
import PropertyImage from "@/components/PropertyImage";
import { Link } from "react-router-dom";

const Properties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchProps() {
      setLoading(true);
      setError("");
      try {
        const data = await getAllProperties();
        setProperties(data);
      } catch {
        setError("Failed to fetch properties");
      } finally {
        setLoading(false);
      }
    }
    fetchProps();
  }, []);

  const filteredProperties = properties.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      (p.type && p.type.toLowerCase().includes(q))
    );
  });

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        Loading properties...
      </div>
    );
  if (error)
    return (
      <div className="flex justify-center items-center min-h-[60vh] text-red-500">
        {error}
      </div>
    );

  return (
    <div className="py-10 min-h-[80vh] w-full bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Available Properties
        </h1>
        <div className="flex justify-center mb-8">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, location, or type..."
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-black text-lg"
          />
        </div>
        {filteredProperties.length === 0 ? (
          <p className="text-gray-600 text-center">No properties found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {filteredProperties.map((p) => (
              <Link
                to={`/properties/${p._id}`}
                key={p._id}
                className="group block bg-white rounded-3xl shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <div className="h-48 w-full overflow-hidden rounded-t-3xl relative">
                  <PropertyImage imageUrl={p.imageUrl} alt={p.title} />
                  <span className="absolute top-3 left-3 bg-black text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                    {p.type}
                  </span>
                  {p.averageRating && (
                    <span className="absolute top-3 right-3 bg-yellow-400 text-white text-xs font-bold px-2 py-1 rounded-full shadow flex items-center gap-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        className="w-4 h-4 inline"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                      </svg>
                      {p.averageRating.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="p-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                    <svg
                      className="w-4 h-4 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>{p.location}</span>
                  </div>
                  <h2 className="font-bold text-xl text-gray-900 group-hover:text-blue-700 transition line-clamp-1">
                    {p.title}
                  </h2>
                  <div className="flex gap-2 text-gray-500 text-xs mb-1">
                    <span>{p.size} sqft</span>
                  </div>
                  {/* Amenities badges */}
                  {Array.isArray(p.amenities) && p.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-1">
                      {p.amenities.slice(0, 3).map((a, i) => (
                        <span
                          key={i}
                          className="bg-blue-50 text-blue-800 px-2 py-1 rounded-full text-xs border border-blue-200 font-medium shadow-sm"
                        >
                          {a}
                        </span>
                      ))}
                      {p.amenities.length > 3 && (
                        <span className="text-xs text-gray-400">
                          +{p.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-blue-700 font-bold text-lg">
                      ${p.price}{" "}
                      <span className="text-xs font-normal text-gray-500">
                        / night
                      </span>
                    </span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                      Available
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Properties;
