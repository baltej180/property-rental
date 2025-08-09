import React from "react";

const Hero = () => {
  return (
    <div className="z-10 w-full h-[50vh] md:h-[60vh] lg:h-[60vh] font-[Hero] flex flex-col mt-10">
      <div className="h-[50%] md:h-[60%] w-full flex items-center justify-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[90.52px] text-center px-4">
          Life begins at home
        </h1>
      </div>
      <div className="w-full h-[50%] md:h-[40%] flex flex-col md:flex-row items-center justify-center gap-4 md:gap-10 text-center font-sans font-medium px-4">
        <p className="max-w-96 text-sm md:text-base">
          Our cosy, furnished and smartly designed flats will make you feel
          right at home. Make your apartment your home–from day one.
        </p>
        <img
          src="/src/assets/hero-logo.png"
          className="h-16 md:h-24 lg:h-[60%] w-auto"
          alt="RentSphere Logo"
        />
        <p className="max-w-96 text-sm md:text-base">
          You'll quickly make friends in our diverse, intercultural community,
          as well as at our events. Never be alone - unless you want to be.
        </p>
      </div>
    </div>
  );
};

export default Hero;
