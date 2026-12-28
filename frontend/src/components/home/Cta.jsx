
import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="bg-green-50 py-12 sm:py-14 lg:py-16">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">

        {/* HEADING */}
        <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-tight text-gray-900">
          Ready to Make a Difference?
        </h2>

        {/* DESCRIPTION */}
        <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base leading-7 text-gray-600">
          Join ReDine today and become part of a community working to
          reduce food waste and make surplus food accessible to people in need.
        </p>

        {/* ACTION BUTTONS */}
        <div className="mt-7 flex flex-col sm:flex-row justify-center items-center gap-3">

          <Link
            to="/login"
            className="w-full sm:w-auto inline-flex justify-center items-center bg-green-700 text-white px-7 py-3 rounded-lg text-sm font-semibold hover:bg-green-800 transition-colors duration-200"
          >
            Donate Food
          </Link>

          <Link
            to="/register"
            className="w-full sm:w-auto inline-flex justify-center items-center border border-green-700 text-green-700 px-7 py-3 rounded-lg text-sm font-semibold hover:bg-green-700 hover:text-white transition-colors duration-200"
          >
            Register Now
          </Link>

        </div>

      </div>
    </section>
  );
}
