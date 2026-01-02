import { Home, Menu, Search, User, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch user profile if logged in
  async function fetchUser() {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const res = await fetch("http://localhost:3000/profile/my-profile", {
        headers: { token: token },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
    fetchUser();
    
    const onStorage = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
      fetchUser();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Listen for login/logout events in-app (not just storage)
  useEffect(() => {
    const onAuthChange = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
      fetchUser();
    };
    window.addEventListener("authchange", onAuthChange);
    return () => window.removeEventListener("authchange", onAuthChange);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    window.dispatchEvent(new Event("authchange"));
    navigate("/login");
  };

  const navItems = [
    {
      name: "Properties",
      link: "/properties",
    },
    {
      name: "Post Property",
      link: "/add-property",
    },
    {
      name: "Contact",
      link: "/contact",
    }
  ];

  return (
    <nav
      className={`h-[40px] md:h-[80px] lg:h-[80px] w-full border ${
        isScrolled ? "border-gray-400" : "border-transparent"
      } sticky top-6 flex bg-black md:bg-white lg:bg-white items-center justify-between md:px-4 lg:px-4 px-6 rounded-full font-mono z-50 transition-all ease-linear duration-200`}
    >
      {/* Left Div */}
      <div className="md:flex lg:flex gap-6 items-center hidden">
        <button className="p-2 flex items-center justify-center border border-gray-300 rounded-full hover:scale-125 transition-all duration-500">
          <Menu size={20} strokeWidth={1.25} color="#4b5563" />
        </button>
        {navItems.map(({ name, link }, i) => {
          if (name === "Post Property" && (!user || !user.isOwner)) return null;
          if (name === "Contact" && user && user.isOwner) return null;
          return (
            <Link
              to={link}
              className="font-mono text-[17px] text-gray-600 relative before:absolute before:h-[1px] before:w-full before:bg-gray-600 before:bottom-0 before:scale-0 hover:before:scale-100 before:transition-all before:duration-500"
              key={i}
            >
              {name}
            </Link>
          );
        })}
      </div>

      {/* Mobile Menu Button */}
      <button
        className="block md:hidden lg:hidden text-white"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <Menu size={24} />
      </button>

      {/* Middle Div/Logo */}
      <Link
        to="/"
        className="absolute hidden md:block lg:block left-1/2 -translate-x-1/2 font-bold text-[28px] z-0 tracking-wide"
      >
        RentSphere
      </Link>
      <Link
        to="/"
        className="block md:hidden lg:hidden absolute left-1/2 -translate-x-1/2"
      >
        <Home color="white" fill="white" />
      </Link>

      {/* Right Div */}
      <div className="md:flex lg:flex gap-6 items-center hidden">
        {isLoggedIn ? (
          <>
            {/* Remove Add Property button from here, keep only Profile and Logout */}
            <Link to="/profile">
              <Button variant="ghost"><User className="mr-2" />Profile</Button>
            </Link>
            <Button onClick={handleLogout} variant="destructive"><LogOut className="mr-2" />Logout</Button>
          </>
        ) : (
          <>
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button className="rounded-full text-[16px] px-6 py-5 hover:bg-white hover:!border-gray-500 hover:border border hover:text-black transition-all duration-500">
                Register
              </Button>
            </Link>
          </>
        )}
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-90 z-50 md:hidden lg:hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-white text-2xl font-bold">RentSphere</h1>
              <button
                className="text-white"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Menu size={24} />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              {navItems.map(({ name, link }, i) => {
                if (name === "Post Property" && (!user || !user.isOwner)) return null;
                if (name === "Contact" && user && user.isOwner) return null;
                return (
                  <Link
                    to={link}
                    className="text-white text-lg"
                    key={i}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {name}
                  </Link>
                );
              })}
              {isLoggedIn ? (
                <>
                  <Link
                    to="/profile"
                    className="text-white text-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    className="text-white text-lg text-left mt-2"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-white text-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-white text-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
