import React, { useState, useEffect } from 'react';
import {
  UploadCloud, FileText, CheckCircle2, Trash2, Plus, X,
  AlertCircle, Loader2, Sparkles, ShieldCheck, ArrowRight, RefreshCw
} from 'lucide-react';
import { resumeService, profileService } from '../services/api';
import { ResumeAnalysisResult, ExtractedSkill } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';

export const ResumeAnalyzerPage: React.FC = () => {
  const { addNotification } = useNotifications();
  const { success, error: showToastError } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);
  const [editableSkills, setEditableSkills] = useState<ExtractedSkill[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [newCategory, setNewCategory] = useState('Programming Languages');
  const [pastResumes, setPastResumes] = useState<any[]>([]);
  const [savingToProfile, setSavingToProfile] = useState(false);
  const [deletingResume, setDeletingResume] = useState<{ id: string; filename: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadPastResumes();
  }, []);

  const loadPastResumes = async () => {
    try {
      const data = await resumeService.getResumes();
      setPastResumes(data);
    } catch (err) {
      console.error('Failed to load past resumes', err);
    }
  };

  const processFile = async (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF document (.pdf).');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File exceeds maximum allowable size of 10MB.');
      return;
    }

    setFile(selectedFile);
    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await resumeService.analyzeResume(selectedFile);
      setAnalysisResult(res);
      setEditableSkills(res.extracted_skills);
      setSuccessMsg(`Extracted ${res.total_skills_found} verified technical skills from ${selectedFile.name}.`);
      addNotification({
        title: 'Resume Analyzed',
        message: `Extracted ${res.total_skills_found} verified skills from ${selectedFile.name}.`,
        type: 'resume',
        link: '/resume-analyzer',
      });
      loadPastResumes();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        'No extractable text found in PDF. Scanned image-only PDFs require optical character recognition. Please upload a text-based PDF or enter skills manually.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleAddManualSkill = () => {
    if (newSkill.trim() && !editableSkills.some(s => s.skill_name.toLowerCase() === newSkill.trim().toLowerCase())) {
      setEditableSkills([
        ...editableSkills,
        {
          skill_name: newSkill.trim(),
          normalized_name: newSkill.trim().toLowerCase(),
          category: newCategory,
          confidence: 1.0,
          evidence_context: 'Manually verified by learner'
        }
      ]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillName: string) => {
    setEditableSkills(editableSkills.filter(s => s.skill_name !== skillName));
  };

  const handleSaveConfirmedSkills = async () => {
    setSavingToProfile(true);
    setError(null);
    try {
      for (const sk of editableSkills) {
        await profileService.addOrUpdateSkill(sk.skill_name, 0.75, 'resume');
      }
      setSuccessMsg('Confirmed skills successfully synchronized to your student profile! Career readiness recalculated.');
      addNotification({
        title: 'Skills Synchronized',
        message: `Saved ${editableSkills.length} resume-verified skills to your profile.`,
        type: 'skill',
        link: '/skill-gaps',
      });
      success(
        'Skills Synchronized',
        `Saved ${editableSkills.length} resume-verified skills to your profile.`
      );
    } catch (err: any) {
      setError('Failed to update student profile skills.');
      showToastError('Sync Failed', 'Failed to update student profile skills.');
    } finally {
      setSavingToProfile(false);
    }
  };

  const handleConfirmDeleteResume = async () => {
    if (!deletingResume) return;
    try {
      setIsDeleting(true);
      await resumeService.deleteResume(deletingResume.id);
      await loadPastResumes();
      if (analysisResult?.resume_id === deletingResume.id) {
        setAnalysisResult(null);
        setEditableSkills([]);
      }
      addNotification({
        title: 'Resume Removed',
        message: `Resume "${deletingResume.filename}" deleted and skill provenance updated to self-assessed.`,
        type: 'resume',
        link: '/resume-analyzer',
      });
      success('Resume Deleted', `"${deletingResume.filename}" was successfully removed.`);
      setDeletingResume(null);
    } catch (err) {
      console.error('Failed to delete resume', err);
      showToastError('Delete Failed', 'Failed to delete resume record.');
    } finally {
      setIsDeleting(false);
    }
  };

  const skillsByCategory = editableSkills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, ExtractedSkill[]>);

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Resume NLP Skill Extractor</h1>
        <p className="text-xs sm:text-sm text-textSecondary mt-0.5">
          Extract and normalize technical skills from your resume with local NLP matching. Data is processed privately on your local machine.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Extraction Notice</p>
            <p className="mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center transition-all bg-white ${
          isDragging
            ? 'border-brand-500 bg-brand-50/20 shadow-sm'
            : 'border-borderSubtle hover:border-brand-500/40 hover:bg-slate-50/50'
        }`}
      >
        <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center mb-3 shadow-xs">
          <UploadCloud className="w-6 h-6" />
        </div>
        <h3 className="text-sm sm:text-base font-bold text-textPrimary text-center">
          {file ? file.name : 'Drag & drop your PDF resume here'}
        </h3>
        <p className="text-xs text-textSecondary mt-1 text-center">
          Text-based PDF format up to 10MB
        </p>

        <label className="mt-4">
          <Button variant="outline" size="sm" className="cursor-pointer">
            Browse Computer
          </Button>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => e.target.files && processFile(e.target.files[0])}
            className="hidden"
          />
        </label>

        {uploading && (
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-brand-600 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-500/20">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Parsing PDF with pdfplumber & mapping aliases...</span>
          </div>
        )}
      </div>

      {/* Extracted Skills Workspace */}
      {editableSkills.length > 0 && (
        <Card>
          <CardHeader
            title={
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-500" />
                <span>Extracted Technical Competencies ({editableSkills.length} Total)</span>
              </div>
            }
            subtitle="Review, add missing items, or delete unrecognized skills before profile synchronization."
            action={
              <Button
                variant="primary"
                size="sm"
                loading={savingToProfile}
                onClick={handleSaveConfirmedSkills}
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              >
                Sync Confirmed Skills to Profile
              </Button>
            }
          />
          <CardBody className="space-y-6">
            {/* Add Custom Skill Bar */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-borderSubtle flex flex-wrap gap-2.5 items-center">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddManualSkill())}
                placeholder="Enter missing skill (e.g. Next.js, Kubernetes)"
                className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-white border border-borderSubtle rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-borderSubtle rounded-lg text-textPrimary"
              >
                <option value="Programming Languages">Programming Languages</option>
                <option value="Machine Learning & AI">Machine Learning & AI</option>
                <option value="Data Science">Data Science</option>
                <option value="Backend Development">Backend Development</option>
                <option value="Frontend Development">Frontend Development</option>
                <option value="Databases">Databases</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Foundations">Foundations</option>
              </select>
              <Button variant="secondary" size="sm" onClick={handleAddManualSkill} icon={<Plus className="w-3.5 h-3.5" />}>
                Add
              </Button>
            </div>

            {/* Categorized Skills Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(skillsByCategory).map(([category, skills]) => (
                <div key={category} className="p-4 rounded-xl border border-borderSubtle bg-slate-50/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold text-textPrimary uppercase tracking-wider">
                      {category}
                    </span>
                    <span className="text-2xs text-textSecondary font-semibold">
                      {skills.length} skills
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((sk) => (
                      <div
                        key={sk.skill_name}
                        className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-white border border-borderSubtle text-xs font-semibold text-textPrimary shadow-2xs"
                      >
                        <span>{sk.skill_name}</span>
                        <span className="text-2xs px-1 py-0.2 rounded bg-brand-50 text-brand-600 font-bold">
                          {Math.round(sk.confidence * 100)}%
                        </span>
                        <button
                          onClick={() => handleRemoveSkill(sk.skill_name)}
                          className="p-0.5 text-slate-300 hover:text-red-600 rounded transition-colors cursor-pointer"
                          title="Remove skill"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Uploaded Resumes History */}
      <Card>
        <CardHeader
          title="Uploaded Resumes History"
          subtitle="Processed PDF records associated with your account"
        />
        <CardBody>
          {pastResumes.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No resumes uploaded yet"
              description="Upload your PDF resume above to extract skills and benchmark career readiness."
            />
          ) : (
            <div className="divide-y divide-borderSubtle">
              {pastResumes.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-textPrimary">{r.filename}</p>
                      <p className="text-2xs text-textSecondary">
                        {Math.round(r.file_size / 1024)} KB • Uploaded {new Date(r.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingResume({ id: r.id, filename: r.filename })}
                    className="text-slate-400 hover:text-red-600"
                    icon={<Trash2 className="w-3.5 h-3.5" />}
                  >
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Accessible Confirm Modal for Resume Deletion */}
      <ConfirmModal
        isOpen={!!deletingResume}
        title="Delete Resume Record?"
        message={`Are you sure you want to delete "${deletingResume?.filename || 'this resume'}" from your account history? Parsed skill entities will revert to self-assessed provenance.`}
        confirmLabel="Delete Resume"
        cancelLabel="Cancel"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleConfirmDeleteResume}
        onCancel={() => setDeletingResume(null)}
      />
    </div>
  );
};
