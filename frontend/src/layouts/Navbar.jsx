import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">

        <Link
          to="/"
          className="text-3xl font-bold text-green-700"
        >
          ReDine 🍽️
        </Link>

        <div className="flex gap-6">

          <Link to="/">Home</Link>

          <Link to="/about">About</Link>

          <Link to="/contact">Contact</Link>

          <Link to="/login">Login</Link>

          <Link
            to="/register"
            className="bg-green-700 text-white px-4 py-2 rounded-lg"
          >
            Register
          </Link>

        </div>

      </div>
    </nav>
  );
}