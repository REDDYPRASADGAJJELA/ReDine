
import { NavLink } from "react-router-dom";

export default function ReceiverSidebar() {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/receiver-dashboard",
    },
    {
      name: "Available Food",
      path: "/available-food",
    },
    {
      name: "My Requests",
      path: "/my-requests",
    },
  ];

  return (
    <aside className="w-64 h-screen bg-green-700 text-white fixed">

      {/* Logo */}
      <div className="text-2xl font-bold p-6 border-b border-green-500">
        ReDine
      </div>

      {/* Navigation */}
      <nav className="mt-6">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-6 py-4 text-sm transition-all duration-200 hover:bg-green-600 ${
                isActive ? "bg-green-800 font-semibold" : ""
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

    </aside>
  );
}
