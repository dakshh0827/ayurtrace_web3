import React, { useState } from "react";
import { Waves } from "lucide-react";
import { useAuthStore } from "../../stores/useAuthStore";
import toast, { Toaster } from "react-hot-toast";
import PersonalDetailsStep from "./PersonalDetailsStep";
import RoleSelectionStep from "./RoleSelectionStep";
import AdminDetailsStep from "./AdminDetailsStep";
import OrganizationDetailsStep from "./OrganizationDetailsStep";
import { useNavigate } from "react-router-dom";

const SignupForm = () => {
  const { login, setLoading } = useAuthStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    walletAddress: "", // Replaced email/password
    role: "",
    idProofImage: null,
    // Organization fields
    fpoName: "",
    regNumber: "",
    pan: "",
    gstin: "",
    registeredAddress: "",
    authorizedRepresentative: "",
    manufacturerName: "",
    ayushLicenseNumber: "",
    labName: "",
    nablAccreditationNumber: "",
    scopeOfNablAccreditation: "",
  });

  const handleNext = (newData) => {
    const updatedData = { ...formData, ...newData };
    setFormData(updatedData);

    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (updatedData.role === "admin" || updatedData.role === "user") {
        setStep(3);
      }
    } else if (step === 3) {
      handleSubmit(updatedData);
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async (finalData) => {
    const loadingToast = toast.loading("Creating your account...");
    setLoading(true);

    let body;
    const headers = {};

    if (finalData.idProofImage) {
      // Admin signup with file
      body = new FormData();
      body.append("fullName", finalData.name);
      body.append("walletAddress", finalData.walletAddress); // Send Wallet
      body.append("role", "admin");
      body.append("file", finalData.idProofImage);
    } else {
      // Organization signup
      body = JSON.stringify({
        fullName: finalData.name,
        walletAddress: finalData.walletAddress, // Send Wallet
        role: finalData.role,
        ...finalData,
      });
      headers["Content-Type"] = "application/json";
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers,
        body,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Registration failed");
      }

      const { token, user } = await res.json();
      toast.dismiss(loadingToast);
      toast.success("Account created! Redirecting...", { duration: 3000 });
      login(user, token);

      setTimeout(() => {
        switch (finalData.role) {
          case "admin": navigate("/admin-dashboard"); break;
          case "farmer": case "fpo": navigate("/farmer"); break;
          case "manufacturer": navigate("/manufacturer"); break;
          case "lab": case "laboratory": navigate("/labs"); break;
          default: navigate("/");
        }
      }, 3000);
    } catch (error) {
      toast.dismiss(loadingToast);
      setLoading(false);
      toast.error(error.message || "Registration failed.");
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <PersonalDetailsStep onNext={handleNext} />;
      case 2: return <RoleSelectionStep onSelectRole={(role) => handleNext({ role })} onBack={handleBack} />;
      case 3:
        if (formData.role === "admin") return <AdminDetailsStep onNext={handleNext} onBack={handleBack} />;
        // Assuming 'user' maps to organization details logic
        return <OrganizationDetailsStep formData={formData} onNext={handleNext} onBack={handleBack} />;
      default: return null;
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 1: return "Identity";
      case 2: return "Role Selection";
      case 3: return "Organization Details";
      default: return "Sign Up";
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Toaster position="top-right" toastOptions={{ style: { background: "#1e293b", color: "#f8fafc" } }} />
      <div className="max-w-xl w-full mx-4">
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-700/50 p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Create an Account</h2>
              <p className="text-sm text-slate-400 mt-1">{getStepTitle()} - Step {step} of 3</p>
            </div>
            <div className="p-2 bg-blue-500/20">
              <Waves className="h-6 w-6 text-[#34d399]" />
            </div>
          </div>
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="text-xs text-slate-400">Progress</span>
              <span className="text-xs text-slate-400">{Math.round((step / 3) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-700 h-2">
              <div className="bg-[#34d399] h-2 transition-all duration-300 ease-in-out" style={{ width: `${(step / 3) * 100}%` }} />
            </div>
          </div>
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default SignupForm;