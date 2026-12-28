
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  registerUser,
  firebaseRegister,
} from "../services/authService";

import registerVideo from "../assets/videos/redine-food-sharing.mp4";
import redineLogo from "../assets/images/logo.redine.png";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  // ==========================================
  // Google Social Registration Information
  // ==========================================

  const [socialData, setSocialData] = useState(null);

  // ==========================================
  // Detect Google Registration
  // ==========================================

  const socialLogin =
    location.state?.socialLogin === true ||
    Boolean(
      sessionStorage.getItem(
        "redine_google_registration"
      )
    );

  // ==========================================
  // Form State
  // ==========================================

  const [formData, setFormData] = useState({
    fullName:
      location.state?.name || "",

    email:
      location.state?.email || "",

    phone: "",

    password: "",

    confirmPassword: "",

    role: "donor",
  });

  const [loading, setLoading] = useState(false);

  // ==========================================
  // Load Google Registration Information
  // ==========================================

  useEffect(() => {

    // ----------------------------------------
    // Priority 1:
    // Read from React Router state
    // ----------------------------------------

    if (
      location.state?.socialLogin === true &&
      location.state?.idToken
    ) {

      const routerData = {
        idToken:
          location.state.idToken,

        name:
          location.state.name || "",

        email:
          location.state.email || "",
      };

      console.log(
        "Google registration data loaded from Router state."
      );

      setSocialData(routerData);

      setFormData((prev) => ({
        ...prev,

        fullName:
          routerData.name ||
          prev.fullName,

        email:
          routerData.email ||
          prev.email,
      }));

      // Also keep a temporary backup
      // in sessionStorage.

      sessionStorage.setItem(
        "redine_google_registration",
        JSON.stringify(routerData)
      );

      return;
    }

    // ----------------------------------------
    // Priority 2:
    // Read from sessionStorage
    // ----------------------------------------

    const storedData =
      sessionStorage.getItem(
        "redine_google_registration"
      );

    if (!storedData) {
      return;
    }

    try {

      const parsedData =
        JSON.parse(storedData);

      if (!parsedData?.idToken) {

        console.error(
          "Stored Google registration data does not contain an ID token."
        );

        sessionStorage.removeItem(
          "redine_google_registration"
        );

        return;
      }

      console.log(
        "Google registration data loaded from sessionStorage."
      );

      setSocialData(parsedData);

      setFormData((prev) => ({
        ...prev,

        fullName:
          parsedData.name ||
          prev.fullName,

        email:
          parsedData.email ||
          prev.email,
      }));

    } catch (error) {

      console.error(
        "Failed to read Google registration data:",
        error
      );

      sessionStorage.removeItem(
        "redine_google_registration"
      );
    }

  }, [location.state]);

  // ==========================================
  // Handle Input Changes
  // ==========================================

  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // Handle Registration
  // ==========================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    // ========================================
    // GOOGLE REGISTRATION
    // ========================================

    if (socialLogin) {

      // --------------------------------------
      // Get latest registration data
      // --------------------------------------

      let registrationData =
        socialData;

      // --------------------------------------
      // Fallback to Router state
      // --------------------------------------

      if (
        !registrationData?.idToken &&
        location.state?.idToken
      ) {

        registrationData = {
          idToken:
            location.state.idToken,

          name:
            location.state.name || "",

          email:
            location.state.email || "",
        };
      }

      // --------------------------------------
      // Fallback to sessionStorage
      // --------------------------------------

      if (
        !registrationData?.idToken
      ) {

        const storedData =
          sessionStorage.getItem(
            "redine_google_registration"
          );

        if (storedData) {

          try {

            registrationData =
              JSON.parse(storedData);

          } catch (error) {

            console.error(
              "Failed to parse stored Google registration data:",
              error
            );
          }
        }
      }

      // --------------------------------------
      // Final ID token validation
      // --------------------------------------

      if (
        !registrationData?.idToken
      ) {

        alert(
          "Google authentication information is missing. Please login with Google again."
        );

        sessionStorage.removeItem(
          "redine_google_registration"
        );

        navigate("/login");

        return;
      }

      // --------------------------------------
      // Validate phone
      // --------------------------------------

      if (!formData.phone.trim()) {

        alert(
          "Please enter your phone number."
        );

        return;
      }

      // --------------------------------------
      // Validate role
      // --------------------------------------

      if (!formData.role) {

        alert(
          "Please select your role."
        );

        return;
      }

      try {

        setLoading(true);

        console.log(
          "Registering Google user..."
        );

        // ------------------------------------
        // Send Firebase ID token to backend
        // ------------------------------------

        const response =
          await firebaseRegister({

            idToken:
              registrationData.idToken,

            phone:
              formData.phone.trim(),

            role:
              formData.role,
          });

        console.log(
          "Google Registration Response:",
          response
        );

        // ------------------------------------
        // Remove temporary registration data
        // ------------------------------------

        sessionStorage.removeItem(
          "redine_google_registration"
        );

        // ------------------------------------
        // Verify backend returned user
        // ------------------------------------

        if (!response?.user) {

          throw new Error(
            "Registration succeeded, but user information was not returned."
          );
        }

        alert(
          "Google account registered successfully!"
        );

        // ------------------------------------
        // Redirect based on role
        // ------------------------------------

        const role =
          response.user.role?.toLowerCase();

        if (role === "donor") {

          navigate(
            "/dashboard"
          );

        } else if (
          role === "receiver"
        ) {

          navigate(
            "/receiver-dashboard"
          );

        } else {

          navigate("/login");
        }

      } catch (error) {

        console.error(
          "Google Registration Error:",
          error
        );

        alert(
          error?.detail ||
          error?.message ||
          error?.response?.data?.detail ||
          "Google registration failed."
        );

      } finally {

        setLoading(false);
      }

      return;
    }

    // ========================================
    // NORMAL REGISTRATION
    // ========================================

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {

      alert(
        "Please fill in all fields."
      );

      return;
    }

    // ----------------------------------------
    // Password confirmation
    // ----------------------------------------

    if (
      formData.password !==
      formData.confirmPassword
    ) {

      alert(
        "Passwords do not match!"
      );

      return;
    }

    // ----------------------------------------
    // Role validation
    // ----------------------------------------

    if (!formData.role) {

      alert(
        "Please select your role."
      );

      return;
    }

    try {

      setLoading(true);

      await registerUser(
        formData
      );

      alert(
        "Registration Successful!"
      );

      navigate("/login");

    } catch (error) {

      console.error(
        "Registration Error:",
        error
      );

      alert(
        error?.detail ||
        error?.message ||
        error?.response?.data?.detail ||
        "Registration Failed"
      );

    } finally {

      setLoading(false);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <section
      className="
        relative
        min-h-screen
        w-full
        flex
        items-center
        justify-center
        overflow-hidden
        px-4
        sm:px-6
        py-6
        sm:py-8
      "
    >

      {/* VIDEO BACKGROUND */}

      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source
          src={registerVideo}
          type="video/mp4"
        />
      </video>

      {/* LIGHTER GREEN OVERLAY */}

      
{/* LIGHTER GREEN OVERLAY */}

<div
  className="
    absolute
    inset-0
    bg-gradient-to-br
    from-green-950/50
    via-green-950/30
    to-green-900/40
  "
      />

      {/* MAIN CONTENT */}

      <div
        className="
          relative
          z-10
          w-full
          max-w-7xl
          mx-auto
          grid
          grid-cols-1
          lg:grid-cols-2
          items-center
          gap-6
          lg:gap-10
        "
      >

        {/* LEFT BRANDING SECTION */}

        <div
          className="
            hidden
            lg:flex
            flex-col
            items-start
            justify-center
            text-white
            pl-8
            xl:pl-16
          "
        >

          {/* BRAND LOGO AND WORDMARK */}

          <div className="flex items-center gap-4 mb-8">

            <img
              src={redineLogo}
              alt="ReDine Logo"
              className="
                w-24
                xl:w-28
                h-auto
                object-contain
              "
            />

            <span
              className="
                text-4xl
                xl:text-5xl
                font-extrabold
                tracking-tight
                text-white
              "
            >
              Re<span className="text-green-300">Dine</span>
            </span>

          </div>

          {/* BRAND MESSAGE */}

          <h1
            className="
              text-5xl
              xl:text-[52px]
              font-bold
              leading-tight
              tracking-tight
              max-w-xl
            "
          >
            Share Food.

            <span className="block text-green-300">
              Share Hope.
            </span>
          </h1>

          <p
            className="
              mt-5
              max-w-lg
              text-base
              xl:text-lg
              leading-7
              text-white
            "
          >
            Connect surplus food with people who need it. Together,
            we can reduce food waste and build stronger communities.
          </p>

          {/* DECORATIVE ACCENT */}

          <div className="mt-7 flex items-center gap-3">

            <span className="w-12 h-1 rounded-full bg-green-300" />

            <span className="w-3 h-1 rounded-full bg-white/70" />

            <span className="w-3 h-1 rounded-full bg-white/40" />

          </div>

        </div>

        {/* REGISTRATION CARD */}

        <div
          className="
            w-full
            max-w-[460px]
            mx-auto
            bg-white/95
            backdrop-blur-xl
            rounded-2xl
            shadow-2xl
            border
            border-white/70
            p-5
            sm:p-6
          "
        >

          {/* MOBILE LOGO */}

          <div
            className="
              flex
              items-center
              justify-center
              gap-2
              mb-4
              lg:hidden
            "
          >

            <img
              src={redineLogo}
              alt="ReDine Logo"
              className="
                w-10
                h-10
                object-contain
              "
            />

            <span
              className="
                text-2xl
                font-extrabold
                tracking-tight
                text-green-700
              "
            >
              ReDine
            </span>

          </div>

          {/* HEADING */}

          <div className="text-center">

            <h1
              className="
                text-2xl
                sm:text-[27px]
                font-bold
                tracking-tight
                text-green-700
              "
            >
              {socialLogin
                ? "Complete Your ReDine Profile"
                : "Create Your Account"}
            </h1>

            <p className="mt-1.5 text-sm text-gray-600">
              {socialLogin
                ? "Complete your profile to continue with ReDine."
                : "Join ReDine and help reduce food waste."}
            </p>

          </div>

          {/* GOOGLE ACCOUNT NOTICE */}

          {socialLogin && (

            <div
              className="
                mt-4
                bg-green-50
                border
                border-green-200
                rounded-xl
                p-3
              "
            >

              <p className="text-sm text-green-800 font-medium">
                Google account verified
              </p>

              <p className="mt-1 text-sm text-gray-600 break-all">
                {formData.email}
              </p>

            </div>
          )}

          {/* REGISTRATION FORM */}

          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-3.5"
          >

            {/* FULL NAME */}

            <div>

              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1
                "
              >
                Full Name
              </label>

              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                readOnly={socialLogin}
                className={`
                  w-full
                  px-3.5
                  py-2.5
                  text-sm
                  border
                  border-gray-300
                  rounded-lg
                  focus:outline-none
                  focus:ring-2
                  focus:ring-green-600
                  focus:border-green-600
                  transition
                  ${
                    socialLogin
                      ? "bg-gray-100 cursor-not-allowed"
                      : "bg-white"
                  }
                `}
              />

            </div>

            {/* EMAIL */}

            <div>

              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1
                "
              >
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                readOnly={socialLogin}
                className={`
                  w-full
                  px-3.5
                  py-2.5
                  text-sm
                  border
                  border-gray-300
                  rounded-lg
                  focus:outline-none
                  focus:ring-2
                  focus:ring-green-600
                  focus:border-green-600
                  transition
                  ${
                    socialLogin
                      ? "bg-gray-100 cursor-not-allowed"
                      : "bg-white"
                  }
                `}
              />

            </div>

            {/* PHONE */}

            <div>

              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1
                "
              >
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
                className="
                  w-full
                  px-3.5
                  py-2.5
                  text-sm
                  border
                  border-gray-300
                  rounded-lg
                  focus:outline-none
                  focus:ring-2
                  focus:ring-green-600
                  focus:border-green-600
                  transition
                "
              />

            </div>

            {/* PASSWORD FIELDS */}

            {!socialLogin && (

              <>

                {/* PASSWORD */}

                <div>

                  <label
                    className="
                      block
                      text-sm
                      font-medium
                      text-gray-700
                      mb-1
                    "
                  >
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    required
                    className="
                      w-full
                      px-3.5
                      py-2.5
                      text-sm
                      border
                      border-gray-300
                      rounded-lg
                      focus:outline-none
                      focus:ring-2
                      focus:ring-green-600
                      focus:border-green-600
                      transition
                    "
                  />

                </div>

                {/* CONFIRM PASSWORD */}

                <div>

                  <label
                    className="
                      block
                      text-sm
                      font-medium
                      text-gray-700
                      mb-1
                    "
                  >
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                    className="
                      w-full
                      px-3.5
                      py-2.5
                      text-sm
                      border
                      border-gray-300
                      rounded-lg
                      focus:outline-none
                      focus:ring-2
                      focus:ring-green-600
                      focus:border-green-600
                      transition
                    "
                  />

                </div>

              </>
            )}

            {/* ROLE */}

            <div>

              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1.5
                "
              >
                Select Your Role
              </label>

              <div className="grid grid-cols-2 gap-3">

                {/* DONOR */}

                <label
                  className={`
                    flex
                    items-center
                    gap-2
                    cursor-pointer
                    rounded-lg
                    border
                    px-3
                    py-2.5
                    text-sm
                    transition
                    ${
                      formData.role === "donor"
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-300 bg-white text-gray-700 hover:border-green-400"
                    }
                  `}
                >

                  <input
                    type="radio"
                    name="role"
                    value="donor"
                    checked={formData.role === "donor"}
                    onChange={handleChange}
                    className="accent-green-700"
                  />

                  <span className="font-medium">
                    Donor
                  </span>

                </label>

                {/* RECEIVER */}

                <label
                  className={`
                    flex
                    items-center
                    gap-2
                    cursor-pointer
                    rounded-lg
                    border
                    px-3
                    py-2.5
                    text-sm
                    transition
                    ${
                      formData.role === "receiver"
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-300 bg-white text-gray-700 hover:border-green-400"
                    }
                  `}
                >

                  <input
                    type="radio"
                    name="role"
                    value="receiver"
                    checked={formData.role === "receiver"}
                    onChange={handleChange}
                    className="accent-green-700"
                  />

                  <span className="font-medium">
                    Receiver
                  </span>

                </label>

              </div>

            </div>

            {/* REGISTER BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                bg-green-700
                text-white
                py-3
                rounded-lg
                font-semibold
                text-sm
                hover:bg-green-800
                hover:shadow-lg
                active:scale-[0.99]
                transition-all
                duration-200
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
            >

              {loading
                ? socialLogin
                  ? "Creating Profile..."
                  : "Creating Account..."
                : socialLogin
                  ? "Complete Google Registration"
                  : "Create Account"}

            </button>

          </form>

          {/* LOGIN LINK */}

          <p
            className="
              mt-6
              text-center
              text-sm
              text-gray-600
            "
          >

            Already have an account?{" "}

            <Link
              to="/login"
              className="
                text-green-700
                font-semibold
                hover:text-green-800
                hover:underline
                transition
              "
            >
              Login
            </Link>

          </p>

        </div>

      </div>

    </section>
  );
}
