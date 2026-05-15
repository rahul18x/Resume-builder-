import { ResumeData } from '../types';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';
import { cn } from '../lib/utils';

interface ResumePreviewProps {
  data: ResumeData;
}

export default function ResumePreview({ data }: ResumePreviewProps) {
  const { personalInfo, summary, experience, education, skills, languages, templateId } = data;

  if (templateId === 'executive') {
    return (
      <div className="font-sans text-[#2c3e50] p-12 bg-white min-h-[1100px] shadow-inner">
        <div className="grid grid-cols-12 gap-0 border border-stone-800">
          {/* Sidebar - Solid Dark */}
          <div className="col-span-4 bg-stone-900 text-white p-8">
            <h1 className="text-3xl font-serif mb-2 leading-tight">{personalInfo.fullName || "Your Name"}</h1>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-8">{experience[0]?.position || "Professional"}</p>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-400 border-b border-stone-700 pb-2">Contact</h3>
                <div className="space-y-2 text-xs">
                  <p className="flex items-center gap-2"><Mail className="w-3 h-3" /> {personalInfo.email}</p>
                  <p className="flex items-center gap-2"><Phone className="w-3 h-3" /> {personalInfo.phone}</p>
                  <p className="flex items-center gap-2"><MapPin className="w-3 h-3" /> {personalInfo.location}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-400 border-b border-stone-700 pb-2">Expertise</h3>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s, i) => (
                    <span key={i} className="text-[10px] bg-stone-800 px-2 py-1 rounded">{s}</span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-400 border-b border-stone-700 pb-2">Education</h3>
                {education.map((edu) => (
                  <div key={edu.id} className="space-y-1">
                    <p className="text-xs font-bold">{edu.degree}</p>
                    <p className="text-[10px] text-stone-400">{edu.school}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Body */}
          <div className="col-span-8 p-10 bg-white">
            <section className="mb-10">
              <h2 className="text-sm font-bold uppercase tracking-widest text-stone-900 mb-4 flex items-center gap-2">
                <AlignLeft className="w-4 h-4" /> Professional Profile
              </h2>
              <p className="text-sm leading-relaxed text-stone-600 font-medium">{summary}</p>
            </section>

            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest text-stone-900 mb-6 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Experience
              </h2>
              <div className="space-y-8">
                {experience.map((exp) => (
                  <div key={exp.id} className="relative">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-md font-bold text-stone-800">{exp.company}</h3>
                      <span className="text-[10px] font-bold text-stone-400">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</span>
                    </div>
                    <p className="text-xs italic text-stone-500 mb-3">{exp.position}</p>
                    <ul className="space-y-2">
                      {exp.description.map((b, i) => (
                        <li key={i} className="text-xs text-stone-600 leading-relaxed list-disc ml-4">{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'minimal') {
    return (
      <div className="font-mono text-stone-900 p-12 bg-white min-h-[1100px] uppercase">
        <header className="mb-16">
          <h1 className="text-4xl font-bold mb-4 tracking-tighter">{personalInfo.fullName || "Your Name"}</h1>
          <div className="flex gap-8 text-[10px] font-bold border-y-2 border-stone-900 py-4">
            <span>{personalInfo.location}</span>
            <span>{personalInfo.phone}</span>
            <span>{personalInfo.email}</span>
          </div>
        </header>

        <div className="space-y-16">
          <section className="grid grid-cols-4 gap-8">
            <div className="text-[10px] font-bold text-stone-400">01 / Profile</div>
            <div className="col-span-3 text-sm leading-relaxed font-bold">{summary}</div>
          </section>

          <section className="grid grid-cols-4 gap-8">
            <div className="text-[10px] font-bold text-stone-400">02 / Experience</div>
            <div className="col-span-3 space-y-10">
              {experience.map(exp => (
                <div key={exp.id} className="space-y-4">
                  <div className="flex justify-between items-baseline border-b border-stone-100 pb-2">
                    <span className="text-sm font-bold">{exp.company}</span>
                    <span className="text-[10px]">{exp.startDate} - {exp.current ? 'NOW' : exp.endDate}</span>
                  </div>
                  <div className="text-xs font-bold text-stone-500">{exp.position}</div>
                  <ul className="space-y-1">
                    {exp.description.map((b, i) => (
                      <li key={i} className="text-[10px] leading-tight">:: {b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-4 gap-8">
            <div className="text-[10px] font-bold text-stone-400">03 / Skills</div>
            <div className="col-span-3 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold">
              {skills.map((s, i) => <span key={i}>[{s}]</span>)}
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (templateId === 'modern') {
    return (
      <div className="font-sans text-[#1a1a1a] p-12 bg-white min-h-[1100px]">
        {/* Header - Editorial Style */}
        <header className="border-b-4 border-stone-900 pb-8 mb-12">
          <h1 className="text-6xl font-serif italic tracking-tighter mb-4 leading-none">{personalInfo.fullName || "Your Name"}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-widest font-bold text-stone-500">
            {personalInfo.email && (
              <span className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> {personalInfo.email}</span>
            )}
            {personalInfo.phone && (
              <span className="flex items-center gap-1.5"><Phone className="w-3 h-3" /> {personalInfo.phone}</span>
            )}
            {personalInfo.location && (
              <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {personalInfo.location}</span>
            )}
          </div>
        </header>

        <div className="grid grid-cols-12 gap-12">
          {/* Main Column */}
          <div className="col-span-8 space-y-12">
            {/* Summary */}
            {summary && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-4">Background</h2>
                <p className="text-lg leading-relaxed text-stone-800 font-medium">
                  {summary}
                </p>
              </section>
            )}

            {/* Experience */}
            <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-8 underline decoration-stone-200 underline-offset-8">Experience</h2>
              <div className="space-y-10">
                {experience.map((exp) => (
                  <div key={exp.id} className="relative pl-6 border-l border-stone-200">
                    <div className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-stone-900" />
                    <div className="mb-2 flex justify-between items-baseline">
                      <h3 className="text-xl font-serif italic">{exp.position}</h3>
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</span>
                    </div>
                    <div className="text-sm font-bold text-stone-600 mb-3">{exp.company}</div>
                    <ul className="space-y-2">
                      {exp.description.map((bullet, i) => (
                        <li key={i} className="text-sm text-stone-600 leading-relaxed list-disc ml-4">{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-12">
             {/* Education */}
             <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-6">Education</h2>
              <div className="space-y-6">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <h3 className="text-sm font-bold text-stone-900">{edu.degree}</h3>
                    <p className="text-xs italic text-stone-500 mt-1">{edu.field}</p>
                    <p className="text-xs font-bold text-stone-400 mt-2 uppercase">{edu.school}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-6">Expertise</h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, i) => (
                  <span key={i} className="px-3 py-1 bg-stone-50 border border-stone-200 rounded-full text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Languages */}
            {languages.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-4">Languages</h2>
                <div className="space-y-2">
                  {languages.map((lang, i) => (
                    <div key={i} className="text-xs font-bold text-stone-600 uppercase tracking-tighter">{lang}</div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Classic Template
  return (
    <div className="font-serif text-[#333] p-12 bg-white min-h-[1100px] leading-relaxed">
      <header className="text-center mb-10">
        <h1 className="text-4xl uppercase tracking-widest mb-4">{personalInfo.fullName || "Your Name"}</h1>
        <div className="flex justify-center gap-4 text-xs font-sans text-stone-500">
          <span>{personalInfo.location}</span>
          <span>•</span>
          <span>{personalInfo.phone}</span>
          <span>•</span>
          <span>{personalInfo.email}</span>
        </div>
      </header>

      <div className="space-y-8">
        <section>
          <h2 className="text-sm uppercase font-bold border-b border-stone-800 pb-1 mb-3 tracking-widest">Professional Summary</h2>
          <p className="text-sm text-stone-700 font-sans">{summary}</p>
        </section>

        <section>
          <h2 className="text-sm uppercase font-bold border-b border-stone-800 pb-1 mb-4 tracking-widest">Experience</h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-base">{exp.company}</h3>
                  <span className="text-xs font-sans">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</span>
                </div>
                <div className="italic text-sm mb-2">{exp.position} | {exp.location}</div>
                <ul className="list-disc ml-4 space-y-1">
                  {exp.description.map((bullet, i) => (
                    <li key={i} className="text-xs text-stone-700 font-sans leading-tight">{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm uppercase font-bold border-b border-stone-800 pb-1 mb-4 tracking-widest">Education</h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-baseline">
                <div>
                  <h3 className="font-bold text-sm">{edu.school}</h3>
                  <p className="text-xs">{edu.degree} in {edu.field}</p>
                </div>
                <span className="text-xs font-sans">{edu.startDate} — {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm uppercase font-bold border-b border-stone-800 pb-1 mb-3 tracking-widest">Skills</h2>
          <p className="text-xs font-sans text-stone-700">{skills.join(' • ')}</p>
        </section>
      </div>
    </div>
  );
}
