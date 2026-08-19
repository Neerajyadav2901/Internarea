// FILE: src/context/LanguageContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { translations } from "../utils/translations";

interface LanguageContextType {
  currentLang: string;
  t: Record<string, string>;
  changeLanguage: (lang: string, userUid: string) => void;
  showFrenchModal: boolean;
  setShowFrenchModal: (show: boolean) => void;
  verifyFrenchOtp: (otp: string, userUid: string) => Promise<boolean>;
  sendFrenchOtp: (userUid: string) => Promise<void>;
  loading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [currentLang, setCurrentLang] = useState("en");
  const [showFrenchModal, setShowFrenchModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const t = translations[currentLang] || translations.en;

  const changeLanguage = async (lang: string, userUid: string) => {
    if (lang === "fr") {
      if (!userUid) {
        toast.error("Please log in to switch to French securely.");
        return;
      }
      setShowFrenchModal(true);
      return;
    }
    setCurrentLang(lang);
    toast.success("Language changed successfully");
  };

  const sendFrenchOtp = async (userUid: string) => {
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/send-language-otp`, { uid: userUid });
      toast.success("OTP sent to your email for French verification.");
    } catch (error) {
      toast.error("Failed to send verification OTP.");
    } finally {
      setLoading(false);
    }
  };

  const verifyFrenchOtp = async (otp: string, userUid: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/verify-language-otp`, {
        uid: userUid,
        otp,
      });
      if (res.data.success) {
        setCurrentLang("fr");
        setShowFrenchModal(false);
        toast.success("Language successfully changed to French!");
        return true;
      }
      return false;
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Invalid OTP");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <LanguageContext.Provider value={{ currentLang, t, changeLanguage, showFrenchModal, setShowFrenchModal, verifyFrenchOtp, sendFrenchOtp, loading }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
};