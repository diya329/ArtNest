import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

type PolicyModalType = 'about' | 'contact' | 'privacy' | 'terms' | null;

export function Footer() {
  const [modal, setModal] = useState<PolicyModalType>(null);

  return (
    <>
      <footer className="bg-white border-t border-[#E6E2EE] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div>
              <Link to="/" className="font-display text-xl font-bold text-[#1C1926]">
                ArtNest
              </Link>
              <p className="text-sm text-[#59536A] mt-2 max-w-xs leading-relaxed">
                Every Little Artist Deserves to Shine. A parent-guided creative gallery and supportive family community.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#59536A]">
              <Link to="/gallery" className="hover:text-[#1C1926] transition-colors">
                Explore Gallery
              </Link>
              <Link to="/forum" className="hover:text-[#1C1926] transition-colors">
                Parent Forum
              </Link>
              <Link to="/auth" className="hover:text-[#1C1926] transition-colors">
                Parent Sign In
              </Link>
              <Link to="/admin" className="hover:text-[#1C1926] transition-colors">
                Moderation Portal
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#59536A] md:justify-end">
              <button type="button" onClick={() => setModal('about')} className="hover:text-[#1C1926]">
                About
              </button>
              <button type="button" onClick={() => setModal('contact')} className="hover:text-[#1C1926]">
                Contact
              </button>
              <button type="button" onClick={() => setModal('privacy')} className="hover:text-[#1C1926]">
                Privacy Policy
              </button>
              <button type="button" onClick={() => setModal('terms')} className="hover:text-[#1C1926]">
                Terms
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E6E2EE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#59536A]">
            <p>© 2026 ArtNest Community. Built for families and young creators.</p>
            <p>Parent-moderated showcase · Zero child accounts or direct messaging</p>
          </div>
        </div>
      </footer>

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1926]/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-lg w-full p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#1C1926] capitalize">
                {modal === 'privacy'
                  ? 'Child Privacy Policy'
                  : modal === 'terms'
                    ? 'Community Terms of Use'
                    : modal === 'contact'
                      ? 'Contact ArtNest Support'
                      : 'About ArtNest'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close modal"
                className="p-1.5 text-[#59536A] hover:text-[#1C1926] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 text-sm text-[#59536A] space-y-3 leading-relaxed">
              {modal === 'about' && (
                <>
                  <p>
                    ArtNest is a dedicated creative showcase and parent community portal designed to celebrate children’s artwork in a calm, supportive environment.
                  </p>
                  <p>
                    Parents curate private child profiles, submit artworks for moderation, and exchange encouragement and craft ideas with other parents.
                  </p>
                </>
              )}
              {modal === 'contact' && (
                <>
                  <p>
                    Have a moderation question, privacy concern, or feedback about ArtNest? Reach our safety and community team at{' '}
                    <span className="font-medium text-[#1C1926]">support@artnest.community</span>.
                  </p>
                  <p>
                    To report a specific artwork or discussion, use the Flag button directly on any gallery card or forum thread.
                  </p>
                </>
              )}
              {modal === 'privacy' && (
                <>
                  <p>
                    Children never hold independent login accounts, public profiles, or direct messaging access on ArtNest.
                  </p>
                  <p>
                    We never collect or display a child’s full legal name, exact date of birth, school name, or home address. Only parent-chosen pseudonyms and broad age groups appear alongside approved artwork.
                  </p>
                </>
              )}
              {modal === 'terms' && (
                <>
                  <p>
                    All artwork uploads must be submitted by an authorized parent or legal guardian and remain pending until approved by an ArtNest moderator.
                  </p>
                  <p>
                    Community discussions are strictly constructive, family-friendly, and subject to moderation review and safety reporting.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#5B3FD9] rounded-xl hover:bg-[#4930B8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
