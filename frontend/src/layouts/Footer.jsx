
import { Link } from "react-router-dom";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaArrowRight,
} from "react-icons/fa";

export default function Footer() {
  const contactDetails = [
    {
      icon: FaPhoneAlt,
      value: "[+91] 123-456-7890",
      href: null,
    },
    {
      icon: FaEnvelope,
      value: "supportredine@gmail.com",
      href: "mailto:supportredine@gmail.com",
    },
    {
      icon: FaMapMarkerAlt,
      value: "[madurai, Tamil Nadu, India]",
      href: null,
    },
  ];

  const linkStyle =
    "text-gray-400 hover:text-green-400 transition-colors duration-300";

  return (
    <footer className="bg-gray-950 text-white pt-14 pb-6">
      <div className="max-w-7xl mx-auto px-6">

        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-block">
              <h2 className="text-3xl font-bold text-green-400 tracking-tight">
                ReDine<span className="text-white">.</span>
              </h2>
            </Link>

            <p className="mt-5 text-gray-400 leading-7 text-sm max-w-xs">
              Connecting food donors with people in need while reducing
              food waste and building stronger communities through
              responsible food sharing.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-semibold mb-6">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className={linkStyle}>Home</Link>
              </li>
              <li>
                <Link to="/about" className={linkStyle}>About Us</Link>
              </li>
              <li>
                <Link to="/login" className={linkStyle}>Login</Link>
              </li>
              <li>
                <Link to="/register" className={linkStyle}>Register</Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-base font-semibold mb-6">
              Our Services
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/donate" className={linkStyle}>
                  Donate Food
                </Link>
              </li>
              <li>
                <Link to="/available-food" className={linkStyle}>
                  Find Food
                </Link>
              </li>
              <li>
                <Link to="/register" className={linkStyle}>
                  Become a Donor
                </Link>
              </li>
              <li>
                <Link to="/register" className={linkStyle}>
                  Become a Receiver
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-base font-semibold mb-6">
              Get in Touch
            </h3>

            <div className="space-y-5">
              {contactDetails.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    className="flex items-center gap-4 group"
                  >
                    <div
                      className="
                        w-10 h-10 shrink-0
                        rounded-lg
                        bg-green-500/10
                        flex items-center justify-center
                        text-green-400
                        group-hover:bg-green-500
                        group-hover:text-white
                        transition-all duration-300
                      "
                    >
                      <Icon size={16} />
                    </div>

                    {item.href ? (
                      <a
                        href={item.href}
                        className="
                          text-sm text-gray-400
                          hover:text-green-400
                          transition-colors duration-300
                          break-all
                        "
                      >
                        {item.value}
                      </a>
                    ) : (
                      <span className="text-sm text-gray-400">
                        {item.value}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer Bottom */}
        <div
          className="
            border-t border-gray-800
            mt-12 pt-6
            flex flex-col sm:flex-row
            justify-between items-center
            gap-4
          "
        >
          <p className="text-gray-500 text-sm text-center">
            © 2026 ReDine. All Rights Reserved.
          </p>

          <Link
            to="/about"
            className="
              text-sm text-gray-400
              hover:text-green-400
              transition-colors duration-300
              inline-flex items-center gap-2
            "
          >
            Built with care for a better tomorrow
            <FaArrowRight size={11} />
          </Link>
        </div>

      </div>
    </footer>
  );
}
