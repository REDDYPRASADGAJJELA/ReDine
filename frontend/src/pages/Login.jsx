
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";

import {
  loginUser,
  firebaseLogin,
  getLoggedInUser,
} from "../services/AuthService";

import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

import loginBackground from "../assets/images/redine.login.png";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Redirect according to role
  const redirectUser = (user) => {
    const role = user?.role?.toLowerCase();

    if (role === "donor") {
      navigate("/dashboard");
    } else if (role === "receiver") {
      navigate("/receiver-dashboard");
    } else {
      navigate("/");
    }
  };

  // Email and password login
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await loginUser(
        formData.email.trim(),
        formData.password
      );

      const user = getLoggedInUser();

      if (!user) {
        throw new Error("User information not found.");
      }

      alert(`Welcome ${user.name}!`);
      redirectUser(user);

    } catch (error) {
      console.error("Login Error:", error);

      const message =
        error?.detail ||
        error?.response?.data?.detail ||
        error?.message ||
        "Invalid email or password.";

      alert(message);

    } finally {
      setLoading(false);
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    // Prevent multiple Google login attempts
    if (loading) return;

    try {
      setLoading(true);

      const result = await signInWithPopup(
        auth,
        googleProvider
      );

      const firebaseUser = result.user;

      // Get a valid Firebase ID token.
      // Firebase refreshes it automatically when required.
      const idToken = await firebaseUser.getIdToken();

      const data = await firebaseLogin(idToken);

      // Existing Google user
      if (
        data?.is_new_user === false &&
        data?.user &&
        data?.access_token
      ) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        alert(`Welcome ${data.user.name}!`);
        redirectUser(data.user);

        return;
      }

      // New Google user
      if (
        data?.is_new_user === true &&
        data?.needs_role === true
      ) {
        const googleRegistrationData = {
          idToken,
          name:
            data?.name ||
            firebaseUser.displayName ||
            "",
          email:
            data?.email ||
            firebaseUser.email ||
            "",
        };

        sessionStorage.setItem(
          "redine_google_registration",
          JSON.stringify(googleRegistrationData)
        );

        navigate("/register", {
          state: {
            socialLogin: true,
            provider: "google",
            idToken,
            name:
              data?.name ||
              firebaseUser.displayName ||
              "",
            email:
              data?.email ||
              firebaseUser.email ||
              "",
          },
        });

        return;
      }

      throw new Error(
        "Google authentication completed, but the ReDine account status could not be determined."
      );

    } catch (error) {
      console.error("Google Login Error:", error);

      if (error?.code === "auth/popup-closed-by-user") {
        return;
      }

      if (error?.code === "auth/popup-blocked") {
        alert(
          "Google login popup was blocked. Please allow popups for ReDine and try again."
        );
        return;
      }

      const message =
        error?.detail ||
        error?.response?.data?.detail ||
        error?.message ||
        "Google login failed. Please try again.";

      alert(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Login card entrance animation */}
      <style>{`
        @keyframes loginEnter {
          from {
            opacity: 0;
            transform: translateX(55px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .login-card-animation {
          animation: loginEnter 750ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .login-card-animation {
            animation: none;
          }
        }
      `}</style>

      <div
        className="
          relative
          min-h-screen
          w-full
          flex
          items-center
          justify-center
          lg:justify-end
          px-5
          sm:px-8
          lg:px-12
          xl:px-16
          py-8
          overflow-hidden
          bg-[#f7faf7]
          bg-no-repeat
        "
        style={{
          backgroundImage: `url(${loginBackground})`,
          backgroundSize: "70% auto",
          backgroundPosition: "left center",
        }}
      >
        {/* HOME NAVIGATION */}
        <Link
          to="/"
          className="
            absolute
            left-5
            top-5
            sm:left-8
            sm:top-7
            z-20
            inline-flex
            items-center
            gap-2
            text-sm
            font-semibold
            text-green-800
            transition-colors
            duration-200
            hover:text-green-600
            hover:underline
            underline-offset-4
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-green-700
            focus-visible:ring-offset-4
            rounded-sm
          "
        >
          <span aria-hidden="true">←</span>
          <span>Back to Home</span>
        </Link>

        {/* LOGIN CARD */}
        <div
          className="
            login-card-animation
            relative
            w-full
            max-w-[410px]
            bg-white/95
            backdrop-blur-md
            rounded-2xl
            shadow-xl
            border
            border-white
            p-6
            sm:p-7
            lg:mr-[2%]
            xl:mr-[3%]
          "
        >
          {/* HEADER */}
          <div className="flex flex-col items-center justify-center text-center">
            <h1 className="
              w-full
              text-center
              text-2xl
              font-bold
              tracking-tight
              text-green-700
            ">
              Welcome Back
            </h1>

            <p className="
              mt-2
              w-full
              text-center
              text-xs
              text-gray-600
            ">
              Sign in to continue to ReDine
            </p>
          </div>

          {/* LOGIN FORM */}
          <form
            onSubmit={handleLogin}
            className="mt-6 space-y-4"
          >
            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="
                  block
                  text-xs
                  font-semibold
                  text-gray-700
                  mb-1.5
                "
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="
                  w-full
                  h-11
                  px-3
                  text-xs
                  border
                  border-gray-300
                  rounded-lg
                  text-gray-800
                  bg-white
                  placeholder-gray-400
                  transition-all
                  duration-200
                  focus:outline-none
                  focus:ring-2
                  focus:ring-green-600
                  focus:border-green-600
                "
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="
                  block
                  text-xs
                  font-semibold
                  text-gray-700
                  mb-1.5
                "
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="
                  w-full
                  h-11
                  px-3
                  text-xs
                  border
                  border-gray-300
                  rounded-lg
                  text-gray-800
                  bg-white
                  placeholder-gray-400
                  transition-all
                  duration-200
                  focus:outline-none
                  focus:ring-2
                  focus:ring-green-600
                  focus:border-green-600
                "
              />
            </div>

            {/* REMEMBER + FORGOT */}
            <div className="
              flex
              items-center
              justify-between
              text-xs
            ">
              <label className="
                flex
                items-center
                gap-2
                text-gray-600
                cursor-pointer
              ">
                <input
                  type="checkbox"
                  className="
                    w-3.5
                    h-3.5
                    accent-green-700
                    cursor-pointer
                  "
                />
                <span>Remember Me</span>
              </label>

              <Link
                to="/forgot-password"
                className="
                  text-green-700
                  font-semibold
                  hover:text-green-800
                  hover:underline
                  transition
                "
              >
                Forgot Password?
              </Link>
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                h-11
                bg-green-700
                text-white
                rounded-lg
                font-semibold
                text-xs
                hover:bg-green-800
                hover:shadow-lg
                active:scale-[0.99]
                transition-all
                duration-200
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
            >
              {loading ? "Signing In..." : "Login"}
            </button>
          </form>

          {/* DIVIDER */}
          <div className="
            flex
            items-center
            gap-3
            my-5
          ">
            <div className="flex-1 h-px bg-gray-200" />

            <span className="
              text-[10px]
              font-medium
              tracking-wide
              text-gray-400
              whitespace-nowrap
            ">
              OR CONTINUE WITH
            </span>

            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* GOOGLE LOGIN */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            title="Continue with Google"
            className="
              w-full
              h-11
              border
              border-gray-300
              rounded-lg
              bg-white
              flex
              items-center
              justify-center
              gap-3
              hover:border-green-600
              hover:bg-green-50
              hover:shadow-md
              transition-all
              duration-200
              disabled:opacity-60
              disabled:cursor-not-allowed
            "
          >
            <FcGoogle size={20} />

            <span className="
              font-semibold
              text-xs
              text-gray-700
            ">
              {loading
                ? "Signing In..."
                : "Continue with Google"}
            </span>
          </button>

          {/* REGISTER */}
          <p className="
            mt-5
            text-center
            text-xs
            text-gray-600
          ">
            Don't have an account?{" "}

            <Link
              to="/register"
              className="
                font-semibold
                text-green-700
                hover:text-green-800
                hover:underline
              "
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
