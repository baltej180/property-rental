import React, { useState } from "react";

const PropertyImage = ({ imageUrl, alt }) => {
  const [imgError, setImgError] = useState(false);
  const fallbackImg = '/src/assets/hero-logo.png';
  let src = fallbackImg;
  if (imageUrl && !imgError) {
    src = imageUrl.startsWith("/uploads/") ? `http://localhost:3000${imageUrl}` : imageUrl;
  }
  return (
    <img
      src={imgError ? fallbackImg : src}
      alt={alt}
      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
      onError={() => setImgError(true)}
    />
  );
};

export default PropertyImage;
