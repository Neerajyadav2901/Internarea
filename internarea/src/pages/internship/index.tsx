import axios from "axios";
import { ArrowUpRight, Calendar, Clock, DollarSign, Filter, Pin, PlayCircle, X } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

const InternshipPage = () => {
  const { t } = useLanguage();
  const [filteredInternships, setfilteredInternships] = useState<any>([]);
  const [isFiltervisible, setisFiltervisible] = useState(false);
  const [internshipData, setinternship] = useState<any>([]);
  const [filter, setfilters] = useState({ category: "", location: "", workFromHome: false, partTime: false, stipend: 50 });

  useEffect(() => {
    const fetchdata = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/internship/`);
        setinternship(res.data);
        setfilteredInternships(res.data);
      } catch (error) { console.log(error); }
    };
    fetchdata();
  }, []);

  useEffect(() => {
    const filtered = internshipData.filter((internship: any) => {
      const matchesCategory = internship.category.toLowerCase().includes(filter.category.toLowerCase());
      const matchesLocation = internship.location.toLowerCase().includes(filter.location.toLowerCase());
      return matchesCategory && matchesLocation;
    });
    setfilteredInternships(filtered);
  }, [filter, internshipData]);

  const handlefilterchange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setfilters((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const clearFilters = () => setfilters({ category: "", location: "", workFromHome: false, partTime: false, stipend: 50 });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <div className="hidden md:block w-64 bg-white rounded-lg shadow-sm p-6 h-fit">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-black">{t.filters || "Filters"}</span>
              </div>
              <button onClick={clearFilters} className="text-sm text-blue-600 hover:text-blue-700">{t.clearAll || "Clear all"}</button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.category || "Category"}</label>
                <input type="text" name="category" value={filter.category} onChange={handlefilterchange} className="w-full px-3 py-2 border rounded-lg text-black" placeholder="e.g. Marketing" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.location || "Location"}</label>
                <input type="text" name="location" value={filter.location} onChange={handlefilterchange} className="w-full px-3 py-2 border rounded-lg text-black" placeholder="e.g. Mumbai" />
              </div>
              <div className="space-y-3">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" name="workFromHome" checked={filter.workFromHome} onChange={handlefilterchange} className="h-4 w-4 text-blue-600 rounded" />
                  <span className="text-gray-700">{t.workFromHome || "Work from home"}</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" name="partTime" checked={filter.partTime} onChange={handlefilterchange} className="h-4 w-4 text-blue-600 rounded" />
                  <span className="text-gray-700">{t.partTime || "Part-time"}</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.stipend || "Monthly Stipend"}</label>
                <input type="range" name="stipend" min="0" max="100" value={filter.stipend} onChange={handlefilterchange} className="w-full" />
              </div>
            </div>
          </div>

          {/* List Area */}
          <div className="flex-1">
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4 text-center font-medium text-black">
              {filteredInternships.length} {t.internshipsFound || "Internships found"}
            </div>
            <div className="space-y-4">
              {filteredInternships.map((internship: any) => (
                <div key={internship._id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-2 text-blue-600 mb-4">
                    <ArrowUpRight className="h-5 w-5" />
                    <span className="font-medium">{t.activelyHiring || "Actively Hiring"}</span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">{internship.title}</h2>
                  <p className="text-gray-600 mb-4">{internship.company}</p>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Pin className="h-5 w-5" />
                      <div><p className="text-sm font-medium">{t.location || "Location"}</p><p className="text-sm">{internship.location}</p></div>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <DollarSign className="h-5 w-5" />
                      <div><p className="text-sm font-medium">{t.stipend || "Stipend"}</p><p className="text-sm">{internship.stipend}</p></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">{t.internshipsLabel || "Internship"}</span>
                      <div className="flex items-center space-x-1 text-green-600"><Clock className="h-4 w-4" /><span className="text-sm">{t.postedRecently || "Posted recently"}</span></div>
                    </div>
                    <Link href={`/detailiternship/${internship._id}`} className="text-blue-600 hover:underline font-medium">{t.viewDetails || "View Details"}</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipPage;