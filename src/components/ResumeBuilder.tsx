import { useState, useRef } from 'react';
import { ResumeData, Experience, Education } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { 
  ArrowLeft, Save, Download, Sparkles, Plus, Trash2, 
  User, Briefcase, GraduationCap, Code, Globe, AlignLeft,
  ChevronRight, ChevronDown, Check, Loader2, Wand2, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ResumePreview from './ResumePreview';
import { cn } from '../lib/utils';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface ResumeBuilderProps {
  resume: ResumeData;
  onClose: () => void;
  onUpdate: (userId: string) => void;
}

export default function ResumeBuilder({ resume, onClose, onUpdate }: ResumeBuilderProps) {
  const [data, setData] = useState<ResumeData>(resume);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('personal');
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<{field: string, index?: number, suggestions: string[]} | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const saveResume = async () => {
    if (!data.resumeId) return;
    setSaving(true);
    try {
      const docRef = doc(db, "resumes", data.resumeId);
      const updatedData = { ...data, updatedAt: new Date().toISOString() };
      await updateDoc(docRef, updatedData);
      onUpdate(data.userId);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `resumes/${data.resumeId}`);
    } finally {
      setSaving(false);
    }
  };

  const exportPDF = async () => {
    if (!previewRef.current) return;
    const element = previewRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${data.personalInfo.fullName || 'resume'}.pdf`);
  };

  const handleSuggest = async (section: string, field: string, value: string, index?: number) => {
    setAiLoading(`${section}-${index !== undefined ? index : field}`);
    try {
      const response = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section,
          context: data.title,
          currentText: value || "Generate something professional"
        })
      });
      const result = await response.json();
      
      if (result.suggestions?.length > 0) {
        setAiSuggestions({ field, index, suggestions: result.suggestions });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(null);
    }
  };

  const applySuggestion = (suggestion: string) => {
    if (!aiSuggestions) return;
    const { field, index } = aiSuggestions;
    
    if (field === 'summary') {
      setData(prev => ({ ...prev, summary: suggestion }));
    } else if (field === 'description' && index !== undefined) {
      // Find which experience the index belongs to
      // This part is tricky because index is for the bullet point across all experiences
      // or we should pass the exp index too. 
      // Let's refine the experience mapping.
    }
    setAiSuggestions(null);
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: crypto.randomUUID(),
      company: "",
      position: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      description: [""]
    };
    setData(prev => ({ ...prev, experience: [newExp, ...prev.experience] }));
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: crypto.randomUUID(),
      school: "",
      degree: "",
      field: "",
      location: "",
      startDate: "",
      endDate: ""
    };
    setData(prev => ({ ...prev, education: [newEdu, ...prev.education] }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] bg-white flex flex-col md:flex-row h-screen overflow-hidden"
    >
      {/* Sidebar Controls */}
      <div className="w-full md:w-[450px] border-r border-stone-200 bg-[#FDFCFB] flex flex-col h-full overflow-hidden">
        <header className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-white shrink-0">
          <button onClick={onClose} className="p-2 hover:bg-stone-50 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-stone-500" />
          </button>
          <div className="flex items-center gap-2">
            <button 
              onClick={saveResume}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-stone-200 rounded-lg hover:bg-stone-50 transition-all disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </button>
            <button 
              onClick={exportPDF}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-all"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="space-y-8">
            {/* Template & Title */}
            <section>
              <input 
                type="text" 
                value={data.title}
                onChange={e => setData({...data, title: e.target.value})}
                className="text-2xl font-serif italic bg-transparent border-none focus:ring-0 w-full p-0 mb-2"
                placeholder="Resume Title"
              />
              <div className="flex flex-wrap gap-2">
                {['modern', 'classic', 'minimal', 'executive'].map(t => (
                  <button 
                    key={t}
                    onClick={() => setData({...data, templateId: t})}
                    className={cn(
                      "px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg border transition-all",
                      data.templateId === t 
                        ? "bg-stone-900 text-white border-stone-900 shadow-lg shadow-stone-200 scale-105" 
                        : "bg-white text-stone-400 border-stone-200 hover:border-stone-400 hover:text-stone-600"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </section>

            {/* Form Sections */}
            <div className="space-y-4">
              {/* Personal Info */}
              <SectionWrapper 
                title="Personal Information" 
                icon={<User className="w-4 h-4" />}
                active={activeSection === 'personal'}
                onToggle={() => setActiveSection(activeSection === 'personal' ? '' : 'personal')}
              >
                <div className="grid grid-cols-1 gap-4 pt-2">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-stone-400">Full Name</label>
                    <input 
                      type="text" 
                      value={data.personalInfo.fullName}
                      onChange={e => setData({...data, personalInfo: {...data.personalInfo, fullName: e.target.value}})}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:ring-1 focus:ring-stone-900 transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-stone-400">Email</label>
                      <input 
                        type="email" 
                        value={data.personalInfo.email}
                        onChange={e => setData({...data, personalInfo: {...data.personalInfo, email: e.target.value}})}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-stone-400">Phone</label>
                      <input 
                        type="text" 
                        value={data.personalInfo.phone}
                        onChange={e => setData({...data, personalInfo: {...data.personalInfo, phone: e.target.value}})}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-stone-400">Location</label>
                    <input 
                      type="text" 
                      value={data.personalInfo.location}
                      onChange={e => setData({...data, personalInfo: {...data.personalInfo, location: e.target.value}})}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm"
                      placeholder="City, Country"
                    />
                  </div>
                </div>
              </SectionWrapper>

              {/* Summary */}
              <SectionWrapper 
                title="Professional Summary" 
                icon={<AlignLeft className="w-4 h-4" />}
                active={activeSection === 'summary'}
                onToggle={() => setActiveSection(activeSection === 'summary' ? '' : 'summary')}
              >
                <div className="space-y-2 pt-2">
                  <div className="relative">
                    <textarea 
                      value={data.summary}
                      onChange={e => setData({...data, summary: e.target.value})}
                      className="w-full h-32 px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm resize-none"
                      placeholder="A short brief about your career..."
                    />
                    <button 
                      onClick={() => handleSuggest('summary', 'summary', data.summary)}
                      className="absolute bottom-2 right-2 p-2 bg-stone-100 hover:bg-stone-200 rounded-lg text-stone-600 transition-all group"
                      title="AI Suggest"
                    >
                      {aiLoading === 'summary-summary' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </SectionWrapper>

              {/* Experience */}
              <SectionWrapper 
                title="Experience" 
                icon={<Briefcase className="w-4 h-4" />}
                active={activeSection === 'experience'}
                onToggle={() => setActiveSection(activeSection === 'experience' ? '' : 'experience')}
              >
                <div className="space-y-6 pt-2">
                  {data.experience.map((exp, idx) => (
                    <div key={exp.id} className="p-4 bg-white border border-stone-100 rounded-xl space-y-4 relative group/item">
                      <button 
                        onClick={() => setData({...data, experience: data.experience.filter(e => e.id !== exp.id)})}
                        className="absolute -top-2 -right-2 p-1.5 bg-white border border-stone-200 text-stone-400 hover:text-red-500 rounded-full shadow-sm opacity-0 group-hover/item:opacity-100 transition-all hover:scale-110"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          placeholder="Company"
                          value={exp.company}
                          onChange={e => {
                            const newExp = [...data.experience];
                            newExp[idx].company = e.target.value;
                            setData({...data, experience: newExp});
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-stone-50 border-none focus:ring-0 rounded-md font-semibold"
                        />
                        <input 
                          placeholder="Position"
                          value={exp.position}
                          onChange={e => {
                            const newExp = [...data.experience];
                            newExp[idx].position = e.target.value;
                            setData({...data, experience: newExp});
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-stone-50 border-none focus:ring-0 rounded-md"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="text" placeholder="Start Date"
                          value={exp.startDate}
                          onChange={e => {
                            const newExp = [...data.experience];
                            newExp[idx].startDate = e.target.value;
                            setData({...data, experience: newExp});
                          }}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border-none focus:ring-0 rounded-md"
                        />
                        <input 
                          type="text" placeholder="End Date"
                          disabled={exp.current}
                          value={exp.current ? "Present" : exp.endDate}
                          onChange={e => {
                            const newExp = [...data.experience];
                            newExp[idx].endDate = e.target.value;
                            setData({...data, experience: newExp});
                          }}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border-none focus:ring-0 rounded-md"
                        />
                      </div>
                      <div className="space-y-2">
                        {exp.description.map((bullet, bIdx) => (
                          <div key={bIdx} className="flex gap-2 group/bullet">
                            <input 
                              value={bullet}
                              onChange={e => {
                                const newExp = [...data.experience];
                                newExp[idx].description[bIdx] = e.target.value;
                                setData({...data, experience: newExp});
                              }}
                              className="flex-1 px-3 py-1.5 text-sm bg-stone-50 border-none focus:ring-0 rounded-md"
                              placeholder="Key achievement..."
                            />
                            {exp.description.length > 1 && (
                              <button 
                                onClick={() => {
                                  const newExp = [...data.experience];
                                  newExp[idx].description.splice(bIdx, 1);
                                  setData({...data, experience: newExp});
                                }}
                                className="p-1.5 text-stone-300 hover:text-red-400 opacity-0 group-bullet:opacity-100"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                        <button 
                          onClick={() => {
                            const newExp = [...data.experience];
                            newExp[idx].description.push("");
                            setData({...data, experience: newExp});
                          }}
                          className="text-xs text-stone-400 hover:text-stone-900 flex items-center gap-1 mt-1"
                        >
                          <Plus className="w-3 h-3" /> Add bullet
                        </button>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={addExperience}
                    className="w-full py-3 border-2 border-dashed border-stone-200 rounded-xl text-stone-400 hover:text-stone-900 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Experience
                  </button>
                </div>
              </SectionWrapper>

              {/* Education */}
              <SectionWrapper 
                title="Education" 
                icon={<GraduationCap className="w-4 h-4" />}
                active={activeSection === 'education'}
                onToggle={() => setActiveSection(activeSection === 'education' ? '' : 'education')}
              >
                 <div className="space-y-6 pt-2">
                  {data.education.map((edu, idx) => (
                    <div key={edu.id} className="p-4 bg-white border border-stone-100 rounded-xl space-y-4 relative group/item">
                       <button 
                        onClick={() => setData({...data, education: data.education.filter(e => e.id !== edu.id)})}
                        className="absolute -top-2 -right-2 p-1.5 bg-white border border-stone-200 text-stone-400 hover:text-red-500 rounded-full shadow-sm opacity-0 group-hover/item:opacity-100 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <input 
                        placeholder="School / University"
                        value={edu.school}
                        onChange={e => {
                          const newEdu = [...data.education];
                          newEdu[idx].school = e.target.value;
                          setData({...data, education: newEdu});
                        }}
                        className="w-full px-3 py-1.5 text-sm bg-stone-50 border-none focus:ring-0 rounded-md font-semibold"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          placeholder="Degree"
                          value={edu.degree}
                          onChange={e => {
                            const newEdu = [...data.education];
                            newEdu[idx].degree = e.target.value;
                            setData({...data, education: newEdu});
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-stone-50 border-none focus:ring-0 rounded-md"
                        />
                        <input 
                          placeholder="Field of Study"
                          value={edu.field}
                          onChange={e => {
                            const newEdu = [...data.education];
                            newEdu[idx].field = e.target.value;
                            setData({...data, education: newEdu});
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-stone-50 border-none focus:ring-0 rounded-md"
                        />
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={addEducation}
                    className="w-full py-3 border-2 border-dashed border-stone-200 rounded-xl text-stone-400 hover:text-stone-900 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Education
                  </button>
                </div>
              </SectionWrapper>

              {/* Skills */}
              <SectionWrapper 
                title="Skills" 
                icon={<Code className="w-4 h-4" />}
                active={activeSection === 'skills'}
                onToggle={() => setActiveSection(activeSection === 'skills' ? '' : 'skills')}
              >
                <div className="pt-2">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {data.skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-xs flex items-center gap-1 group">
                        {skill}
                        <button 
                          onClick={() => setData({...data, skills: data.skills.filter((_, i) => i !== idx)})}
                          className="text-stone-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <input 
                    type="text"
                    placeholder="Type skill and press Enter"
                    className="w-full px-3 py-2 bg-stone-50 border-none focus:ring-0 rounded-lg text-sm"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        const val = e.currentTarget.value.trim();
                        if (val && !data.skills.includes(val)) {
                          setData({...data, skills: [...data.skills, val]});
                          e.currentTarget.value = "";
                        }
                      }
                    }}
                  />
                </div>
              </SectionWrapper>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 bg-stone-100 overflow-y-auto p-4 md:p-12 flex justify-center relative">
        <div ref={previewRef} className="w-full max-w-[800px] h-fit bg-white shadow-2xl rounded-sm overflow-hidden">
           <ResumePreview data={data} />
        </div>

        {/* AI Suggestions Floating Panel */}
        <AnimatePresence>
          {aiSuggestions && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border border-stone-200 rounded-2xl shadow-2xl p-6 z-[70]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-stone-900 font-bold font-sans">
                  <Sparkles className="w-4 h-4 text-stone-400" />
                  AI Suggestions
                </div>
                <button 
                  onClick={() => setAiSuggestions(null)}
                  className="p-1 hover:bg-stone-100 rounded-full"
                >
                  <X className="w-4 h-4 text-stone-400" />
                </button>
              </div>
              <div className="space-y-3">
                {aiSuggestions.suggestions.map((s, i) => (
                  <button 
                    key={i}
                    onClick={() => applySuggestion(s)}
                    className="w-full text-left p-4 rounded-xl border border-stone-100 bg-stone-50/50 hover:bg-white hover:border-stone-900 transition-all group"
                  >
                    <p className="text-sm text-stone-700 font-medium group-hover:text-stone-900">{s}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function SectionWrapper({ title, icon, children, active, onToggle }: { title: string, icon: React.ReactNode, children: React.ReactNode, active: boolean, onToggle: () => void }) {
  return (
    <div className="border border-stone-200 rounded-xl bg-white overflow-hidden shadow-sm">
      <button 
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-4 text-left transition-colors hover:bg-stone-50"
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
            active ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-500"
          )}>
            {icon}
          </div>
          <span className="font-sans font-bold text-sm tracking-tight">{title}</span>
        </div>
        {active ? <ChevronDown className="w-4 h-4 text-stone-400" /> : <ChevronRight className="w-4 h-4 text-stone-400" />}
      </button>
      <AnimatePresence>
        {active && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-4 pb-6 overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
