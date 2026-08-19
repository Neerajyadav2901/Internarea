import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { ArrowUpRight, Banknote, Calendar, ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { useLanguage } from "@/context/LanguageContext"; 

export default function Home() {
  const { t } = useLanguage(); 

  const categories = [
    "Big Brands", "Work From Home", "Part-time", "MBA", 
    "Engineering", "Media", "Design", "Data Science",
  ];

  const slides = [
    { pattern: "pattern-1", title: t.slide1 || "Start Your Career Journey", bgColor: "bg-indigo-600" },
    { pattern: "pattern-2", title: t.slide2 || "Learn From The Best", bgColor: "bg-blue-600" },
    { pattern: "pattern-3", title: t.slide3 || "Grow Your Skills", bgColor: "bg-purple-600" },
    { pattern: "pattern-4", title: t.slide4 || "Connect With Top Companies", bgColor: "bg-teal-600" },
  ];

  const stats = [
    { number: "300K+", label: t.stat1 || "companies hiring" },
    { number: "10K+", label: t.stat2 || "new openings everyday" },
    { number: "21Mn+", label: t.stat3 || "active students" },
    { number: "600K+", label: t.stat4 || "learners" },
  ];
  
  const [internships, setinternship] = useState<any[]>([]);
  const [jobs, setjob] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  // ====== STEP 2 FIX APPLIED HERE ======
  useEffect(() => {
    const fetchdata = async () => {
      try {
        let apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        
        // Remove trailing slash if it exists to prevent double slashes (//) in URL
        if (apiUrl.endsWith('/')) {
          apiUrl = apiUrl.slice(0, -1);
        }

        const [internshipres, jobres] = await Promise.all([
          axios.get(`${apiUrl}/api/internship`),
          axios.get(`${apiUrl}/api/job`),
        ]);
        
        // Safely set data only if it exists
        if (internshipres?.data) {
          setinternship(internshipres.data);
        }
        if (jobres?.data) {
          setjob(jobres.data);
        }
      } catch (error: any) {
        console.error("Data fetch error details:", error.message || error);
      }
    };
    
    fetchdata();
  }, []);
  // =====================================
  
  const filteredInternships = internships.filter((item: any) => !selectedCategory || item.category === selectedCategory);
  const filteredJobs = jobs.filter((item: any) => !selectedCategory || item.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* HERO SECTION */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{t.heroTitle || "Make your dream career a reality"}</h1>
        <p className="text-xl text-gray-600">{t.heroSubtitle || "Trending on InternArea 🔥"}</p>
      </div>

      {/* SWIPER SECTION */}
      <div className="mb-16">
        <Swiper modules={[Navigation, Pagination, Autoplay]} spaceBetween={30} slidesPerView={1} navigation pagination={{ clickable: true }} autoplay={{ delay: 5000 }} className="rounded-xl overflow-hidden shadow-lg">
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className={`relative h-[400px] flex items-center justify-center ${slide.bgColor}`}>
                <h2 className="text-4xl font-bold text-white text-center px-4 relative z-10">{slide.title}</h2>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* CATEGORY SECTION */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.latestInternships || "Latest internships"}</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <span className="text-gray-700 font-medium">{t.popularCategories || "POPULAR CATEGORIES:"}</span>
          {categories.map((category) => (
            <button key={category} onClick={() => setSelectedCategory(category)} className={`px-4 py-2 rounded-full transition-colors ${selectedCategory === category ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* INTERNSHIP GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {filteredInternships.map((internship: any, index: any) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6 transition-transform hover:-translate-y-1">
            <div className="flex items-center gap-2 text-blue-600 mb-4">
              <ArrowUpRight size={20} />
              <span className="font-medium">{t.activelyHiring || "Actively Hiring"}</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800">{internship.title}</h3>
            <p className="text-gray-500 mb-4">{internship.company}</p>
            <div className="space-y-3 text-gray-600">
              <div className="flex items-center gap-2"><MapPin size={18} /><span>{internship.location}</span></div>
              <div className="flex items-center gap-2"><Banknote size={18} /><span>{internship.stipend}</span></div>
              <div className="flex items-center gap-2"><Calendar size={18} /><span>{internship.duration}</span></div>
            </div>
            <div className="flex items-center justify-between mt-6">
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">{t.internshipsLabel || "Internship"}</span>
              <Link href={`/detailiternship/${internship._id}`} className="text-blue-600 flex items-center gap-1 hover:underline">
                {t.viewDetails || "View details"} <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* JOBS GRID */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.latestJobsTitle || "Latest Jobs"}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredJobs.map((job: any, index: any) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6 transition-transform hover:-translate-y-1">
              <div className="flex items-center gap-2 text-blue-600 mb-4">
                <ArrowUpRight size={20} />
                <span className="font-medium">{t.activelyHiring || "Actively Hiring"}</span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800">{job.title}</h3>
              <p className="text-gray-500 mb-4">{job.company}</p>
              <div className="space-y-3 text-gray-600">
                <div className="flex items-center gap-2"><MapPin size={18} /><span>{job.location}</span></div>
                <div className="flex items-center gap-2"><Banknote size={18} /><span>{job.CTC}</span></div>
                <div className="flex items-center gap-2"><Calendar size={18} /><span>{job.Experience}</span></div>
              </div>
              <div className="flex items-center justify-between mt-6">
                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">{t.jobsLabel || "Jobs"}</span>
                <Link href={`/detailjob/${job._id}`} className="text-blue-600 flex items-center gap-1 hover:underline">
                  {t.viewDetails || "View details"} <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* STAT SECTION */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}