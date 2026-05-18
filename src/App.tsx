import { useState, useMemo, useEffect } from "react";
import { 
  Heart, 
  ChevronRight, 
  ChevronLeft, 
  ClipboardCheck, 
  MapPin, 
  Phone, 
  Search, 
  Info,
  CheckCircle2,
  FileText,
  User,
  ExternalLink,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SCHEMES, Scheme } from "./data/schemes";
import { HOSPITALS, Hospital } from "./data/hospitals";
import { cn } from "./lib/utils";

// --- Types ---
interface UserDetails {
  income: string;
  occupation: string;
  isBPL: boolean;
  residentType: string;
  age: string;
}

type Page = "home" | "quiz" | "results" | "hospitals";

// --- Components ---

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [quizStep, setQuizStep] = useState(0);
  const [userDetails, setUserDetails] = useState<UserDetails>({
    income: "",
    occupation: "Others",
    isBPL: false,
    residentType: "Rural",
    age: "0-18",
  });
  const [eligibleSchemes, setEligibleSchemes] = useState<Scheme[]>([]);
  const [counselorMessage, setCounselorMessage] = useState("");
  const [loadingCounsel, setLoadingCounsel] = useState(false);

  // --- Logic ---
  const handleStartQuiz = () => {
    setQuizStep(0);
    setCurrentPage("quiz");
  };

  const calculateEligibility = () => {
    const incomeValue = parseInt(userDetails.income) || 0;
    const eligible = SCHEMES.filter(scheme => {
      let isEligible = true;
      if (scheme.eligibility.maxIncome && incomeValue > scheme.eligibility.maxIncome) isEligible = false;
      if (scheme.eligibility.bplRequired && !userDetails.isBPL) isEligible = false;
      // Add more logic as needed
      return isEligible;
    });
    setEligibleSchemes(eligible);
    fetchCounselorAdvice(eligible);
    setCurrentPage("results");
  };

  const fetchCounselorAdvice = async (schemes: Scheme[]) => {
    setLoadingCounsel(true);
    try {
      const response = await fetch("/api/gemini/counsel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userDetails, eligibleSchemes: schemes }),
      });
      const data = await response.json();
      setCounselorMessage(data.message);
    } catch (error) {
      setCounselorMessage("I am here to help you. Based on your details, you have some great options for healthcare support.");
    } finally {
      setLoadingCounsel(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-warm-bg/80 backdrop-blur-md border-b border-olive/10 px-6 py-4 flex justify-between items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setCurrentPage("home")}
          id="nav-logo"
        >
          <div className="w-10 h-10 bg-olive rounded-full flex items-center justify-center text-warm-bg">
            <Heart size={20} fill="currentColor" />
          </div>
          <h1 className="text-2xl tracking-tight text-olive font-serif font-bold">Arogya-Nidhi</h1>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium uppercase tracking-widest text-olive/60">
          <button 
            onClick={() => setCurrentPage("home")}
            className={cn("hover:text-olive transition-colors", currentPage === "home" && "text-olive underline underline-offset-8")}
          >
            Home
          </button>
          <button 
            onClick={() => setCurrentPage("hospitals")}
            className={cn("hover:text-olive transition-colors", currentPage === "hospitals" && "text-olive underline underline-offset-8")}
          >
            Hospitals
          </button>
        </nav>
      </header>

      <main className="flex-1 mt-20">
        <AnimatePresence mode="wait">
          {currentPage === "home" && (
            <LandingPage key="home" onStart={handleStartQuiz} />
          )}
          {currentPage === "quiz" && (
            <QuizPage 
              key="quiz"
              step={quizStep} 
              setStep={setQuizStep} 
              details={userDetails} 
              setDetails={setUserDetails}
              onComplete={calculateEligibility}
            />
          )}
          {currentPage === "results" && (
            <ResultsPage 
              key="results"
              schemes={eligibleSchemes} 
              counselorMessage={counselorMessage}
              loadingCounsel={loadingCounsel}
              onBack={() => setCurrentPage("home")}
              onHospitals={() => setCurrentPage("hospitals")}
            />
          )}
          {currentPage === "hospitals" && (
            <HospitalPage key="hospitals" />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-ink text-warm-bg py-12 px-6 mt-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-xl font-serif mb-4 italic text-earth">Arogya-Nidhi</h3>
            <p className="text-sm opacity-60 leading-relaxed">
              Supporting rural families in discovering and accessing government health benefits with dignity and clarity.
            </p>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest opacity-40 mb-4">Contact</h4>
            <div className="flex items-center gap-2 text-sm">
              <Phone size={14} className="text-earth" />
              <span>Helpline: 1800-111-444</span>
            </div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest opacity-40 mb-4">Links</h4>
            <div className="flex flex-col gap-2 text-sm opacity-60">
              <a href="#" className="hover:text-earth">National Health Mission</a>
              <a href="#" className="hover:text-earth">PM-JAY Portal</a>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-white/10 text-center text-[10px] uppercase tracking-widest opacity-30">
          © 2026 Arogya-Nidhi. For informational purposes only.
        </div>
      </footer>
    </div>
  );
}

// --- Sub-Pages ---

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-6xl mx-auto px-6 py-12 md:py-24 grid md:grid-cols-2 gap-16 items-center"
    >
      <div className="space-y-8">
        <div className="space-y-4">
          <span className="text-earth uppercase tracking-[0.3em] font-medium text-xs">A Digital Counselor</span>
          <h2 className="text-5xl md:text-7xl font-serif leading-[0.9] text-olive italic">
            Healthcare is Your <br /> 
            <span className="not-italic text-ink">Family's Right.</span>
          </h2>
          <p className="text-lg text-olive/70 leading-relaxed max-w-md">
            Many government schemes are available for you. We help you find the ones you are eligible for and guide you to the nearest hospital.
          </p>
        </div>
        
        <button 
          onClick={onStart}
          id="btn-start-check"
          className="bg-olive text-warm-bg px-10 py-5 rounded-full flex items-center gap-3 text-lg font-medium hover:bg-ink transition-all group active:scale-95 shadow-xl shadow-olive/20"
        >
          Start Eligibility Check
          <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="flex gap-12 pt-4">
          <div className="space-y-1">
            <p className="text-2xl font-serif text-olive">500+</p>
            <p className="text-[10px] uppercase tracking-widest opacity-50">Empaneled Hospitals</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-serif text-olive">10+</p>
            <p className="text-[10px] uppercase tracking-widest opacity-50">Active Schemes</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="aspect-[4/5] rounded-[40px] overflow-hidden shadow-2xl relative z-10 group">
          <img 
            src="https://picsum.photos/seed/health-rural/800/1000" 
            alt="Rural Health" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-olive/40 to-transparent" />
        </div>
        <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-earth/20 rounded-full blur-2xl" />
        <div className="absolute -top-6 -left-6 w-48 h-48 bg-olive/10 rounded-full blur-3xl" />
      </div>
    </motion.div>
  );
}

function QuizPage({ 
  step, 
  setStep, 
  details, 
  setDetails,
  onComplete
}: { 
  step: number; 
  setStep: (s: number) => void; 
  details: UserDetails; 
  setDetails: (d: UserDetails) => void;
  onComplete: () => void;
}) {
  const steps = [
    { title: "Monthly Income", q: "What is your total family income per month?" },
    { title: "Occupation", q: "What is your primary source of work?" },
    { title: "BPL Category", q: "Does your family have a BPL (Below Poverty Line) card?" },
    { title: "Age Group", q: "Which age group best describes you or the patient?" },
    { title: "Resident", q: "Where do you live?" },
  ];

  const handleNext = () => {
    if (step < steps.length - 1) setStep(step + 1);
    else onComplete();
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="mb-12 flex justify-between items-end">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold mb-2 block">Eligibility Quiz</span>
          <h2 className="text-3xl font-serif italic text-olive">{steps[step].title}</h2>
        </div>
        <div className="text-xs font-mono opacity-40">
          STEP {step + 1} OF {steps.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-olive/10 rounded-full mb-12 overflow-hidden">
        <motion.div 
          className="h-full bg-olive"
          initial={{ width: 0 }}
          animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white p-8 md:p-12 rounded-[32px] shadow-sm border border-olive/5 mb-12"
        >
          <p className="text-xl mb-8 font-serif leading-relaxed text-ink/80">{steps[step].q}</p>
          
          <div className="space-y-4">
            {step === 0 && (
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-olive font-serif">₹</span>
                <input 
                  type="number" 
                  autoFocus
                  placeholder="Enter amount"
                  className="w-full pl-10 pr-4 py-4 rounded-xl border border-olive/20 focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive"
                  value={details.income}
                  onChange={(e) => setDetails({ ...details, income: e.target.value })}
                />
              </div>
            )}

            {step === 1 && (
              <div className="grid md:grid-cols-2 gap-3">
                {["Farmer", "Daily Wage", "Self-Employed", "Service", "Unemployed", "Others"].map(occ => (
                  <button
                    key={occ}
                    onClick={() => setDetails({ ...details, occupation: occ })}
                    className={cn(
                      "text-left p-4 rounded-xl border transition-all duration-300",
                      details.occupation === occ 
                        ? "bg-olive text-warm-bg border-olive shadow-lg shadow-olive/10 scale-[1.02]" 
                        : "bg-warm-bg/50 border-olive/10 hover:border-olive/30"
                    )}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="flex gap-4">
                {[true, false].map(val => (
                  <button
                    key={val ? "yes" : "no"}
                    onClick={() => setDetails({ ...details, isBPL: val })}
                    className={cn(
                      "flex-1 p-6 rounded-xl border transition-all text-center text-lg font-serif",
                      details.isBPL === val 
                        ? "bg-olive text-warm-bg border-olive shadow-lg shadow-olive/10" 
                        : "bg-warm-bg/50 border-olive/10 hover:border-olive/30"
                    )}
                  >
                    {val ? "Yes, I have a card" : "No, I don't have one"}
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-3">
                {["0-18", "19-35", "36-59", "60+"].map(age => (
                  <button
                    key={age}
                    onClick={() => setDetails({ ...details, age })}
                    className={cn(
                      "text-left p-4 rounded-xl border transition-all flex justify-between items-center",
                      details.age === age 
                        ? "bg-olive text-warm-bg border-olive shadow-lg shadow-olive/10" 
                        : "bg-warm-bg/50 border-olive/10 hover:border-olive/30"
                    )}
                  >
                    <span>{age} Years</span>
                    {details.age === age && <CheckCircle2 size={18} />}
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="grid gap-3">
                {["Rural", "Urban", "Slum Area"].map(res => (
                  <button
                    key={res}
                    onClick={() => setDetails({ ...details, residentType: res })}
                    className={cn(
                      "text-left p-4 rounded-xl border transition-all flex justify-between items-center",
                      details.residentType === res 
                        ? "bg-olive text-warm-bg border-olive shadow-lg shadow-olive/10" 
                        : "bg-warm-bg/50 border-olive/10 hover:border-olive/30"
                    )}
                  >
                    <span>{res} Area</span>
                    {details.residentType === res && <CheckCircle2 size={18} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between items-center">
        <button 
          onClick={handleBack}
          disabled={step === 0}
          className="flex items-center gap-2 text-sm opacity-50 hover:opacity-100 disabled:opacity-20 transition-opacity"
        >
          <ChevronLeft size={16} /> Backward
        </button>
        <button 
          onClick={handleNext}
          className="bg-ink text-warm-bg px-8 py-3 rounded-full flex items-center gap-2 hover:bg-olive transition-colors font-medium"
        >
          {step === steps.length - 1 ? "Check Results" : "Next Step"}
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function ResultsPage({ 
  schemes, 
  counselorMessage, 
  loadingCounsel,
  onBack,
  onHospitals
}: { 
  schemes: Scheme[]; 
  counselorMessage: string;
  loadingCounsel: boolean;
  onBack: () => void;
  onHospitals: () => void;
}) {
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(schemes[0] || null);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-12 flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-serif text-olive italic">Results for Your Family</h2>
          <p className="text-ink/60">We found {schemes.length} schemes you can apply for.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Counselor Note */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-earth/10 p-8 rounded-[32px] border border-earth/20 relative overflow-hidden group">
            <div className="w-12 h-12 bg-earth rounded-full flex items-center justify-center text-warm-bg mb-6">
              <User size={24} />
            </div>
            <h3 className="text-xl font-serif italic text-olive mb-4">Counselor's Advice</h3>
            {loadingCounsel ? (
              <div className="flex items-center gap-3 text-sm text-olive/60 font-medium animate-pulse">
                <Loader2 size={16} className="animate-spin" />
                Listening to your details...
              </div>
            ) : (
              <p className="text-olive/80 leading-relaxed font-serif italic italic text-lg">
                "{counselorMessage}"
              </p>
            )}
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 mask-image-diagonal opacity-20 pointer-events-none" />
          </div>

          <div className="bg-ink text-warm-bg p-8 rounded-[32px] space-y-6">
            <h3 className="text-xl font-serif italic text-earth">Need Help?</h3>
            <p className="text-sm opacity-60">You can visit any Govt. Community Center for free assistance in applying.</p>
            <button 
              onClick={onHospitals}
              className="w-full bg-earth/20 hover:bg-earth/40 text-earth border border-earth/30 py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              <MapPin size={16} /> Find Nearby Hospital
            </button>
          </div>
        </div>

        {/* Schemes and Details */}
        <div className="lg:col-span-2 space-y-12">
          {schemes.length === 0 ? (
            <div className="text-center py-20 bg-white/50 rounded-[40px] border border-dashed border-olive/20">
              <Info className="mx-auto mb-4 text-olive/40" size={48} />
              <p className="text-xl font-serif text-olive/60 italic">We couldn't find an exact match right now.</p>
              <p className="text-sm opacity-40 mt-2">Try updating your details or visit a government office.</p>
              <button 
                onClick={onBack}
                className="mt-6 text-earth underline underline-offset-4"
              >
                Go back and edit details
              </button>
            </div>
          ) : (
            <>
              {/* Scheme Selector */}
              <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {schemes.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedScheme(s)}
                    className={cn(
                      "px-6 py-3 rounded-full border text-sm font-medium whitespace-nowrap transition-all",
                      selectedScheme?.id === s.id 
                        ? "bg-olive text-warm-bg border-olive" 
                        : "bg-white border-olive/10 hover:border-olive/30"
                    )}
                  >
                    {s.name}
                  </button>
                ))}
              </div>

              {selectedScheme && (
                <motion.div 
                  key={selectedScheme.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 md:p-12 rounded-[40px] shadow-sm border border-olive/5 space-y-12"
                >
                  <div className="space-y-4">
                    <h3 className="text-3xl md:text-5xl font-serif text-ink italic leading-tight">{selectedScheme.name}</h3>
                    <p className="text-ink/60 text-lg leading-relaxed">{selectedScheme.description}</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-12">
                    {/* Benefits */}
                    <div className="space-y-6">
                      <h4 className="flex items-center gap-2 text-xs uppercase tracking-widest text-earth font-bold">
                        <CheckCircle2 size={16} /> Key Benefits
                      </h4>
                      <ul className="space-y-3">
                        {selectedScheme.benefits.map((benefit, i) => (
                          <li key={i} className="flex gap-3 text-sm leading-relaxed">
                            <span className="w-1.5 h-1.5 bg-olive rounded-full mt-2 flex-shrink-0" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Documents */}
                    <div className="bg-warm-bg/50 p-8 rounded-[32px] border border-olive/10 space-y-6">
                      <h4 className="flex items-center gap-2 text-xs uppercase tracking-widest text-olive font-bold">
                        <ClipboardCheck size={16} /> Document Checklist
                      </h4>
                      <p className="text-xs opacity-50 italic">Please keep these ready before applying:</p>
                      <div className="space-y-3">
                        {selectedScheme.documents.map((doc, i) => (
                          <div key={i} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-olive/5 text-sm shadow-sm group hover:border-olive/20 transition-all">
                            <div className="w-2 h-2 rounded-full border border-olive group-hover:bg-olive transition-all" />
                            {doc}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-olive/10 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex items-center gap-4 text-[10px] uppercase tracking-widest opacity-40 font-bold">
                      <span className="flex items-center gap-1"><FileText size={12} /> Offline Mode Available</span>
                      <span className="flex items-center gap-1"><ExternalLink size={12} /> Portal Ready</span>
                    </div>
                    <button className="text-olive hover:text-earth transition-colors text-sm font-bold border-b border-olive/20 hover:border-earth/40 pb-1 flex items-center gap-2">
                       Detailed Guidelines (PDF) <FileText size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function HospitalPage() {
  const [search, setSearch] = useState("");
  const districts = useMemo(() => Array.from(new Set(HOSPITALS.map(h => h.district))), []);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All Districts");

  const filteredHospitals = HOSPITALS.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) || h.address.toLowerCase().includes(search.toLowerCase());
    const matchesDistrict = selectedDistrict === "All Districts" || h.district === selectedDistrict;
    return matchesSearch && matchesDistrict;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-16 text-center max-w-2xl mx-auto space-y-6">
        <h2 className="text-5xl font-serif text-olive italic leading-tight">Find an Empaneled Hospital Near You</h2>
        <p className="text-ink/60">Enter your district or locality to find hospitals that accept government health schemes.</p>
        
        <div className="relative group max-w-lg mx-auto">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-olive/40 transition-colors group-focus-within:text-olive" size={24} />
          <input 
            type="text" 
            placeholder="Search by name or street..."
            className="w-full bg-white pl-16 pr-6 py-6 rounded-full border-2 border-olive/5 focus:outline-none focus:border-earth/30 focus:bg-white shadow-xl shadow-olive/5 transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-8 mb-12 no-scrollbar justify-center">
        <button
          onClick={() => setSelectedDistrict("All Districts")}
          className={cn(
            "px-6 py-2 rounded-full border text-xs font-bold uppercase tracking-widest transition-all",
            selectedDistrict === "All Districts" 
              ? "bg-earth text-warm-bg border-earth" 
              : "bg-white/50 border-olive/10 hover:border-olive/30"
          )}
        >
          All Districts
        </button>
        {districts.map(d => (
          <button
            key={d}
            onClick={() => setSelectedDistrict(d)}
            className={cn(
              "px-6 py-2 rounded-full border text-xs font-bold uppercase tracking-widest transition-all",
              selectedDistrict === d 
                ? "bg-earth text-warm-bg border-earth" 
                : "bg-white/50 border-olive/10 hover:border-olive/30"
            )}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredHospitals.map(h => (
          <motion.div 
            layout
            key={h.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-8 rounded-[32px] border border-olive/5 shadow-sm space-y-6 group hover:shadow-xl hover:shadow-olive/5 transition-all"
          >
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 bg-warm-bg rounded-xl flex items-center justify-center text-earth group-hover:bg-earth group-hover:text-warm-bg transition-colors">
                <MapPin size={24} />
              </div>
              <span className="bg-olive/10 text-olive px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                {h.district}
              </span>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-serif italic text-ink">{h.name}</h3>
              <p className="text-sm opacity-50 leading-relaxed">{h.address}</p>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-olive/5">
              <div className="flex -space-x-2">
                {[1,2,3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-olive flex items-center justify-center text-[10px] font-bold text-warm-bg">
                    {i === 1 ? <CheckCircle2 size={12} /> : null}
                  </div>
                ))}
              </div>
              <p className="text-[10px] uppercase font-bold tracking-widest opacity-40">Verified Facility</p>
            </div>

            <button className="w-full bg-warm-bg py-4 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-olive hover:bg-olive hover:text-warm-bg transition-all">
              <Phone size={16} /> Contact: {h.contact}
            </button>
          </motion.div>
        ))}
      </div>
      
      {filteredHospitals.length === 0 && (
         <div className="text-center py-24 space-y-4 opacity-30">
            <Search size={48} className="mx-auto" />
            <p className="font-serif italic text-2xl">No hospitals matched your search in this district.</p>
         </div>
      )}
    </div>
  );
}
