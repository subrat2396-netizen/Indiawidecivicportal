import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { ideaService } from '@/services/ideaService';
import { uploadMedia } from '@/services/apiClient';
import { IdeaCategory, IdeaType, SimilarIdeaMatch } from '@/types/idea';
import { Button } from '@/components/common/Button';
import {
  Lightbulb,
  Building2,
  Sparkles,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Upload,
  X,
  ThumbsUp,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const SuggestImprovementPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { currentCity, setCityModalOpen } = useCity();
  const navigate = useNavigate();

  // Mode: Improvement Idea vs Government Resource Reuse
  const [ideaType, setIdeaType] = useState<IdeaType>('improvement');

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('transport_mobility');
  const [locality, setLocality] = useState(currentCity.localities[0]?.name || '');
  const [address, setAddress] = useState('');
  const [problemAddressed, setProblemAddressed] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [expectedBenefits, setExpectedBenefits] = useState('');
  const [estimatedPeopleBenefited, setEstimatedPeopleBenefited] = useState<number>(100);
  const [isAuthorAnonymous, setIsAuthorAnonymous] = useState(false);

  // Government Resource Reuse Fields
  const [resourceName, setResourceName] = useState('');
  const [resourceType, setResourceType] = useState('building');
  const [currentCondition, setCurrentCondition] = useState('underutilized');
  const [appearsUnused, setAppearsUnused] = useState(true);
  const [currentApparentUse, setCurrentApparentUse] = useState('');
  const [proposedAlternativeUse, setProposedAlternativeUse] = useState('');
  const [resourceCommunityBenefit, setResourceCommunityBenefit] = useState('');

  // Media
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Similar Idea Detection State
  const [similarIdeas, setSimilarIdeas] = useState<SimilarIdeaMatch[]>([]);
  const [showSimilarModal, setShowSimilarModal] = useState(false);
  const [isCheckingSimilar, setIsCheckingSimilar] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    setIsUploadingPhoto(true);
    try {
      const url = await uploadMedia(file);
      setUploadedPhotos((prev) => [...prev, url]);
    } catch (err: any) {
      setError(err?.message || 'Failed to upload photo');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const performSimilarCheck = async (): Promise<boolean> => {
    if (!title || title.length < 5) return false;
    setIsCheckingSimilar(true);
    try {
      const res = await ideaService.checkSimilar({
        title,
        description,
        category,
        cityId: currentCity.id,
        locality,
      });

      if (res.data && res.data.length > 0) {
        setSimilarIdeas(res.data);
        setShowSimilarModal(true);
        return true; // Similar ideas exist
      }
    } catch (e) {
      console.warn('Similar idea check failed', e);
    } finally {
      setIsCheckingSimilar(false);
    }
    return false;
  };

  const handleSubmit = async (e: React.FormEvent, skipSimilarCheck = false) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated) {
      setError('Please log in or register to submit an improvement idea.');
      return;
    }

    // Run similar idea detection on first submit click
    if (!skipSimilarCheck && similarIdeas.length === 0) {
      const foundSimilar = await performSimilarCheck();
      if (foundSimilar) return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        title,
        description,
        category,
        ideaType,
        cityId: currentCity.id,
        state: currentCity.state,
        district: currentCity.district,
        locality,
        address: address || undefined,
        problemAddressed: problemAddressed || undefined,
        proposedSolution: proposedSolution || undefined,
        expectedBenefits: expectedBenefits || undefined,
        estimatedPeopleBenefited,
        isAuthorAnonymous,
        mediaUrls: uploadedPhotos,
      };

      if (ideaType === 'resource_reuse') {
        payload.resourceDetails = {
          resourceName,
          resourceType,
          currentCondition,
          appearsUnused,
          currentApparentUse: currentApparentUse || undefined,
          proposedAlternativeUse: proposedAlternativeUse || proposedSolution || title,
          expectedCommunityBenefit: resourceCommunityBenefit || expectedBenefits || description,
        };
      }

      const res = await ideaService.createIdea(payload);
      navigate(`/ideas/${res.data.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit idea. Please check the inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 w-full min-w-0">
      {/* Title Header with City Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800 w-full min-w-0">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
            Public Participation & Ideas
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5 break-words">
            Suggest a Community Improvement
          </h1>
        </div>

        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 flex items-center gap-2 text-xs shrink-0">
          <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
          <div className="truncate">
            <span className="text-slate-500">Proposing in:</span>{' '}
            <strong className="text-slate-900 dark:text-white">{currentCity.name}</strong>
          </div>
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="text-[11px] text-amber-600 hover:underline font-semibold ml-1 shrink-0"
          >
            Change
          </button>
        </div>
      </div>

      {/* Mode Selector: Improvement Idea vs Public Resource Reuse */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
        <div
          onClick={() => {
            setIdeaType('improvement');
            if (category === 'resource_reuse') setCategory('transport_mobility');
          }}
          className={cn(
            'p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3',
            ideaType === 'improvement'
              ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-sm'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
          )}
        >
          <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Suggest a Community Upgrade
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              Propose new cycle lanes, solar street lights, public parks, footpaths, or accessibility ramps.
            </p>
          </div>
        </div>

        <div
          onClick={() => {
            setIdeaType('resource_reuse');
            setCategory('resource_reuse');
          }}
          className={cn(
            'p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3',
            ideaType === 'resource_reuse'
              ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-sm'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
          )}
        >
          <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Suggest Government Resource Reuse
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                High Impact
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              Identify unused public buildings, vacant municipal land, or idle equipment for community benefit.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={(e) => handleSubmit(e, false)} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6 text-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            {ideaType === 'resource_reuse' ? 'Public Resource Reuse Proposal' : 'Community Improvement Details'}
          </h2>
          <p className="text-slate-500 text-xs">
            Share practical solutions and community benefits. Authorized officials and municipal engineers review submitted proposals.
          </p>
        </div>

        {/* Title */}
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Idea Title *
          </label>
          <input
            type="text"
            required
            placeholder={
              ideaType === 'resource_reuse'
                ? 'e.g. Convert Unused Municipal Dispensary into Digital Study Centre'
                : 'e.g. Dedicated Protected Cycle Corridor along 100 Feet Road'
            }
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 text-sm text-slate-900 dark:text-white font-medium"
          />
        </div>

        {/* Category & Locality */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as IdeaCategory)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 text-xs text-slate-900 dark:text-white font-medium"
            >
              <option value="transport_mobility">Transport & Mobility (Cycle lanes, pedestrian safety)</option>
              <option value="clean_energy">Clean Energy (Solar on public buildings, EV charging)</option>
              <option value="waste_reduction">Waste Reduction (Composting, community recycling)</option>
              <option value="accessibility">Accessibility & Inclusivity (Footpath ramps, tactile tiles)</option>
              <option value="parks_public_spaces">Parks & Public Spaces (Community gardens, benches)</option>
              <option value="public_safety">Public Safety (Better lighting, safe school zones)</option>
              <option value="resource_reuse">Government Resource Reuse (Vacant buildings, idle equipment)</option>
              <option value="other">Other Community Ideas</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Locality / Neighborhood Area *
            </label>
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 text-xs text-slate-900 dark:text-white font-medium"
            >
              {currentCity.localities?.map((loc) => (
                <option key={loc.name} value={loc.name}>
                  {loc.name} (Pincode {loc.pincode})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Exact Location */}
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Specific Street Address or Landmark (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Near Community Health Center, 2nd Cross Junction"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 text-xs text-slate-900 dark:text-white"
          />
        </div>

        {/* GOVERNMENT RESOURCE REUSE SPECIFIC FIELDS */}
        {ideaType === 'resource_reuse' && (
          <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/60 space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wide">
                Public Asset Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Resource Name or Identifier *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Old Jal Sansthan pump house or CPWD staff quarters"
                  value={resourceName}
                  onChange={(e) => setResourceName(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Resource Type *
                </label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                >
                  <option value="building">Public Building / Office</option>
                  <option value="vacant_land">Vacant Municipal Land</option>
                  <option value="equipment">Public Equipment / Benches / Machinery</option>
                  <option value="public_facility">Public Facility / Community Shed</option>
                  <option value="infrastructure">Disused Infrastructure (Flyover underpass, water tower)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Visible Condition *
                </label>
                <select
                  value={currentCondition}
                  onChange={(e) => setCurrentCondition(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                >
                  <option value="underutilized">Underutilized (Used rarely or partially)</option>
                  <option value="abandoned">Appears Abandoned / Locked</option>
                  <option value="dilapidated">Needs Structural Repair</option>
                  <option value="partially_functional">Partially Functional</option>
                  <option value="needs_repair">Intact but Needs Maintenance</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Proposed Alternative Community Use *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free public reading room / Senior citizen daycare center"
                  value={proposedAlternativeUse}
                  onChange={(e) => setProposedAlternativeUse(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="text-[11px] text-indigo-900 dark:text-indigo-300 bg-indigo-100/60 dark:bg-indigo-900/30 p-2.5 rounded-lg flex items-start gap-2">
              <HelpCircle className="w-4 h-4 shrink-0 text-indigo-600 mt-0.5" />
              <span>
                <strong>Verification Notice:</strong> Asset ownership, encumbrances, and feasibility will be verified by authorized municipal officials before any repurposing decision.
              </span>
            </div>
          </div>
        )}

        {/* Detailed Description */}
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Detailed Description of the Idea *
          </label>
          <textarea
            required
            rows={4}
            placeholder="Explain the background, how it will function, and why this improvement is needed..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 text-xs text-slate-900 dark:text-white leading-relaxed"
          />
        </div>

        {/* Problem Addressed & Proposed Solution */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Problem or Opportunity Being Addressed
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Lack of safe pedestrian space causing accidents during evening rush..."
              value={problemAddressed}
              onChange={(e) => setProblemAddressed(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Proposed Solution
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Install bollard-protected pathway and pedestrian crossing light..."
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Expected Benefits & Estimated Impact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Expected Community Benefits
            </label>
            <input
              type="text"
              placeholder="e.g. Reduces road accidents, promotes clean mobility, cooler street"
              value={expectedBenefits}
              onChange={(e) => setExpectedBenefits(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Estimated Citizens Benefited
            </label>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400" />
              <input
                type="number"
                min={1}
                max={500000}
                value={estimatedPeopleBenefited}
                onChange={(e) => setEstimatedPeopleBenefited(parseInt(e.target.value) || 10)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Supporting Photos Upload */}
        <div className="space-y-3 pt-2">
          <label className="block font-semibold text-slate-700 dark:text-slate-300">
            Supporting Photographs (Optional)
          </label>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition-colors border border-slate-300 dark:border-slate-700">
              <Upload className="w-4 h-4 text-amber-600" />
              <span>{isUploadingPhoto ? 'Uploading...' : 'Upload Site Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={isUploadingPhoto}
                className="hidden"
              />
            </label>
            <span className="text-slate-400 text-[11px]">
              Upload photos of the site, asset, or sample improvement concept.
            </span>
          </div>

          {uploadedPhotos.length > 0 && (
            <div className="flex items-center gap-3 flex-wrap pt-2">
              {uploadedPhotos.map((url, i) => (
                <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group">
                  <img src={url} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/80 text-white hover:bg-rose-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Anonymous Submitter Option */}
        <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="anon"
            checked={isAuthorAnonymous}
            onChange={(e) => setIsAuthorAnonymous(e.target.checked)}
            className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
          />
          <label htmlFor="anon" className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            Display my name as anonymous ("Concerned Citizen") on the public ideas feed.
          </label>
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={performSimilarCheck}
            disabled={isCheckingSimilar || title.length < 5}
            className="text-amber-600 dark:text-amber-400 hover:underline font-semibold text-xs flex items-center gap-1 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isCheckingSimilar ? 'Checking area ideas...' : 'Check for Similar Existing Ideas'}</span>
          </button>

          <div className="flex items-center gap-2">
            <Link to="/ideas">
              <Button type="button" variant="outline" size="sm">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmitting}
              className="bg-amber-600 hover:bg-amber-500 text-white font-semibold shadow-md"
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              {isSubmitting ? 'Submitting Idea...' : 'Submit Improvement Proposal'}
            </Button>
          </div>
        </div>
      </form>

      {/* SIMILAR IDEAS MODAL (Part 11.B) */}
      {showSimilarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Similar Community Proposals Found
                </h3>
              </div>
              <button
                onClick={() => setShowSimilarModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Other citizens in {currentCity.name} have suggested similar ideas. Supporting an existing proposal with an upvote helps bring it to the attention of municipal planners faster:
            </p>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {similarIdeas.map((match) => (
                <div
                  key={match.idea.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-900 dark:text-white block">
                      {match.idea.title}
                    </span>
                    <p className="text-slate-500 line-clamp-2">{match.idea.description}</p>
                    <div className="flex items-center gap-2 text-[10px] text-amber-600 dark:text-amber-400">
                      <span>{match.reasons.join(' • ')}</span>
                    </div>
                  </div>

                  <a
                    href={`/ideas/${match.idea.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 p-2 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 hover:bg-amber-200 font-semibold text-[11px] flex items-center gap-1"
                  >
                    View <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                You can still submit if your proposal is distinct.
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowSimilarModal(false)}
                >
                  Review My Inputs
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  className="bg-amber-600 hover:bg-amber-500 text-white font-semibold"
                  onClick={(e) => {
                    setShowSimilarModal(false);
                    handleSubmit(e, true);
                  }}
                >
                  Continue & Submit My Idea
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
