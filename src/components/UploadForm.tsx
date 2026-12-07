import { useRef, useState } from 'react';
import { ImagePlus, ShieldCheck, Upload, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useToast } from '../context/ToastContext';
import type { ArtworkCategory, ArtworkItem, ChildProfile } from '../types/artnest';

interface UploadFormProps {
  childrenList: ChildProfile[];
  initialChildId?: string;
  initialCategory?: ArtworkCategory;
  onSubmitted: (artwork: ArtworkItem) => void;
}

const CATEGORIES: ArtworkCategory[] = ['Drawing', 'Painting', 'Craft', 'Paper Art', 'Digital Art', 'Other'];
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function UploadForm({
  childrenList,
  initialChildId,
  initialCategory,
  onSubmitted,
}: UploadFormProps) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [childId, setChildId] = useState(initialChildId || childrenList[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ArtworkCategory>(initialCategory || 'Painting');
  const [inspiration, setInspiration] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedChild = childrenList.find((c) => c.id === childId) || childrenList[0];

  function handleFileChange(file: File | undefined) {
    setErrorMsg('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMsg('Please choose a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrorMsg('Image exceeds the 5 MB limit. Please select a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedChild) {
      setErrorMsg('Please select a child profile first.');
      return;
    }
    if (title.trim().length < 2) {
      setErrorMsg('Please enter an artwork title (at least 2 characters).');
      return;
    }
    if (description.trim().length < 5) {
      setErrorMsg('Please share a brief description of the artwork (at least 5 characters).');
      return;
    }
    if (!imageDataUrl) {
      setErrorMsg('Please upload an artwork photo before submitting.');
      return;
    }

    setSubmitting(true);
    setProgress(28);
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev < 88 ? prev + 15 : prev));
    }, 120);

    try {
      const res = await apiRequest<{ artwork: ArtworkItem }>('/api/artworks', {
        method: 'POST',
        body: JSON.stringify({
          childId: selectedChild.id,
          title: title.trim(),
          description: description.trim(),
          category,
          inspiration: inspiration.trim(),
          imageDataUrl,
        }),
      });
      window.clearInterval(timer);
      setProgress(100);
      showToast(
        'success',
        'Submitted for moderation',
        `"${res.artwork.title}" is now pending moderator approval.`
      );
      onSubmitted(res.artwork);
    } catch (err) {
      window.clearInterval(timer);
      setProgress(0);
      const message = err instanceof Error ? err.message : 'Upload failed. Please try again.';
      setErrorMsg(message);
      showToast('error', 'Upload failed', message);
    } finally {
      setSubmitting(false);
    }
  }

  if (childrenList.length === 0) {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-2xl p-8 text-center space-y-4">
        <h3 className="font-display text-xl font-semibold text-[#1C1926]">
          Create a Private Child Profile First
        </h3>
        <p className="text-sm text-[#59536A] max-w-md mx-auto leading-relaxed">
          To protect children’s privacy, every artwork is linked to a parent-managed child pseudonym and age group.
        </p>
        <Link
          to="/profile"
          className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl"
        >
          Add Child Profile
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E6E2EE] rounded-2xl p-6 sm:p-8 space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm rounded-xl px-4 py-3"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="upload-child" className="block text-sm font-medium text-[#1C1926] mb-1.5">
            Child Artist Profile
          </label>
          <select
            id="upload-child"
            value={selectedChild?.id || ''}
            onChange={(e) => setChildId(e.target.value)}
            className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
          >
            {childrenList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.displayName} ({c.ageGroup})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1C1926] mb-1.5">
            Age Group (Derived Automatically)
          </label>
          <div className="px-3.5 py-2.5 min-h-[44px] flex items-center text-sm bg-[#F4F0FA] border border-[#E6E2EE] rounded-xl text-[#4930B8] font-medium">
            {selectedChild?.ageGroup || 'Select a child profile'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="upload-title" className="block text-sm font-medium text-[#1C1926] mb-1.5">
            Artwork Title
          </label>
          <input
            id="upload-title"
            type="text"
            required
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Sunset Origami Village"
            className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
          />
        </div>

        <div>
          <label htmlFor="upload-category" className="block text-sm font-medium text-[#1C1926] mb-1.5">
            Artwork Category
          </label>
          <select
            id="upload-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ArtworkCategory)}
            className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="upload-description" className="block text-sm font-medium text-[#1C1926] mb-1.5">
          Story & Materials Used
        </label>
        <textarea
          id="upload-description"
          required
          rows={3}
          maxLength={800}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the materials, creative process, or favorite moment while making this piece..."
          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
        />
      </div>

      <div>
        <label htmlFor="upload-inspiration" className="block text-sm font-medium text-[#1C1926] mb-1.5">
          Creative Inspiration (Optional)
        </label>
        <input
          id="upload-inspiration"
          type="text"
          maxLength={240}
          value={inspiration}
          onChange={(e) => setInspiration(e.target.value)}
          placeholder="e.g., Library storybook, backyard garden walk, rainy afternoon craft"
          className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
        />
      </div>

      <div>
        <span className="block text-sm font-medium text-[#1C1926] mb-1.5">
          Artwork Image (JPG, PNG, or WebP · Max 5 MB)
        </span>

        {!imageDataUrl ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files?.[0]);
            }}
            className="border-2 border-dashed border-[#D7D0E6] rounded-2xl p-8 text-center bg-[#FAF9F7] hover:bg-[#F4F0FA]/50 transition-colors"
          >
            <ImagePlus className="w-8 h-8 text-[#5B3FD9] mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm font-medium text-[#1C1926]">
              Drag and drop an artwork photo here, or select a file
            </p>
            <p className="text-xs text-[#59536A] mt-1">
              Avoid including visible school uniforms, street signs, or full legal names in the photo.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-[#5B3FD9] bg-white border border-[#E6E2EE] rounded-xl hover:bg-[#F4F0FA]"
            >
              Choose Image File
            </button>
          </div>
        ) : (
          <div className="border border-[#E6E2EE] rounded-2xl p-4 bg-[#FAF9F7] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#1C1926] truncate">{fileName}</span>
              <button
                type="button"
                onClick={() => {
                  setImageDataUrl('');
                  setFileName('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
            <div className="aspect-[4/3] max-h-72 rounded-xl overflow-hidden bg-white border border-[#E6E2EE] mx-auto">
              <img
                src={imageDataUrl}
                alt="Preview of uploaded child artwork"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}
      </div>

      {submitting && (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex items-center justify-between text-xs font-medium text-[#59536A]">
            <span>Uploading artwork securely...</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#EFEAFD] overflow-hidden">
            <div
              className="h-full bg-[#5B3FD9] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="bg-[#EFF8F4] border border-[#D4ECE0] rounded-xl p-4 flex items-start gap-3 text-xs text-[#226B4F]">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          New submissions start as <strong>Pending Review</strong>. Only moderator-approved artwork appears in the public gallery.
        </span>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl transition-colors disabled:opacity-60"
        >
          <Upload className="w-4 h-4" />
          <span>{submitting ? 'Submitting...' : 'Submit for Approval'}</span>
        </button>
      </div>
    </form>
  );
}
