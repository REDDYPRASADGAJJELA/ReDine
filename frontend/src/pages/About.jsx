
import { Link } from "react-router-dom";
import {
  FaSeedling,
  FaHandsHelping,
  FaGlobe,
  FaHeart,
  FaLeaf,
  FaShieldAlt,
  FaArrowRight,
  FaUtensils,
} from "react-icons/fa";

import Navbar from "../layouts/Navbar";
import Footer from "../layouts/Footer";

export default function About() {
  const values = [
    {
      number: "01",
      icon: <FaHeart />,
      title: "Compassion",
      description:
        "We believe everyone deserves access to food and the support of a caring community.",
    },
    {
      number: "02",
      icon: <FaLeaf />,
      title: "Sustainability",
      description:
        "We encourage responsible food sharing and better use of available resources.",
    },
    {
      number: "03",
      icon: <FaHandsHelping />,
      title: "Community",
      description:
        "We bring people and organizations together to create meaningful connections.",
    },
    {
      number: "04",
      icon: <FaShieldAlt />,
      title: "Responsibility",
      description:
        "We promote thoughtful, organized and responsible food donation practices.",
    },
  ];

  const sdgs = [
    {
      number: "02",
      title: "Zero Hunger",
      description:
        "Supporting improved access to available food through community sharing.",
      color: "bg-[#DDA63A]",
    },
    {
      number: "03",
      title: "Good Health and Well-being",
      description:
        "Encouraging food accessibility and community well-being.",
      color: "bg-[#4C9F38]",
    },
    {
      number: "12",
      title: "Responsible Consumption",
      description:
        "Promoting better use of surplus food and reducing unnecessary waste.",
      color: "bg-[#BF8B2E]",
    },
    {
      number: "17",
      title: "Partnerships for the Goals",
      description:
        "Connecting donors and organizations through collective action.",
      color: "bg-[#19486A]",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="overflow-hidden bg-white">

        {/* ================= HERO ================= */}
        <section className="relative bg-white pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

              {/* HERO CONTENT */}
              <div className="about-reveal">

                <p className="text-sm font-semibold tracking-[0.14em] text-green-700">
                  GET TO KNOW REDINE
                </p>

                <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight leading-[1.12] text-gray-900">
                  Reducing Food Waste,
                  <span className="block text-green-700 mt-2">
                    One Meal at a Time.
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-gray-600">
                  ReDine is a community-driven platform connecting food
                  donors with individuals and organizations in need.
                  Together, we work towards reducing food waste,
                  improving food accessibility and building stronger
                  communities through responsible food sharing.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">

                  <Link
                    to="/register"
                    className="inline-flex items-center gap-3 bg-green-700 text-white px-7 py-3.5 rounded-lg text-sm font-semibold hover:bg-green-800 transition-colors duration-200"
                  >
                    Join Our Mission
                    <FaArrowRight className="text-xs" />
                  </Link>

                  <a
                    href="#our-story"
                    className="inline-flex items-center text-sm font-semibold text-gray-700 hover:text-green-700 transition-colors duration-200"
                  >
                    Discover Our Story
                  </a>

                </div>
              </div>

              {/* HERO VISUAL */}
              <div className="about-reveal about-delay-2 relative">

                <div className="relative min-h-[340px] sm:min-h-[420px] bg-green-50 rounded-2xl overflow-hidden flex items-center justify-center">

                  <div className="absolute top-8 left-8 w-24 h-24 rounded-full border border-green-200" />
                  <div className="absolute bottom-8 right-8 w-36 h-36 rounded-full border border-green-200" />

                  <div className="relative z-10 text-center px-8">

                    <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full bg-white flex items-center justify-center text-green-700 text-5xl shadow-sm">
                      <FaUtensils />
                    </div>

                    <h2 className="mt-7 text-2xl sm:text-3xl font-bold text-gray-900">
                      Food Has Value.
                    </h2>

                    <p className="mt-3 text-sm sm:text-base text-gray-600 max-w-xs mx-auto leading-7">
                      Share what you have. Help someone who needs it.
                    </p>

                    <div className="mt-6 flex justify-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-700" />
                      <span className="w-2 h-2 rounded-full bg-green-300" />
                      <span className="w-2 h-2 rounded-full bg-green-200" />
                    </div>

                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* ================= OUR STORY ================= */}
        <section
          id="our-story"
          className="bg-gray-50 py-14 sm:py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

              {/* STORY VISUAL */}
              <div className="about-reveal relative">

                <div className="bg-green-100 min-h-[300px] sm:min-h-[380px] rounded-2xl flex items-center justify-center overflow-hidden">

                  <div className="text-center px-8">
                    <FaSeedling className="text-6xl sm:text-7xl text-green-700 mx-auto" />

                    <p className="mt-6 text-2xl sm:text-3xl font-bold text-gray-900">
                      Share More.
                      <span className="block text-green-700 mt-1">
                        Waste Less.
                      </span>
                    </p>
                  </div>

                </div>

              </div>

              {/* STORY CONTENT */}
              <div className="about-reveal about-delay-2">

                <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
                  OUR STORY
                </p>

                <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 leading-tight">
                  Why We Created
                  <span className="text-green-700"> ReDine.</span>
                </h2>

                <p className="mt-5 text-sm sm:text-base leading-7 text-gray-600">
                  Every day, large quantities of edible food go unused,
                  while many people struggle to access regular meals.
                  This gap between food availability and accessibility
                  inspired the idea behind ReDine.
                </p>

                <p className="mt-4 text-sm sm:text-base leading-7 text-gray-600">
                  We created ReDine to make food donation more accessible
                  by providing a common platform where donors can share
                  surplus food and receivers can discover available
                  donations.
                </p>

                <p className="mt-4 text-sm sm:text-base leading-7 text-gray-600">
                  Our goal is to encourage responsible food sharing and
                  help build communities where available food can be put
                  to better use.
                </p>

              </div>

            </div>
          </div>
        </section>

        {/* ================= MISSION & VISION ================= */}
        <section className="bg-white py-14 sm:py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

            <div className="text-center mb-10 sm:mb-12 about-reveal">

              <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
                OUR PURPOSE
              </p>

              <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
                Mission & Vision
              </h2>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">

              <div className="about-reveal border border-gray-200 rounded-xl p-7 sm:p-9 hover:border-green-300 transition-colors duration-300">

                <span className="text-sm font-semibold tracking-wider text-green-700">
                  OUR MISSION
                </span>

                <h3 className="mt-5 text-2xl sm:text-3xl font-bold text-gray-900">
                  Making Food Sharing Accessible.
                </h3>

                <p className="mt-4 text-sm sm:text-base leading-7 text-gray-600">
                  To reduce food waste by connecting surplus food with
                  people in need through an accessible, organized and
                  community-driven platform.
                </p>

              </div>

              <div className="about-reveal about-delay-2 border border-gray-200 rounded-xl p-7 sm:p-9 hover:border-green-300 transition-colors duration-300">

                <span className="text-sm font-semibold tracking-wider text-green-700">
                  OUR VISION
                </span>

                <h3 className="mt-5 text-2xl sm:text-3xl font-bold text-gray-900">
                  A Future with Less Food Waste.
                </h3>

                <p className="mt-4 text-sm sm:text-base leading-7 text-gray-600">
                  A future where edible surplus food is valued and
                  shared responsibly, helping communities improve
                  food accessibility through collaboration.
                </p>

              </div>

            </div>
          </div>
        </section>

        {/* ================= CORE VALUES ================= */}
        <section className="bg-gray-50 py-14 sm:py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

            <div className="text-center mb-10 sm:mb-12 about-reveal">

              <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
                WHAT GUIDES US
              </p>

              <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
                Our Core Values
              </h2>

              <p className="mt-3 text-sm sm:text-base text-gray-600">
                The principles behind everything we aim to achieve.
              </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

              {values.map((value, index) => (
                <div
                  key={value.number}
                  className={`about-reveal about-delay-${index + 1} border-t-2 border-green-700 pt-5 group`}
                >

                  <p className="text-4xl font-bold tracking-tight text-gray-200 group-hover:text-green-700 transition-colors duration-300">
                    {value.number}
                  </p>

                  <div className="mt-5 text-2xl text-green-700">
                    {value.icon}
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {value.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {value.description}
                  </p>

                </div>
              ))}

            </div>

          </div>
        </section>

        {/* ================= SDGS ================= */}
        <section className="bg-white py-14 sm:py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 about-reveal">

              <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
                SUSTAINABLE DEVELOPMENT GOALS
              </p>

              <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
                Supporting Global Goals
              </h2>

              <p className="mt-4 text-sm sm:text-base leading-7 text-gray-600">
                ReDine aligns with global efforts to improve food
                accessibility, encourage responsible consumption
                and strengthen community partnerships.
              </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              {sdgs.map((sdg, index) => (
                <div
                  key={sdg.number}
                  className={`about-reveal about-delay-${index + 1} border border-gray-200 rounded-xl overflow-hidden hover:-translate-y-1 transition-transform duration-300`}
                >

                  <div className={`${sdg.color} p-5 text-white min-h-[130px] flex flex-col justify-between`}>

                    <span className="text-xs font-semibold tracking-wider">
                      SUSTAINABLE DEVELOPMENT GOAL
                    </span>

                    <span className="text-4xl font-bold">
                      {sdg.number}
                    </span>

                  </div>

                  <div className="p-5">

                    <h3 className="text-lg font-semibold text-gray-900">
                      {sdg.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {sdg.description}
                    </p>

                  </div>

                </div>
              ))}

            </div>

          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="bg-green-50 py-14 sm:py-16 lg:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center about-reveal">

            <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
              BE PART OF THE CHANGE
            </p>

            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-tight text-gray-900">
              Join Us in Building a
              <span className="block text-green-700 mt-1">
                Hunger-Free Future.
              </span>
            </h2>

            <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base leading-7 text-gray-600">
              Every food donation can make a difference. Join ReDine
              and become part of a community working towards reducing
              food waste and improving food accessibility.
            </p>

            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-3 bg-green-700 text-white px-7 py-3.5 rounded-lg text-sm font-semibold hover:bg-green-800 transition-colors duration-200"
            >
              Get Started
              <FaArrowRight className="text-xs" />
            </Link>

          </div>
        </section>

      </main>

      <Footer />

      {/* ================= MOTION STYLES ================= */}
      <style>{`
        @keyframes aboutFadeUp {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .about-reveal {
          animation: aboutFadeUp 0.75s ease both;
        }

        .about-delay-1 {
          animation-delay: 0.1s;
        }

        .about-delay-2 {
          animation-delay: 0.2s;
        }

        .about-delay-3 {
          animation-delay: 0.3s;
        }

        .about-delay-4 {
          animation-delay: 0.4s;
        }

        @media (prefers-reduced-motion: reduce) {
          .about-reveal {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
