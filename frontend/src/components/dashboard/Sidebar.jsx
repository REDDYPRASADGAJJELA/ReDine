
import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
    },
    {
      name: "Donate Food",
      path: "/donate",
    },
    {
      name: "My Donations",
      path: "/my-donations",
    },
    {
      name: "Food Requests",
      path: "/food-requests",
    },
  ];

  return (
    <aside className="w-72 bg-green-700 text-white min-h-screen flex flex-col shadow-lg">

      {/* Logo */}
      <div className="p-6 border-b border-green-600">
        <h1 className="text-3xl font-bold">
          ReDine
        </h1>

        <p className="text-sm text-green-100 mt-2">
          Food Donation Platform
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-4 py-3 rounded-xl mb-3 transition duration-300 ${
              location.pathname === item.path
                ? "bg-white text-green-700 font-semibold"
                : "hover:bg-green-600"
            }`}
          >
            <span className="text-sm">{item.name}</span>
          </Link>
        ))}
      </nav>

    </aside>
  );
}
