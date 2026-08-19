import Navbar from "@/Components/Navbar";
import "../styles/globals.css";
import type { AppProps } from "next/app";
import { store } from "../store/store";
import { Provider, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { auth } from "@/firebase/firebase";
import { login, logout } from "@/Feature/Userslice";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from "axios";
import Footer from "@/Components/Fotter"; 

// NAYA IMPORT: Language Context Provider
import { LanguageProvider } from "@/context/LanguageContext";

function AuthListener() {
  const dispatch = useDispatch();
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [loginOtp, setLoginOtp] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (authuser) => {
      if (authuser) {
        // SAFE URL LOGIC: Taaki //api/user/sync ki problem na aaye
        const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const apiUrl = rawApiUrl.endsWith('/') ? rawApiUrl.slice(0, -1) : rawApiUrl;

        const isVerified = sessionStorage.getItem("chrome_verified") === "true";

        try {
          const res = await axios.post(`${apiUrl}/api/user/sync`, {
            uid: authuser.uid,
            name: authuser.displayName || "User",
            email: authuser.email,
            photo: authuser.photoURL,
            sessionVerified: isVerified
          });

          // Check for Chrome OTP requirement
          if (res.status === 206 && res.data.requireOtp) {
            setPendingUser(authuser);
            setShowOtpModal(true);
            toast.info(res.data.message);
          } else if (res.status === 200) {
            dispatch(login({
              uid: authuser.uid,
              name: authuser.displayName,
              email: authuser.email,
              photo: authuser.photoURL,
            }));
          }
        } catch (error: any) {
          if (error.response?.status === 403) {
            // Mobile time restriction
            toast.error(error.response.data.error, { autoClose: 6000 });
            auth.signOut();
            dispatch(logout());
          } else {
            // NETWORK ERROR (Agar server band hai tab bhi app crash na ho)
            console.error("Failed to sync user to backend:", error.message);
            // Fallback: Redux me user daal do taaki UI par logout na ho
            dispatch(login({
              uid: authuser.uid,
              name: authuser.displayName,
              email: authuser.email,
              photo: authuser.photoURL,
            }));
          }
        }
      } else {
        dispatch(logout());
        sessionStorage.removeItem("chrome_verified");
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  const handleVerifyLoginOtp = async () => {
    if (!loginOtp) return toast.error("Enter OTP");
    setLoading(true);
    try {
      const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const apiUrl = rawApiUrl.endsWith('/') ? rawApiUrl.slice(0, -1) : rawApiUrl;

      const res = await axios.post(`${apiUrl}/api/user/sync`, {
        uid: pendingUser.uid,
        name: pendingUser.displayName || "User",
        email: pendingUser.email,
        photo: pendingUser.photoURL,
        action: "verify_login_otp",
        otp: loginOtp
      });

      if (res.data.success) {
        sessionStorage.setItem("chrome_verified", "true");
        dispatch(login({
          uid: pendingUser.uid,
          name: pendingUser.displayName,
          email: pendingUser.email,
          photo: pendingUser.photoURL
        }));
        setShowOtpModal(false);
        setPendingUser(null);
        toast.success("Login Verified Successfully!");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelLogin = () => {
    auth.signOut();
    setShowOtpModal(false);
    setPendingUser(null);
  };

  return (
    <>
      {/* Chrome OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100]">
          <div className="bg-white p-8 rounded-lg shadow-xl w-96 text-center">
            <h2 className="text-2xl font-bold mb-2 text-gray-900">Chrome Security Check</h2>
            <p className="text-gray-600 mb-6 text-sm">Please enter the OTP sent to your email to authorize login from Google Chrome.</p>
            
            <input 
              type="text" 
              placeholder="Enter OTP" 
              className="border border-gray-400 p-3 w-full rounded mb-6 text-center tracking-widest text-xl font-bold text-black focus:outline-none focus:border-blue-500"
              value={loginOtp}
              onChange={(e) => setLoginOtp(e.target.value)}
            />
            
            <button 
              onClick={handleVerifyLoginOtp}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded font-medium hover:bg-blue-700 mb-3 transition"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            <button 
              onClick={handleCancelLogin}
              className="w-full text-red-600 font-medium hover:underline text-sm"
            >
              Cancel Login
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Provider store={store}>
      <LanguageProvider>
        <div className="bg-white">
          <AuthListener />
          <ToastContainer />
          <Navbar />
          <Component {...pageProps} />
          <Footer />
        </div>
      </LanguageProvider>
    </Provider>
  );
}