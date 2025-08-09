import React, { useEffect, useState } from "react";
import { MoveDown } from "lucide-react";

const HeroVideo = () => {
  const heroImages = [
    "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2FZ1lYmZbqstJ98S-d_HeroImageENG2.jpg%3Fauto%3Dformat%2Ccompress&w=1920&q=75",
    "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2FZ1lYmpbqstJ98S-e_HeroImageENG1.jpg%3Fauto%3Dformat%2Ccompress&w=1920&q=75",
    "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2FZ1lYl5bqstJ98S-b_HeroImageENG4.jpg%3Fauto%3Dformat%2Ccompress&w=1920&q=75",
    "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2FZ1lYmJbqstJ98S-c_HeroImageENG3.jpg%3Fauto%3Dformat%2Ccompress&w=1920&q=75",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    return () => clearInterval(interval);
  });

  const [currentImage, setCurrentImage] = useState(0);
  return (
    <div className="w-full h-[63vh]  rounded-3xl flex justify-center items-end pb-10 overflow-hidden relative">
      <button className="w-24 h-24 rounded-full border-2 border-white flex items-center justify-center z-20">
        <MoveDown size={50} strokeWidth={0.8} color="#ffffff " />
      </button>

      <img
        key={currentImage}
        src={heroImages[currentImage]}
        onClick={() =>
          setCurrentImage((prev) => (prev + 1) % heroImages.length)
        }
        alt="image"
        className="animate-heroImage absolute z-10 top-0 left-0 h-full w-full object-cover aspect-square"
      />
    </div>
  );
};

export default HeroVideo;
