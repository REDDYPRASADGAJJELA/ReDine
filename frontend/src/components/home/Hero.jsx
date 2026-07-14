import heroImage from "../../assets/images/hero.png";

export default function Hero() {
  return (
    <section className="bg-green-50 min-h-[calc(100vh-80px)] flex items-center">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">

        {/* Left Section */}
        <div>
          <h1 className="text-5xl font-bold text-gray-800">
            Share Food.
            <br />
            <span className="text-green-700">Share Hope.</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600">
            ReDine helps connect food donors with people in need.
            Together, we can reduce food waste and fight hunger.
          </p>

          <div className="mt-8 flex gap-4">
            <button className="bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800">
              Donate Food
            </button>

            <button className="border-2 border-green-700 text-green-700 px-6 py-3 rounded-lg hover:bg-green-700 hover:text-white">
              Find Food
            </button>
          </div>
        </div>

        {/* Right Section */}
        <div>
          <img
            src={heroImage}
            alt="Hero"
            className="w-full"
          />
        </div>

      </div>
    </section>
  );
}