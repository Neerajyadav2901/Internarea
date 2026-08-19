import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useLanguage } from "@/context/LanguageContext"; 
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";

export default function ResumeBuilder() {
  const { t } = useLanguage(); 
  const user = useSelector(selectuser);

  // Redux/Auth se current user ka data le rahe hain
  const userId = user?.uid || ""; 
  const userEmail = user?.email || ""; 

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', qualifications: '', experience: '', personalInfo: '', photo: ''
  });
  
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle Input Changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Convert Image to Base64
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, photo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  // Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.error("Please login to create a premium resume.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/resume/send-otp`, { 
        userId, 
        email: formData.email || userEmail 
      });
      setShowOtpModal(true);
      toast.success("OTP sent to your email!");
    } catch (error) {
      toast.error("Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2 & 3: Verify OTP & Open Razorpay
  const handleVerifyOtpAndPay = async () => {
    setLoading(true);
    try {
      const otpRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/resume/verify-otp-and-create-order`, { 
        userId, 
        otp 
      });
      
      if (otpRes.data.success) {
        setShowOtpModal(false);
        const { id: order_id, amount, currency } = otpRes.data.order;

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount,
          currency,
          name: "InternArea",
          description: "Premium Resume Generation",
          order_id,
          handler: async function (response: any) {
            // Step 4: Save Resume after Payment
            try {
              const saveRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/resume/save-resume`, {
                userId,
                resumeData: formData,
                razorpay_payment_id: response.razorpay_payment_id
              });
              if (saveRes.data.success) {
                toast.success("Resume attached to your profile successfully!");
                // Clear form
                setFormData({ name: '', email: '', phone: '', qualifications: '', experience: '', personalInfo: '', photo: '' });
                setOtp('');
              }
            } catch (err) {
              toast.error("Failed to save resume data.");
            }
          },
          prefill: { name: formData.name, email: formData.email },
          theme: { color: "#3399cc" },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">{t.createPremiumResume || "Create Premium Resume"}</h1>
      <p className="mb-8 text-gray-700">{t.resumeSub || "Create a professional resume and auto-attach it to your profile for just ₹50."}</p>
      
      <form onSubmit={handleSendOtp} className="space-y-6 bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input 
            type="text" 
            name="name" 
            placeholder={t.fullName || "Full Name"} 
            required 
            className="border border-gray-300 p-3 rounded bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            value={formData.name} 
            onChange={handleChange} 
          />
          <input 
            type="email" 
            name="email" 
            placeholder={t.emailAddress || "Email Address"} 
            required 
            className="border border-gray-300 p-3 rounded bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            value={formData.email} 
            onChange={handleChange} 
          />
          <input 
            type="text" 
            name="phone" 
            placeholder={t.phoneNumber || "Phone Number"} 
            required 
            className="border border-gray-300 p-3 rounded bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            value={formData.phone} 
            onChange={handleChange} 
          />
          <input 
            type="file" 
            accept="image/*" 
            onChange={handlePhotoUpload} 
            className="border border-gray-300 p-2 rounded bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          />
        </div>
        
        <textarea 
          name="qualifications" 
          placeholder={t.qualifications || "Educational Qualifications"} 
          required 
          className="border border-gray-300 p-3 rounded w-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          rows={3} 
          value={formData.qualifications} 
          onChange={handleChange}
        ></textarea>
        
        <textarea 
          name="experience" 
          placeholder={t.workExperience || "Work Experience / Projects"} 
          required 
          className="border border-gray-300 p-3 rounded w-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          rows={3} 
          value={formData.experience} 
          onChange={handleChange}
        ></textarea>
        
        <textarea 
          name="personalInfo" 
          placeholder={t.personalInfo || "Personal Info (Skills, Hobbies, etc.)"} 
          required 
          className="border border-gray-300 p-3 rounded w-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          rows={3} 
          value={formData.personalInfo} 
          onChange={handleChange}
        ></textarea>

        <button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-blue-600 text-white font-bold py-3 rounded hover:bg-blue-700 disabled:opacity-50 transition duration-200"
        >
          {loading ? "Processing..." : (t.payAndGenerate || "Pay ₹50 & Generate Resume")}
        </button>
      </form>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-2xl w-96 text-center">
            <h2 className="text-2xl font-bold mb-2 text-gray-900">Verify Your Email</h2>
            <p className="text-gray-600 mb-6 text-sm">Enter the OTP sent to <span className="font-semibold">{formData.email}</span></p>
            <input 
              type="text" 
              placeholder="Enter 6-digit OTP" 
              className="border border-gray-400 p-3 w-full rounded mb-6 text-center tracking-[0.5em] text-xl font-bold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500" 
              value={otp} 
              onChange={(e) => setOtp(e.target.value)} 
            />
            <button 
              onClick={handleVerifyOtpAndPay} 
              disabled={loading} 
              className="w-full bg-green-600 text-white font-semibold py-3 rounded hover:bg-green-700 mb-3 disabled:opacity-50 transition duration-200"
            >
              {loading ? "Verifying..." : "Verify & Proceed to Payment"}
            </button>
            <button 
              onClick={() => setShowOtpModal(false)} 
              className="w-full text-red-500 text-sm font-medium hover:text-red-700 transition duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}