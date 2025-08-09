const FeatureBox = ({ image, title, info, className }) => {
  return (
    <div
      className={`w-full h-[60vh] flex items-center justify-center gap-16 ${className}`}
    >
      <img src={image} alt={image} className="h-full" />

      <div className="h-full px-6 flex flex-col justify-center">
        <h1 className="font-[Hero] text-[50px] max-w-[500px]">{title}</h1>
        <p className="font-sans max-w-[500px] text-[16px]">{info}</p>
      </div>
    </div>
  );
};

export default FeatureBox;
