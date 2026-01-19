// components/SignInModal.tsx
import { useState, useEffect } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import axios from "axios";
import { useMergeCarts } from "@/hooks/useMergeCarts";

export default function SignInModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState(3);
  const [canResend, setCanResend] = useState(false);

  const { mergeCarts } = useMergeCarts();

  const api = axios.create({
    baseURL: "/api",
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true, // ✅ Important for cookies
  });

  useEffect(() => {
    let interval;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!isOpen) return null;

  const handleSendOtp = async () => {
    if (mobileNumber.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/sendotp", {
        mobile_number: mobileNumber,
      });

      if (
        response.data &&
        response.data.items &&
        response.data.items.length > 0
      ) {
        const otpData = response.data.items[0];

        setTimer(otpData.expire_time || 180);
        setAttemptsRemaining(otpData.attempts_remaining || 3);
        setCanResend(false);
        setStep(2);
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.items?.[0]?._metadata?.message ||
        err.response?.data?.message ||
        "Failed to send OTP. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (attemptsRemaining <= 0) {
      setError("Maximum OTP attempts reached. Please try again later.");
      return;
    }

    setLoading(true);
    setError("");
    setOtp(["", "", "", "", "", ""]);

    try {
      const response = await api.post("/auth/sendotp", {
        mobile_number: mobileNumber,
      });

      if (
        response.data &&
        response.data.items &&
        response.data.items.length > 0
      ) {
        const otpData = response.data.items[0];

        setTimer(otpData.expire_time || 180);
        setAttemptsRemaining(otpData.attempts_remaining || 3);
        setCanResend(false);
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.items?.[0]?._metadata?.message ||
        err.response?.data?.message ||
        "Failed to resend OTP. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }
  };

const loginExistingUser = async (userData) => {
  if (!userData?.email) {
    setError("User email not found");
    return;
  }

  try {
    setLoading(true);

    // ✅ Generate token (stores in HttpOnly cookie)
    const tokenResponse = await api.post("/auth/generatetoken", {
      email: userData.email,
      password: process.env.NEXT_PUBLIC_DEFAULT_USER_PASSWORD,
    });

    if (tokenResponse.data.success) {
      // ✅ Store non-sensitive user data
      localStorage.setItem(
        "userData",
        JSON.stringify({
          email: userData.email,
          firstname: userData.firstname || "",
          lastname: userData.lastname || "",
        })
      );

      // ✅ Merge carts with error handling
      try {
        await mergeCarts();
        console.log("✅ Cart merge completed");
      } catch (mergeError) {
        console.error("⚠️ Cart merge failed (non-critical):", mergeError);
        // Don't block login if merge fails
      }

      onClose();
      window.dispatchEvent(new Event('userLoggedIn'));
    }
  } catch (err) {
    console.error("Login error:", err);
    const errorMessage =
      err.response?.data?.message || "Login failed. Please try again.";
    setError(errorMessage);
  } finally {
    setLoading(false);
  }
};

  const handleVerifyOtp = async () => {
    const otpValue = otp.join("");

    if (otpValue.length !== 6) {
      setError("Please enter complete OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/verifyotp", {
        mobile_number: mobileNumber,
        otp: otpValue,
      });

      if (response.data.items && response.data.items.length > 0) {
        const metadata = response.data.items[0]._metadata;

        if (metadata && !metadata.success) {
          setError(metadata.message || "Invalid OTP. Please try again.");
          setLoading(false);
          return;
        }

        const isExistingCustomer = response.data.items[0].is_existing_customer;

        if (!isExistingCustomer) {
          setStep(3);
          setLoading(false);
        } else {
          const user = response.data.items?.[0];
          if (!user || !user.email) {
            setError("User data not found after OTP verification");
            setLoading(false);
            return;
          }
          await loginExistingUser(user);
        }
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.items?.[0]?._metadata?.message ||
        err.response?.data?.message ||
        "Invalid OTP. Please try again.";
      setError(errorMessage);
      setLoading(false);
    }
  };

 const handleRegistration = async () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setEmailError("Please enter a valid email address");
    return;
  }
  if (!firstName.trim() || !lastName.trim()) {
    setError("Please enter your name");
    return;
  }

  setLoading(true);
  setError("");
  setEmailError("");

  try {

    // ✅ ADD LOGGING
    console.log("🔍 Registration data:", {
      firstname: firstName,
      lastname: lastName,
      email: email,
      mobile_number: mobileNumber,
      hasPassword: !!process.env.NEXT_PUBLIC_DEFAULT_USER_PASSWORD
    });

    // ✅ Create customers
    const createResponse = await api.post("/auth/createcustomer", {
      firstname: firstName,
      lastname: lastName,
      email: email,
      password: process.env.NEXT_PUBLIC_DEFAULT_USER_PASSWORD,
      mobile_number: mobileNumber,
    });

    if (!createResponse.data.customer) {
      throw new Error("Customer creation failed");
    }

    console.log("✅ Customer created:", createResponse.data.customer);

    // ✅ Generate token (stores in HttpOnly cookie)
    const tokenResponse = await api.post("/auth/generatetoken", {
      email: email,
      password: process.env.NEXT_PUBLIC_DEFAULT_USER_PASSWORD,
    });

    if (tokenResponse.data.success) {
      // ✅ Store non-sensitive user data
      localStorage.setItem(
        "userData",
        JSON.stringify({
          email: email,
          firstname: firstName,
          lastname: lastName,
        })
      );

      // ✅ Merge carts with error handling
      try {
        await mergeCarts();
        console.log("✅ Cart merge completed for new user");
      } catch (mergeError) {
        console.error("⚠️ Cart merge failed (non-critical):", mergeError);
        // Don't block registration if merge fails
      }

      onClose();
      window.dispatchEvent(new Event('userLoggedIn'));
    }
  } catch (err) {
    console.error("Registration error:", err);
    const errorMessage =
      err.response?.data?.message || "Registration failed. Please try again.";
    setError(errorMessage);
  } finally {
    setLoading(false);
  }
};


  const handleEdit = () => {
    setStep(1);
    setOtp(["", "", "", "", "", ""]);
    setError("");
    setTimer(0);
    setCanResend(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-[rgba(51,51,51,0.55)]"
        onClick={onClose}
      />

      <div className="relative bg-[#E7F5FD] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[600px] mx-4 overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 hover:bg-gray-100 transition-colors shadow-md"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="flex flex-col md:flex-row">
          <div className="md:w-1/2 p-8 flex flex-col items-center justify-center">
            <div className="relative rounded-2xl mb-4">
              <Image
                src="/images/medizin_store.svg"
                alt="Pharmacist"
                width={300}
                height={300}
              />
            </div>
            {step === 3 && (
              <p className="text-sm text-gray-600 text-center mt-4">
                Easily find and buy your medicines...
              </p>
            )}
          </div>

          <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Step 1: Mobile Number */}
            {step === 1 && (
              <>
                <h2 className="text-2xl font-semibold text-[#063851] mb-8">
                  Sign In / Sign Up
                </h2>
                <div className="space-y-6">
                  <div>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        setError("");
                      }}
                      placeholder="Enter your mobile number"
                      className="w-full py-3 border-b-2 border-[#03C777] bg-transparent focus:outline-none text-[#8C8F91] transition-colors"
                      maxLength="10"
                    />
                    <p className="text-xs text-[#00739B] mt-2">
                      OTP will be sent to this Number
                    </p>
                  </div>
                  <button
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="w-full bg-[#03C777] cursor-pointer text-white py-3 rounded-lg font-semibold bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] hover:opacity-90 transition-opacity shadow-lg disabled:opacity-50"
                  >
                    {loading ? "Sending..." : "Continue"}
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    By signing up, I agree to the{" "}
                    <a href="#" className="text-[#00739B] hover:underline">
                      Privacy policy
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-[#00739B] hover:underline">
                      Terms and Conditions
                    </a>
                  </p>
                </div>
              </>
            )}

            {/* Step 2: OTP Verification */}
            {step === 2 && (
              <>
                <h2 className="text-2xl font-semibold text-[#063851] mb-2">
                  Enter OTP
                </h2>
                <p className="text-md text-[#313739] mb-6">
                  Provide OTP sent to {mobileNumber}{" "}
                  <button
                    onClick={handleEdit}
                    className="text-[#00739B] hover:underline"
                  >
                    Edit
                  </button>
                </p>

                <div className="space-y-6">
                  <div className="flex gap-3 justify-start">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-${index}`}
                        type="text"
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        maxLength="1"
                        className="w-8 h-8 text-center text-md text-[#063851] font-semibold border-2 border-[#03C777] rounded-md focus:outline-none focus:border-[#01A462] bg-white"
                      />
                    ))}
                  </div>

                  <div className="text-start space-y-1">
                    {timer > 0 ? (
                      <>
                        <p className="text-sm text-gray-500">
                          Time Remaining: {formatTime(timer)}
                        </p>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={handleResendOtp}
                          disabled={loading || attemptsRemaining <= 0}
                          className="text-sm text-[#00739B] cursor-pointer hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loading ? "Resending..." : "Resend OTP"}
                        </button>
                        {attemptsRemaining > 0 && (
                          <p className="text-xs text-gray-400">
                            Attempts remaining: {attemptsRemaining}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <button
                    onClick={handleVerifyOtp}
                    disabled={loading}
                    className="w-full bg-[#03C777] cursor-pointers text-white py-3 rounded-lg font-semibold bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] hover:opacity-90 transition-opacity shadow-lg disabled:opacity-50"
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              </>
            )}

            {/* Step 3: Registration Form */}
            {step === 3 && (
              <>
                <h2 className="text-2xl font-semibold text-[#063851] mb-2">
                  Welcome!
                </h2>
                <p className="text-sm text-[#313739] mb-6">
                  Your health journey starts here...
                </p>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-md text-[#063851] mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder=""
                        className="w-full py-2 px-3 border-b-2 border-[#03C777] bg-transparent focus:outline-none text-gray-800"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-md text-[#063851] mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder=""
                        className="w-full py-2 px-3 border-b-2 border-[#03C777] bg-transparent focus:outline-none text-gray-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-md text-[#063851] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError("");
                      }}
                      placeholder=""
                      className="w-full py-2 px-3 border-b-2 border-[#03C777] bg-transparent focus:outline-none text-gray-800"
                    />
                    {emailError && (
                      <p className="text-xs text-red-500 mt-1">{emailError}</p>
                    )}
                  </div>

                  <button
                    onClick={handleRegistration}
                    disabled={loading}
                    className="w-full bg-[#03C777] text-white py-3 rounded-lg font-semibold bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] hover:opacity-90 transition-opacity shadow-lg mt-6 disabled:opacity-50"
                  >
                    {loading ? "Registering..." : "Continue"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}