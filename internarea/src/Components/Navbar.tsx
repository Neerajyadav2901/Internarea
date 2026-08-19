import React, { useState } from "react";
import Link from "next/link";
import { auth, provider } from "../firebase/firebase";
import { Search, FileText } from "lucide-react";
import { signInWithPopup, signOut } from "firebase/auth";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";

// 1. LANGUAGE CONTEXT IMPORT KIYA GAYA HAI
import { useLanguage } from "@/context/LanguageContext";

const Navbar = () => {
  const user = useSelector(selectuser);
  
  // 2. CONTEXT SE SAARI LOGIC AUR TRANSLATIONS (t) NIKAL LI
  const { 
    currentLang, 
    t, 
    changeLanguage, 
    showFrenchModal, 
    setShowFrenchModal, 
    verifyFrenchOtp, 
    sendFrenchOtp, 
    loading 
  } = useLanguage();
  
  const [frenchOtp, setFrenchOtp] = useState("");
  const userUID = user?.uid || ""; 

  const handlelogin = async () => {
    try {
      await signInWithPopup(auth, provider);
      toast.success("Logged in successfully");
    } catch (error) {
      console.error(error);
      toast.error("Login failed");
    }
  };

  const handlelogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative">
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="text-xl font-bold text-blue-600">
                <img src={"/logo.png"} alt="Logo" className="h-16" />
              </Link>
            </div>

            {/* Navigation Links - TEXT AB CONTEXT SE AAYEGA */}
            <div className="hidden md:flex items-center space-x-6">
              <button className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors">
                <Link href={"/internship"}>
                  <span>{t.internships || "Internships"}</span>
                </Link>
              </button>

              <button className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors">
                <Link href={"/job"}>
                  <span>{t.jobs || "Jobs"}</span>
                </Link>
              </button>

              {/* Resume Builder Link */}
              <button className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 font-medium transition-colors">
                <Link href={"/resume-builder"} className="flex items-center">
                  <FileText size={16} className="mr-1 text-blue-600" />
                  <span>{t.resumeBuilder || "Resume Builder"}</span>
                </Link>
              </button>

              <button className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 font-medium transition-colors">
                <Link href={"/public-space"}>
                  <span>{t.publicSpace || "Public Space"} 🌍</span>
                </Link>
              </button>

              <button className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 font-medium transition-colors">
                <Link href={"/pricing"}>
                  <span>{t.pricing || "Pricing"} 💎</span>
                </Link>
              </button>

              {/* LANGUAGE SELECTOR DROPDOWN */}
              <div className="flex items-center">
                <select 
                  value={currentLang} 
                  onChange={(e) => changeLanguage(e.target.value, userUID)}
                  className="border border-gray-300 rounded px-2 py-1 text-sm bg-gray-50 text-gray-800 focus:outline-none cursor-pointer hover:bg-gray-100 transition"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="pt">Português (Portuguese)</option>
                  <option value="zh">中文 (Chinese)</option>
                </select>
              </div>

              <div className="flex items-center bg-gray-100 rounded-full px-4 py-2">
                <Search size={16} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search opportunities..."
                  className="ml-2 bg-transparent focus:outline-none text-sm w-36 text-black"
                />
              </div>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="relative flex items-center space-x-4">
                  <button className="flex items-center space-x-2">
                    <Link href={"/profile"}>
                      <img
                        src={user.photo || "/logo.png"}
                        alt="Profile"
                        className="w-8 h-8 rounded-full border border-gray-200 object-cover"
                      />
                    </Link>
                  </button>
                  <button
                    className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    onClick={handlelogout}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={handlelogin}
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 flex items-center justify-center space-x-2 hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span className="text-gray-700 font-medium">Continue with Google</span>
                  </button>
                  <Link
                    href="/adminlogin"
                    className="text-gray-600 hover:text-gray-800 font-medium"
                  >
                    Admin
                  </Link>
                </>
              )}
            </div>
            
          </div>
        </div>
      </nav>

      {/* FRENCH LANGUAGE EMAIL OTP MODAL (Managed by Context) */}
      {showFrenchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-80 text-center">
            <h3 className="text-lg font-bold mb-2 text-gray-900">Security Verification</h3>
            <p className="text-sm text-gray-600 mb-4">Switching to French requires email OTP verification.</p>
            
            <button 
              onClick={() => sendFrenchOtp(userUID)} 
              disabled={loading}
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded mb-4 w-full hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send OTP to Email"}
            </button>

            <input 
              type="text" 
              placeholder="Enter 6-digit OTP" 
              value={frenchOtp}
              onChange={(e) => setFrenchOtp(e.target.value)}
              className="border border-gray-300 p-2 w-full rounded mb-4 text-center tracking-widest text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex space-x-2">
              <button 
                onClick={async () => {
                  const success = await verifyFrenchOtp(frenchOtp, userUID);
                  if (success) setFrenchOtp(""); // Clear input on success
                }}
                disabled={loading}
                className="bg-green-600 text-white text-sm px-4 py-2 rounded w-full hover:bg-green-700 transition disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify & Apply"}
              </button>
              <button 
                onClick={() => {
                  setShowFrenchModal(false);
                  setFrenchOtp(""); // Clear input on cancel
                }}
                className="bg-gray-300 text-gray-700 text-sm px-4 py-2 rounded w-full hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;