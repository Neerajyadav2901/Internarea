import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Link from "next/link";
import { Mail, KeyRound } from "lucide-react";

const ForgotPassword = () => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone.trim()) {
      toast.error("Please enter your email or phone number");
      return;
    }

    try {
      setLoading(true);
      setGeneratedPassword(""); // UI se purana password clear karein
      
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/user/forgot-password`, {
        emailOrPhone,
      });

      toast.success(res.data.message);
      // Backend se jo random password aaya hai use display karein
      setGeneratedPassword(res.data.newPassword); 

    } catch (error: any) {
      const errorMsg = error.response?.data?.error || "Failed to reset password";
      toast.error(errorMsg); // "You can use this option only once per day." yahi dikhega
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
            <KeyRound className="h-6 w-6 text-blue-600" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold text-gray-900">
          Forgot Password
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Enter your registered email or phone number to reset
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleReset}>
            <div>
              <label htmlFor="emailOrPhone" className="block text-sm font-medium text-gray-700">
                Email / Phone Number
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="emailOrPhone"
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className="block w-full text-black pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g. user@gmail.com or 9876543210"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </form>

          {/* Generated Password Result */}
          {generatedPassword && (
            <div className="mt-6 p-4 bg-green-50 rounded-md border border-green-200 text-center">
              <p className="text-sm text-green-800 font-medium mb-2">Your new secure password is:</p>
              <div className="bg-white px-4 py-2 rounded border border-green-100 inline-block">
                <code className="text-xl font-mono text-gray-900 tracking-wider">
                  {generatedPassword}
                </code>
              </div>
              <p className="text-xs text-green-600 mt-2">
                (Contains only uppercase & lowercase letters) <br />
                Please save it securely.
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm font-medium text-blue-600 hover:text-blue-500">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
