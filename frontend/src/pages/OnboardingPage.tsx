import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Target, Award, FileUp, ArrowRight, ArrowLeft,
  CheckCircle2, Plus, X, UploadCloud, AlertCircle, Loader2, Sparkles
} from 'lucide-react';
import { profileService, careerService, resumeService } from '../services/api';
import { Career, ExtractedSkill } from '../types';
import { Card, CardHeader, CardBody, CardFooter } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [careers, setCareers] = useState<Career[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Academic profile
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  const [specialization, setSpecialization] = useState('Computer Science');
  const [academicYear, setAcademicYear] = useState('3rd Year');

  // Step 2: Career preferences
  const [targetCareerId, setTargetCareerId] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState<string[]>(['Machine Learning', 'Cloud Computing']);

  // Step 3: Self-Assessed Skills
  const [skills, setSkills] = useState<{ name: string; proficiency: number }[]>([
    { name: 'Python', proficiency: 0.7 },
    { name: 'SQL', proficiency: 0.6 },
    { name: 'Git', proficiency: 0.8 },
  ]);
  const [newSkillName, setNewSkillName] = useState('');

  // Step 4: Resume upload
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState<ExtractedSkill[]>([]);

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        const list = await careerService.getCareers();
        setCareers(list);
        if (list.length > 0) {
          setTargetCareerId(list[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch careers', err);
      }
    };
    fetchCareers();
  }, []);

  const handleAddInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests([...interests, interestInput.trim()]);
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (item: string) => {
    setInterests(interests.filter((i) => i !== item));
  };

  const handleAddSkill = () => {
    if (newSkillName.trim() && !skills.some((s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      setSkills([...skills, { name: newSkillName.trim(), proficiency: 0.5 }]);
      setNewSkillName('');
    }
  };

  const handleRemoveSkill = (name: string) => {
    setSkills(skills.filter((s) => s.name !== name));
  };

  const handleSkillProficiencyChange = (index: number, val: number) => {
    const updated = [...skills];
    updated[index].proficiency = val;
    setSkills(updated);
  };

  const handleResumeFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setResumeFile(file);
      setUploading(true);
      setError(null);
      try {
        const result = await resumeService.analyzeResume(file);
        setExtractedSkills(result.extracted_skills);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to extract skills from PDF resume.');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleFinishOnboarding = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Save profile
      await profileService.updateProfile({
        education_level: educationLevel,
        specialization: specialization,
        academic_year: academicYear,
        target_career_id: targetCareerId,
        hours_per_week: hoursPerWeek,
        interests: interests,
      });

      // 2. Save self-assessed skills
      for (const s of skills) {
        await profileService.addOrUpdateSkill(s.name, s.proficiency, 'self_assessed');
      }

      // Done -> redirect to dashboard
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to finalize profile.');
    } finally {
      setLoading(false);
    }
  };

  const stepsList = [
    { num: 1, title: 'Academic Profile', desc: 'Degree & branch' },
    { num: 2, title: 'Career Goals', desc: 'Target & schedule' },
    { num: 3, title: 'Self-Assessment', desc: 'Initial skills' },
    { num: 4, title: 'Resume (Optional)', desc: 'AI extraction' },
  ];

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-xl text-textPrimary tracking-tight">PathFinder AI</span>
          </div>
          <p className="text-xs text-textSecondary">Initial student setup & baseline calibration</p>
        </div>

        {/* Stepper Indicator */}
        <div className="mb-8">
          <div className="grid grid-cols-4 gap-2 mb-3">
            {stepsList.map((s) => (
              <div key={s.num} className="text-center">
                <div
                  className={`text-2xs font-bold uppercase tracking-wider mb-1 ${
                    step >= s.num ? 'text-brand-600' : 'text-slate-400'
                  }`}
                >
                  Step {s.num}
                </div>
                <div
                  className={`text-xs font-semibold truncate ${
                    step >= s.num ? 'text-textPrimary' : 'text-slate-400'
                  }`}
                >
                  {s.title}
                </div>
              </div>
            ))}
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-brand-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Card */}
        <Card className="shadow-sm">
          <CardBody className="p-6 sm:p-8">
            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* STEP 1: Academic Profile */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-borderSubtle">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-textPrimary">Academic Background</h2>
                    <p className="text-xs text-textSecondary">Provide your current educational context and academic standing</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-textPrimary mb-1.5">Education Level</label>
                    <select
                      value={educationLevel}
                      onChange={(e) => setEducationLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-textPrimary transition-all"
                    >
                      <option value="Undergraduate">Undergraduate (B.S. / B.Tech / B.E.)</option>
                      <option value="Graduate">Graduate (M.S. / M.Tech / M.E.)</option>
                      <option value="Associate">Associate Degree / Diploma</option>
                      <option value="Bootcamp/Self-Taught">Bootcamp / Independent Learner</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-textPrimary mb-1.5">Specialization / Major</label>
                    <input
                      type="text"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      placeholder="e.g. Computer Science, Information Technology"
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-textPrimary transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-textPrimary mb-1.5">Academic Year</label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-textPrimary transition-all"
                    >
                      <option value="1st Year">1st Year / Freshman</option>
                      <option value="2nd Year">2nd Year / Sophomore</option>
                      <option value="3rd Year">3rd Year / Junior</option>
                      <option value="Final Year">Final Year / Senior</option>
                      <option value="Recent Graduate">Recent Graduate</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Career Goals & Availability */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-borderSubtle">
                  <div className="w-10 h-10 rounded-xl bg-tealAccent-50 text-tealAccent-600 flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-textPrimary">Career Target & Time Budget</h2>
                    <p className="text-xs text-textSecondary">Align your roadmap with your aspirations and available schedule</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-textPrimary mb-1.5">Primary Target Career</label>
                    <select
                      value={targetCareerId}
                      onChange={(e) => setTargetCareerId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-textPrimary transition-all"
                    >
                      {careers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} ({c.domain})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-semibold text-textPrimary">Weekly Study Availability</label>
                      <span className="text-xs font-bold text-brand-600">{hoursPerWeek} hrs / week</span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="30"
                      step="2"
                      value={hoursPerWeek}
                      onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
                      className="w-full accent-brand-500 cursor-pointer"
                    />
                    <p className="text-2xs text-textSecondary mt-1">Recommended: 10–14 hours for steady milestone completion.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-textPrimary mb-1.5">Key Technical Interests</label>
                    <div className="flex gap-2 mb-2.5">
                      <input
                        type="text"
                        value={interestInput}
                        onChange={(e) => setInterestInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
                        placeholder="e.g. Computer Vision, Distributed Systems"
                        className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-textPrimary transition-all"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddInterest}
                      >
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {interests.map((item) => (
                        <span key={item} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-medium border border-brand-500/20">
                          {item}
                          <button type="button" onClick={() => handleRemoveInterest(item)}>
                            <X className="w-3 h-3 text-brand-500 hover:text-brand-800" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Self-Assessed Skills */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-borderSubtle">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-textPrimary">Current Skills Assessment</h2>
                    <p className="text-xs text-textSecondary">State what you already know with approximate proficiency</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                      placeholder="Add skill (e.g. Docker, React, FastAPI, Git)"
                      className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-textPrimary transition-all"
                    />
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleAddSkill}
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add
                    </Button>
                  </div>

                  <div className="divide-y divide-borderSubtle max-h-64 overflow-y-auto pr-1">
                    {skills.map((s, idx) => (
                      <div key={s.name} className="py-3 flex items-center justify-between gap-4">
                        <div className="w-32 shrink-0">
                          <span className="text-xs font-semibold text-textPrimary">{s.name}</span>
                        </div>
                        <div className="flex-1 flex items-center gap-3">
                          <input
                            type="range"
                            min="0.1"
                            max="1.0"
                            step="0.05"
                            value={s.proficiency}
                            onChange={(e) => handleSkillProficiencyChange(idx, parseFloat(e.target.value))}
                            className="w-full accent-brand-500"
                          />
                          <span className="text-xs font-bold text-slate-700 w-10 text-right">
                            {Math.round(s.proficiency * 100)}%
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s.name)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Resume PDF Upload & Extracted Review */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-borderSubtle">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <FileUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-textPrimary">Resume NLP Skill Extraction</h2>
                    <p className="text-xs text-textSecondary">Upload a PDF to auto-detect skills or complete onboarding directly</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <label className="border-2 border-dashed border-borderSubtle hover:border-brand-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-brand-50/20">
                    <UploadCloud className="w-10 h-10 text-brand-500 mb-2" />
                    <span className="text-xs font-semibold text-textPrimary">
                      {resumeFile ? resumeFile.name : 'Upload PDF Resume (Optional)'}
                    </span>
                    <span className="text-2xs text-textSecondary mt-1">Supports text-based PDF up to 10MB</span>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleResumeFileSelect}
                      className="hidden"
                    />
                  </label>

                  {uploading && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-2 text-xs font-medium text-slate-600">
                      <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                      Parsing PDF and matching against taxonomy...
                    </div>
                  )}

                  {extractedSkills.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-textPrimary">
                          Extracted Competencies ({extractedSkills.length} identified)
                        </span>
                        <Badge variant="matched" size="sm">
                          Synced
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100 max-h-40 overflow-y-auto">
                        {extractedSkills.map((sk) => (
                          <span
                            key={sk.skill_name}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-borderSubtle text-xs font-medium text-textPrimary"
                          >
                            {sk.skill_name}
                            <span className="text-2xs text-emerald-600 font-bold ml-1">
                              {Math.round(sk.confidence * 100)}%
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardBody>

          {/* Stepper Footer Controls */}
          <CardFooter className="flex items-center justify-between p-4 bg-slate-50/50">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStep(step - 1)}
                icon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                Previous Step
              </Button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setStep(step + 1)}
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={loading}
                onClick={handleFinishOnboarding}
                className="bg-emerald-600 hover:bg-emerald-700"
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                Complete & Launch Dashboard
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
