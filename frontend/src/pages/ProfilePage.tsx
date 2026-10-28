import React, { useState, useEffect } from 'react';
import {
  User, Mail, GraduationCap, Target, Clock, ShieldCheck,
  Trash2, CheckCircle2, AlertCircle, Save, Plus, X, Lock, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileService, careerService, resumeService } from '../services/api';
import { Career } from '../types';
import { Card, CardHeader, CardBody, CardFooter } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../context/ToastContext';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { success, error: showToastError } = useToast();
  const [careers, setCareers] = useState<Career[]>([]);
  const [educationLevel, setEducationLevel] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [targetCareerId, setTargetCareerId] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [purging, setPurging] = useState(false);
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);

  useEffect(() => {
    loadProfileAndCareers();
  }, []);

  const loadProfileAndCareers = async () => {
    try {
      const [profileData, careerList] = await Promise.all([
        profileService.getProfile(),
        careerService.getCareers(),
      ]);
      setCareers(careerList);
      setEducationLevel(profileData.education_level || 'Undergraduate');
      setSpecialization(profileData.specialization || 'Computer Science');
      setAcademicYear(profileData.academic_year || '3rd Year');
      setTargetCareerId(profileData.target_career_id || '');
      setHoursPerWeek(profileData.hours_per_week || 10);
      setInterests(profileData.interests || []);
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await profileService.updateProfile({
        education_level: educationLevel,
        specialization: specialization,
        academic_year: academicYear,
        target_career_id: targetCareerId || undefined,
        hours_per_week: hoursPerWeek,
        interests: interests,
      });
      setSuccessMsg('Profile settings and career goals successfully updated!');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update profile settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest('');
    }
  };

  const handleRemoveInterest = (item: string) => {
    setInterests(interests.filter((i) => i !== item));
  };

  const handleConfirmPurgeAll = async () => {
    setPurging(true);
    setError(null);
    try {
      const resumes = await resumeService.getResumes();
      for (const r of resumes) {
        await resumeService.deleteResume(r.id);
      }
      setIsPurgeModalOpen(false);
      setSuccessMsg('All uploaded resume records and parsed entities have been permanently deleted.');
      success('Resume Records Purged', 'All uploaded resumes and parsing data have been safely expunged.');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Failed to purge resume data.';
      setError(errMsg);
      showToastError('Purge Failed', errMsg);
    } finally {
      setPurging(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Profile & Career Settings</h1>
        <p className="text-sm text-textSecondary mt-1">
          Configure your academic status, target career path, time commitment, and data privacy options.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2.5 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2.5 shadow-xs">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Account Identity Card */}
        <Card>
          <CardBody className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shadow-sm shadow-brand-500/20">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-textPrimary">{user?.full_name || 'Student Account'}</h2>
                  <p className="text-xs text-textSecondary flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5" />
                    {user?.email}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="primary" size="sm">
                      {user?.role ? user.role.toUpperCase() : 'STUDENT'}
                    </Badge>
                    <span className="text-2xs text-textSecondary flex items-center gap-1">
                      <Lock className="w-3 h-3 text-emerald-500" />
                      Session Authenticated
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Academic Profile Card */}
        <Card>
          <CardHeader
            title="Academic Background"
            subtitle="Used to contextualize curriculum pacing and baseline prerequisites"
          />
          <CardBody className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-textPrimary mb-1.5">
                  Education Level
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                >
                  <option value="Undergraduate">Undergraduate (B.Tech / B.S.)</option>
                  <option value="Graduate">Graduate (M.Tech / M.S.)</option>
                  <option value="Associate">Associate Degree</option>
                  <option value="Bootcamp/Self-Taught">Bootcamp / Self-Taught</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textPrimary mb-1.5">
                  Major / Discipline
                </label>
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-textPrimary mb-1.5">
                  Academic Standing
                </label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="Final Year">Final Year</option>
                  <option value="Recent Graduate">Recent Graduate</option>
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Career & Time Preferences Card */}
        <Card>
          <CardHeader
            title="Career Goal & Time Budget"
            subtitle="The recommendation engine prioritizes milestones based on these target variables"
          />
          <CardBody className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-textPrimary mb-1.5">
                  Target Career Role
                </label>
                <select
                  value={targetCareerId}
                  onChange={(e) => setTargetCareerId(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                >
                  <option value="">Select a Target Career...</option>
                  {careers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.domain})
                    </option>
                  ))}
                </select>
                <p className="text-2xs text-textSecondary mt-1">
                  Changing your target updates all readiness calculations and project suggestions.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textPrimary mb-1.5">
                  Weekly Learning Availability
                </label>
                <select
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                >
                  <option value={8}>8 hours / week (Light / Casual)</option>
                  <option value={10}>10 hours / week (Recommended standard)</option>
                  <option value={14}>14 hours / week (Intensive)</option>
                  <option value={20}>20 hours / week (Full-time student prep)</option>
                </select>
                <p className="text-2xs text-textSecondary mt-1">
                  Directly modulates the timeline estimate in your prerequisite roadmap.
                </p>
              </div>
            </div>

            {/* Technical Interests */}
            <div>
              <label className="block text-xs font-semibold text-textPrimary mb-1.5">
                Stated Technical Interests
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
                  placeholder="e.g. Distributed Systems, LLM Fine-Tuning, WebRTC"
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddInterest}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Topic
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {interests.length === 0 ? (
                  <span className="text-xs text-textSecondary italic">No specific interests added yet.</span>
                ) : (
                  interests.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-medium border border-brand-500/20"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => handleRemoveInterest(item)}
                        className="text-brand-500 hover:text-brand-800 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </CardBody>
          <CardFooter className="flex justify-end p-4 bg-slate-50/50">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={saving}
              icon={<Save className="w-3.5 h-3.5" />}
            >
              Save Profile Preferences
            </Button>
          </CardFooter>
        </Card>
      </form>

      {/* Data Privacy & Purge Card */}
      <Card className="border-red-200">
        <CardHeader
          title="Privacy Compliance & Resume Purge"
          subtitle="GDPR & Student Privacy protection controls"
        />
        <CardBody className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-red-50/70 border border-red-100 flex items-start gap-3 text-xs text-red-900 leading-relaxed">
            <ShieldAlert className="w-4.5 h-4.5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Student Data Minimization Standard: </span>
              In adherence to ethical AI principles, raw PDF documents and parsed entities can be expunged from the SQLite storage layer at your request. Your skill proficiencies and roadmap achievements will remain intact.
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <p className="text-xs font-semibold text-textPrimary">Purge All Resume Records</p>
              <p className="text-2xs text-textSecondary">Permanently deletes all parsed resumes from the server database.</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPurgeModalOpen(true)}
              isLoading={purging}
              className="text-red-600 border-red-200 hover:bg-red-50"
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Purge Stored Resume Records
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Accessible Confirm Modal for Resume Purge */}
      <ConfirmModal
        isOpen={isPurgeModalOpen}
        title="Purge All Resume Records?"
        message="Are you sure you want to delete all uploaded resume files and associated parsing data? This action will permanently remove parsed entities from storage and cannot be undone."
        confirmLabel="Purge Records"
        cancelLabel="Keep Files"
        variant="danger"
        loading={purging}
        onConfirm={handleConfirmPurgeAll}
        onCancel={() => setIsPurgeModalOpen(false)}
      />
    </div>
  );
};
