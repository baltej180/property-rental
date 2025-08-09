import React from "react";
import FeatureBox from "./FeatureBox";

const Features = () => {
  const featureData = [
    {
      image:
        "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2F4a1e0614-a858-4ad1-a4ba-4e3d0317403e_02_homeandco_homecomforts.png%3Fauto%3Dcompress%2Cformat&w=1920&q=75",
      title: "Home Comforts",
      info: "You will find a furnished temporary home in our cleverly designed flats. Along with your own four walls, the community spaces will be part of your new happy place.",
      className: "flex-row",
    },
    {
      image:
        "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2Fdd0e88a4-6469-4167-babd-55ee642a8214_03_homeandco_onlinebooking.png%3Fauto%3Dcompress%2Cformat&w=1920&q=75",
      title: "Easy, digital booking",
      info: "Life can be complicated enough. That's why we make the digital booking process as seamless as possible. Moreover,  your communication with our team will be both direct and personal.",
      className: "flex-row-reverse",
    },
    {
      image:
        "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2Fbc46cd3a-c43f-4d46-969d-df7389953171_03_homeandco_illustration_chairs.png%3Fauto%3Dcompress%2Cformat&w=1920&q=75",
      title: "Easy living",
      info: "Stay with us and start day-to-day life feeling relaxed, knowing that we've taken care of all the details. Your home will be fully furnished and ready for you to move in. Pack your bags and off you go to your new flat!",
      className: "flex-row",
    },
    {
      image:
        "https://www.homeand.co/_next/image?url=https%3A%2F%2Fimages.prismic.io%2Feasyliving%2Fa20cd0d5-af2b-472b-ac4d-5ace32face58_04_homeandco_senseofbelonging.png%3Fauto%3Dcompress%2Cformat&w=1920&q=75",
      title: "Feel at home with like-minded people",
      info: "We provide a home for young, open-minded people, one that promotes a sense of belonging while creating a space for lively communication and exchange. Find tranquillity in your own four walls, or meet up with others in our large community spaces.",
      className: "flex-row-reverse",
    },
  ];
  return (
    <div className="w-full min-h-screen flex flex-col gap-8">
      {featureData.map(({ image, info, title, className }, i) => (
        <FeatureBox
          key={i}
          image={image}
          info={info}
          title={title}
          className={className}
        />
      ))}
    </div>
  );
};

export default Features;
