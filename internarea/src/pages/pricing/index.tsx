import React, { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";
import { toast } from "react-toastify";
import { Check } from "lucide-react";
import Script from "next/script";
import { useLanguage } from "@/context/LanguageContext"; // <-- NAYA IMPORT

const Pricing = () => {
  const { t } = useLanguage(); // <-- NAYA: Context se 't' nikala
  const user = useSelector(selectuser);
  const [loading, setLoading] = useState(false);

  const plans = [
    { name: "Free", price: 0, internships: "1 Internship / month" },
    { name: "Bronze", price: 100, internships: "3 Internships / month" },
    { name: "Silver", price: 300, internships: "5 Internships / month" },
    { name: "Gold", price: 1000, internships: "Unlimited Internships" },
  ];

  const handlePayment = async (plan: string, price: number) => {
    if (!user) return toast.error("Please login to upgrade your plan.");
    if (price === 0) return toast.info("You are already on the Free plan.");

    try {
      setLoading(true);
      // 1. Create Order
      const orderRes = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/payment/create-order`,
        { plan }
      );

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Using ENV variable
        amount: orderRes.data.order.amount,
        currency: "INR",
        name: "InternArea",
        description: `${plan} Plan Upgrade`,
        order_id: orderRes.data.order.id,
        handler: async function (response: any) {
          try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/payment/verify-payment`, {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              userId: user.uid,
              plan: plan,
            });
            toast.success(`Upgraded to ${plan} Plan Successfully! Invoice sent to email.`);
          } catch (err) {
            toast.error("Payment verification failed.");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: "#2563eb" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || "Failed to initiate payment.";
      toast.error(errorMsg); // This will show the 10 AM time restriction error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="text-center mb-12">
        {/* Dynamic Title */}
        <h2 className="text-3xl font-extrabold text-gray-900">
          {t.upgradePlan || "Upgrade Your Plan"}
        </h2>
        {/* Dynamic Subtitle */}
        <p className="mt-4 text-lg text-gray-600">
          {t.upgradeSub || "Choose the perfect plan to accelerate your career. Payments open daily from 10:00 AM to 11:00 AM IST."}
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {plans.map((p) => (
          <div key={p.name} className="bg-white rounded-lg shadow-lg p-8 border border-gray-200 flex flex-col">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">{p.name}</h3>
            <p className="text-4xl font-extrabold text-blue-600 mb-6">
              ₹{p.price}<span className="text-base font-medium text-gray-500">/mo</span>
            </p>

            <ul className="space-y-4 flex-1 mb-8">
              <li className="flex items-center text-gray-600">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                {p.internships}
              </li>
              <li className="flex items-center text-gray-600">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                {t.premiumSupport || "Premium Support"} {/* Dynamic Text */}
              </li>
            </ul>

            <button
              onClick={() => handlePayment(p.name, p.price)}
              disabled={loading}
              className={`w-full py-3 px-4 rounded-md shadow text-white font-medium transition-colors ${
                p.price === 0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {/* Dynamic Button Text */}
              {p.price === 0 
                ? (t.currentPlan || "Current Plan") 
                : `${t.subscribeTo || "Subscribe to"} ${p.name}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Pricing;