import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  requestPasswordReset,
  verifyPasswordResetOTP,
  resetPassword,
} from "../services/AuthService";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getErrorMessage = (err) =>
    err?.detail ||
    err?.response?.data?.detail ||
    err?.message ||
    "Something went wrong. Please try again.";

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      await requestPasswordReset(email.trim());

      setStep("otp");
      setSuccess(
        "If an eligible account exists, a verification code has been sent to your email."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter a valid 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);

      const response = await verifyPasswordResetOTP(
        email.trim(),
        otp
      );

      if (!response?.reset_token) {
        throw new Error("Unable to verify the code. Please try again.");
      }

      setResetToken(response.reset_token);
      setStep("password");
      setSuccess("Email verified. You can now create a new password.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (!/[0-9]/.test(password)) {
      setError("Password must contain at least one number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword(resetToken, password);

      setStep("complete");
      setSuccess("Your password has been reset successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      await requestPasswordReset(email.trim());

      setSuccess("If eligible, a new verification code has been sent.");
      setOtp("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100";

  const buttonClass =
    "w-full rounded-xl bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <section className="flex min-h-screen items-center justify-center bg-green-50 px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-8 shadow-lg">

        <div className="text-center">
          <h1 className="text-3xl font-bold text-green-700">
            {step === "email" && "Forgot Password?"}
            {step === "otp" && "Verify Your Email"}
            {step === "password" && "Create New Password"}
            {step === "complete" && "Password Updated"}
          </h1>

          <p className="mt-2 text-gray-600">
            {step === "email" &&
              "Enter your registered email address to receive a verification code."}

            {step === "otp" &&
              `Enter the 6-digit verification code sent to ${email}. The code expires in 3 minutes.`}

            {step === "password" &&
              "Choose a strong password for your ReDine account."}

            {step === "complete" &&
              "Your password has been changed successfully. You can now sign in."}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleRequestOTP} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
                required
                className={inputClass}
              />
            </div>

            <button type="submit" disabled={loading} className={buttonClass}>
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOTP} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Verification Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit code"
                required
                className={`${inputClass} text-center text-xl tracking-[0.4em]`}
              />
              <p className="mt-2 text-xs text-gray-500">
                The code is valid for 3 minutes. You have up to 4 verification attempts.
              </p>
            </div>

            <button type="submit" disabled={loading} className={buttonClass}>
              {loading ? "Verifying..." : "Verify Code"}
            </button>

            <button
              type="button"
              onClick={handleResendOTP}
              disabled={loading}
              className="w-full text-sm font-semibold text-green-700 hover:text-green-800 disabled:opacity-60"
            >
              Resend verification code
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError("");
                setSuccess("");
              }}
              className="w-full text-sm text-gray-600 hover:text-gray-900"
            >
              Change email address
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handleResetPassword} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  className={`${inputClass} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-green-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                  className={`${inputClass} pr-20`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-green-700"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <p className="text-xs leading-5 text-gray-500">
              Use at least 8 characters, including uppercase and lowercase
              letters and a number.
            </p>

            <button type="submit" disabled={loading} className={buttonClass}>
              {loading ? "Updating Password..." : "Reset Password"}
            </button>
          </form>
        )}

        {step === "complete" && (
          <div className="mt-8">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className={buttonClass}
            >
              Continue to Login
            </button>
          </div>
        )}

        {step !== "complete" && (
          <p className="mt-8 text-center text-gray-600">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-semibold text-green-700 hover:underline"
            >
              Login
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
