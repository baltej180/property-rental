import React from "react";
import Hero from "../components/Hero";
import HeroVideo from "../components/HeroVideo";
import Features from "../components/Features";

const Home = () => {
  return (
    <div className="min-h-screen w-full">
      <Hero />
      <HeroVideo />
      <Features />
    </div>
  );
};

export default Home;
