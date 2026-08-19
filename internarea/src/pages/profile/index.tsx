import { selectuser } from "@/Feature/Userslice";
import { ExternalLink, Mail, User as UserIcon, Monitor, Smartphone, Globe } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const index = () => {
  const user = useSelector(selectuser);
  const [dbUser, setDbUser] = useState<any>(null);

  useEffect(() => {
    if (user?.uid) {
      axios.get(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/profile/${user.uid}`)
        .then((res) => setDbUser(res.data))
        .catch((err) => console.log(err));
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Profile Header */}
          <div className="relative h-32 bg-gradient-to-r from-blue-500 to-blue-600">
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
              {user?.photo ? (
                <img src={user.photo} alt={user.name} className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-gray-200 flex items-center justify-center">
                  <UserIcon className="h-12 w-12 text-gray-400" />
                </div>
              )}
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-16 pb-8 px-6">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
              <div className="mt-2 flex items-center justify-center text-gray-500">
                <Mail className="h-4 w-4 mr-2" />
                <span>{user?.email}</span>
              </div>
              <div className="mt-2 text-sm text-blue-600 font-semibold">
                Current Plan: {dbUser?.plan || "Free"}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 mb-8 max-w-2xl mx-auto">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <span className="text-blue-600 font-semibold text-2xl">0</span>
                <p className="text-blue-600 text-sm mt-1">Active Applications</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <span className="text-green-600 font-semibold text-2xl">0</span>
                <p className="text-green-600 text-sm mt-1">Accepted Applications</p>
              </div>
            </div>

            <div className="flex justify-center mb-10">
              <Link href="/userapplication" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                View Applications <ExternalLink className="ml-2 h-4 w-4" />
              </Link>
            </div>

            {/* LOGIN HISTORY TABLE */}
            <div className="border-t border-gray-200 pt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Monitor className="h-5 w-5 text-gray-600" /> Security & Login History
              </h2>
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-gray-600">Date & Time</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600">Device</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600">Browser & OS</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dbUser?.loginHistory && dbUser.loginHistory.length > 0 ? (
                      dbUser.loginHistory.map((log: any, i: number) => (
                        <tr key={i} className="hover:bg-gray-50 text-gray-800">
                          <td className="px-4 py-3 whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap flex items-center gap-2 capitalize">
                            {log.deviceType === "mobile" ? <Smartphone className="w-4 h-4 text-gray-500" /> : <Monitor className="w-4 h-4 text-gray-500" />}
                            {log.deviceType}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {log.browser} on {log.os}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap flex items-center gap-1">
                            <Globe className="w-4 h-4 text-gray-400" /> {log.ip}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-gray-500">No login history available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default index;