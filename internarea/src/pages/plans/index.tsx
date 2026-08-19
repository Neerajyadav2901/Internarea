import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
// Assume you get the current user's UID and email from Redux or Firebase
// import { useSelector } from "react-redux"; 

const plans = [
  { name: "Bronze", price: 100, features: ["3 Internship Applications/month", "Standard Support"] },
  { name: "Silver", price: 300, features: ["5 Internship Applications/month", "Priority Support"] },
  { name: "Gold", price: 1000, features: ["Unlimited Applications", "24/7 Premium Support"] },
];

export default function PlansPage() {
  const [loading, setLoading] = useState(false);
  // Dummy user context. Replace with actual Redux/Firebase user state
  const userId = "YOUR_FIREBASE_UID"; 
  const userEmail = "user@example.com"; 
  const userName = "Neeraj Yadav";

  const handlePayment = async (planName: string, planPrice: number) => {
    setLoading(true);
    try {
      // 1. Request Order ID from backend
      const orderResponse = await axios.post("http://localhost:5000/api/payment/create-order", {
        plan: planName,
      });

      if (orderResponse.data.success) {
        const { id: order_id, amount, currency } = orderResponse.data.order;

        // 2. Open Razorpay Checkout
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "your_razorpay_key_id",
          amount: amount,
          currency: currency,
          name: "InternArea",
          description: `${planName} Subscription`,
          order_id: order_id,
          handler: async function (response: any) {
            // 3. Verify Payment on Backend
            try {
              const verifyRes = await axios.post("http://localhost:5000/api/payment/verify-payment", {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                userId: userId,
                plan: planName,
              });

              if (verifyRes.data.success) {
                toast.success(`Successfully subscribed to ${planName} plan! Invoice sent to email.`);
              }
            } catch (err) {
              toast.error("Payment verification failed.");
            }
          },
          prefill: {
            name: userName,
            email: userEmail,
          },
          theme: {
            color: "#3399cc",
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    } catch (error: any) {
      if (error.response && error.response.status === 403) {
        toast.error("Payments are only allowed between 10:00 AM and 11:00 AM IST.");
      } else {
        toast.error("Failed to initiate payment. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Upgrade Your Plan</h2>
          <p className="mt-4 text-xl text-gray-500">
            Apply to more internships and boost your career. Payments open daily from 10:00 AM to 11:00 AM IST.
          </p>
        </div>

        <div className="mt-12 space-y-4 sm:mt-16 sm:space-y-0 sm:grid sm:grid-cols-3 sm:gap-6 lg:max-w-4xl lg:mx-auto xl:max-w-none xl:mx-0 xl:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.name} className="border border-gray-200 rounded-lg shadow-sm divide-y divide-gray-200 bg-white">
              <div className="p-6">
                <h2 className="text-2xl font-semibold text-gray-900">{plan.name}</h2>
                <p className="mt-4 text-gray-500">₹{plan.price} / month</p>
                <button
                  disabled={loading}
                  onClick={() => handlePayment(plan.name, plan.price)}
                  className="mt-8 block w-full bg-blue-600 text-white rounded-md py-2 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Processing..." : `Subscribe to ${plan.name}`}
                </button>
              </div>
              <div className="pt-6 pb-8 px-6">
                <ul className="space-y-4">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex space-x-3 text-sm text-gray-500">
                      <span>✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}