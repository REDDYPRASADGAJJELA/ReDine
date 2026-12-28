
import { Link } from "react-router-dom";
import heroImage from "../../assets/hero.png";

export default function Hero() {
  return (
    <section
      className="
        relative
        bg-white
        overflow-hidden

        min-h-auto
        py-10

        lg:min-h-[calc(100vh-92px)]
        lg:py-0
        lg:flex
        lg:items-center
      "
    >
      {/* ================= DESKTOP IMAGE ON RIGHT ================= */}
      <div
        className="
          hidden
          lg:flex
          absolute
          right-0
          top-1/2
          -translate-y-1/2
          w-[64%]
          max-w-[1050px]
          items-center
          justify-center
          pointer-events-none
        "
      >
        <img
          src={heroImage}
          alt="Food donations prepared for distribution"
          className="w-full h-auto object-contain"
        />
      </div>

      {/* ================= HERO CONTENT ================= */}
      <div
        className="
          relative
          z-10
          w-full

          px-6
          sm:px-10

          lg:px-16
          xl:px-20
          lg:-translate-y-6
        "
      >
        <div className="max-w-[560px]">

          {/* Badge */}
          <div
            className="
              inline-flex
              items-center

              bg-green-100
              text-green-700

              px-4
              py-2

              rounded-full

              text-sm
              font-semibold

              mb-5
            "
          >
            FOOD DONATION PLATFORM
          </div>

          {/* Heading */}
          <h1
            className="
              text-[38px]
              sm:text-5xl
              lg:text-[52px]

              font-bold
              leading-[1.08]
              text-gray-900
            "
          >
            Share Food.
            <br />

            <span className="text-green-700">
              Share Hope.
            </span>
          </h1>

          {/* Subtitle */}
          <p
            className="
              mt-5

              text-base
              sm:text-lg

              text-gray-600

              leading-7

              max-w-[500px]
            "
          >
            Share your surplus. Make a difference.
          </p>

          {/* Buttons */}
          <div
            className="
              mt-7

              flex
              flex-col

              sm:flex-row

              gap-4
            "
          >
            {/* Donate Food */}
            <Link
              to="/login"
              className="
                w-full
                sm:w-auto

                text-center

                bg-green-700
                text-white

                px-7
                py-3

                rounded-xl

                font-semibold

                shadow-md

                hover:bg-green-800

                transition-all
                duration-300
              "
            >
              Donate Food
            </Link>

            {/* Find Food */}
            <Link
              to="/login"
              className="
                w-full
                sm:w-auto

                text-center

                border-2
                border-green-700

                text-green-700

                px-7
                py-3

                rounded-xl

                font-semibold

                bg-white

                hover:bg-green-700
                hover:text-white

                transition-all
                duration-300
              "
            >
              Find Food
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
