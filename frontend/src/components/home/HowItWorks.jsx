
export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Register",
      description: "Create an account as a food donor or receiver.",
    },
    {
      number: "02",
      title: "Donate Food",
      description: "Add surplus food details, including quantity and location.",
    },
    {
      number: "03",
      title: "Request Food",
      description: "Receivers browse available donations and submit requests.",
    },
    {
      number: "04",
      title: "Share Food",
      description: "Food reaches people who need it instead of going to waste.",
    },
  ];

  return (
    <section className="bg-white pt-7 pb-12 sm:pt-9 sm:pb-14 lg:pt-10 lg:pb-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* SECTION HEADING */}
        <div className="text-center mb-10 lg:mb-12">
          <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
            HOW IT WORKS
          </p>

          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-gray-900">
            How ReDine Works
          </h2>

          <p className="mt-3 text-sm sm:text-base text-gray-600">
            From food donation to sharing, in four simple steps.
          </p>
        </div>

        {/* DESKTOP TIMELINE */}
        <div className="hidden lg:block relative max-w-6xl mx-auto h-[390px]">

          {/* CONNECTING CURVE */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 1000 390"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 50 190 C 150 190 190 235 280 210 C 380 185 420 90 500 110 C 580 130 630 230 720 205 C 820 175 850 120 950 130"
              stroke="#168447"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* STEP 01 - REGISTER */}
          <div className="absolute left-[5%] top-[48.7%] -translate-x-1/2 -translate-y-1/2">
            <div className="w-12 h-12 rounded-full border-[2.5px] border-green-700 bg-white flex items-center justify-center">
              <span className="font-bold text-green-700">01</span>
            </div>
          </div>

          <div className="absolute left-[5%] top-[61%] -translate-x-1/2 w-[22%] text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Register
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Create an account as a food donor or receiver.
            </p>
          </div>

          {/* STEP 02 - DONATE FOOD */}
          <div className="absolute left-[28%] top-[54%] -translate-x-1/2 -translate-y-1/2">
            <div className="w-12 h-12 rounded-full border-[2.5px] border-green-700 bg-white flex items-center justify-center">
              <span className="font-bold text-green-700">02</span>
            </div>
          </div>

          <div className="absolute left-[28%] top-[68%] -translate-x-1/2 w-[22%] text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Donate Food
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Add surplus food details, including quantity and location.
            </p>
          </div>

          {/* STEP 03 - REQUEST FOOD */}
          <div className="absolute left-[50%] top-[28.2%] -translate-x-1/2 -translate-y-1/2">
            <div className="w-12 h-12 rounded-full border-[2.5px] border-green-700 bg-white flex items-center justify-center">
              <span className="font-bold text-green-700">03</span>
            </div>
          </div>

          <div className="absolute left-[50%] top-[-2%] -translate-x-1/2 w-[22%] text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Request Food
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Receivers browse available donations and submit requests.
            </p>
          </div>

          {/* STEP 04 - SHARE FOOD */}
          <div className="absolute left-[87%] top-[33.3%] -translate-x-1/2 -translate-y-1/2">
            <div className="w-12 h-12 rounded-full border-[2.5px] border-green-700 bg-white flex items-center justify-center">
              <span className="font-bold text-green-700">04</span>
            </div>
          </div>

          <div className="absolute left-[87%] top-[45%] -translate-x-1/2 w-[22%] text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Share Food
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Food reaches people who need it instead of going to waste.
            </p>
          </div>

        </div>

        {/* MOBILE AND TABLET TIMELINE */}
        <div className="lg:hidden max-w-2xl mx-auto">
          <div className="relative ml-5 border-l-2 border-green-700 space-y-8">

            {steps.map((step) => (
              <div
                key={step.number}
                className="relative pl-8"
              >
                <div className="absolute -left-[17px] top-0 w-8 h-8 rounded-full border-2 border-green-700 bg-white flex items-center justify-center">
                  <span className="text-xs font-bold text-green-700">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}

          </div>
        </div>

      </div>
    </section>
  );
}
