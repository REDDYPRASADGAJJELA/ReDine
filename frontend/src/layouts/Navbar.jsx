
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/images/logo.redine.png";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navLinkClass =
    "inline-flex items-center text-[16px] font-medium leading-none text-gray-800 transition-colors duration-200 hover:text-green-700";

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-gray-100">

      {/* Navbar Container */}
      <div className="w-full h-[92px] px-6 sm:px-10 lg:px-16 xl:px-20 flex items-center justify-between">

        {/* Logo and Brand Name */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 shrink-0"
        >
         <img
  src={logo}
  alt="ReDine Logo"
  className="h-[72px] w-[72px] sm:h-[80px] sm:w-[80px] object-contain"
          />

          <span className="text-[36px] sm:text-[40px] font-extrabold tracking-tight text-green-700 translate-y-[5px]">
            ReDine
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center justify-end gap-10 lg:gap-12">
          <Link to="/" className={navLinkClass}>
            Home
          </Link>

          <Link to="/about" className={navLinkClass}>
            About
          </Link>

          <Link to="/login" className={navLinkClass}>
            Login
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="md:hidden p-2 text-gray-800 hover:text-green-700 transition-colors"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="flex flex-col px-6 py-5 gap-5">
            <Link to="/" onClick={closeMenu} className={navLinkClass}>
              Home
            </Link>

            <Link to="/about" onClick={closeMenu} className={navLinkClass}>
              About
            </Link>

            <Link to="/login" onClick={closeMenu} className={navLinkClass}>
              Login
            </Link>
          </div>
        </div>
      )}

    </nav>
  );
}
