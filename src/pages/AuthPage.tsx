import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

type AuthTab = 'login' | 'register' | 'forgot' | 'admin';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as AuthTab) || 'login';
  const [tab, setTab] = useState<AuthTab>(
    ['login', 'register', 'forgot', 'admin'].includes(initialTab) ? initialTab : 'login'
  );

  const {
    user,
    demoMode,
    adminClaimRequired,
    loginParent,
    registerParent,
    loginDemoParent,
    claimAdmin,
    loginAdmin,
  } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState('');

  // Admin state
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await loginParent(loginEmail, loginPassword);
      showToast('success', 'Welcome back to ArtNest');
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    if (regPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!consentAccepted) {
      setErrorMsg('Please accept the Terms and Child Privacy Policy to continue.');
      return;
    }
    setBusy(true);
    try {
      await registerParent({
        fullName,
        email: regEmail,
        password: regPassword,
        consentAccepted,
      });
      showToast('success', 'Parent account created', 'Welcome to the ArtNest community!');
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoParent(profileId: string) {
    setErrorMsg('');
    setBusy(true);
    try {
      await loginDemoParent(profileId);
      showToast('success', 'Signed into Demo Mode');
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestResetCode(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await apiRequest<{ message: string; demoResetCode?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email: forgotEmail }),
        }
      );
      setCodeSent(true);
      if (res.demoResetCode) setDemoCodeHint(res.demoResetCode);
      showToast('info', 'Verification code ready', res.message);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start password reset.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email: forgotEmail,
          code: resetCode,
          newPassword,
        }),
      });
      showToast('success', 'Password updated', 'Sign in with your new password.');
      setTab('login');
      setLoginEmail(forgotEmail);
      setCodeSent(false);
      setResetCode('');
      setNewPassword('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAdminSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      if (adminClaimRequired) {
        if (adminPassword !== adminConfirmPassword) {
          setErrorMsg('Admin passwords do not match.');
          setBusy(false);
          return;
        }
        await claimAdmin(adminPassword);
        showToast('success', 'Administrator credentials claimed', 'Welcome to the Moderation Portal.');
      } else {
        await loginAdmin(adminPassword);
        showToast('success', 'Signed in as Administrator');
      }
      navigate('/admin');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <p className="text-xs font-semibold text-[#5B3FD9]">Parent & Steward Access</p>
        <h1 className="font-display text-3xl font-bold text-[#1C1926] mt-1">
          Welcome to ArtNest
        </h1>
        <p className="text-sm text-[#59536A] mt-2">
          Only parents and guardians hold accounts. Children never sign in directly.
        </p>
      </div>

      <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[#F4F0FA] rounded-xl">
          {(
            [
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
              { id: 'forgot', label: 'Reset' },
              { id: 'admin', label: 'Admin' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setErrorMsg('');
              }}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-[#1C1926] shadow-xs'
                  : 'text-[#59536A] hover:text-[#1C1926]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div role="alert" className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm rounded-xl px-4 py-3">
            {errorMsg}
          </div>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Parent Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="parent@example.com"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-sm font-medium text-[#1C1926]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setTab('forgot')}
                  className="text-xs font-medium text-[#5B3FD9] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-11 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#59536A] hover:text-[#1C1926]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 px-4 min-h-[46px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl transition-colors disabled:opacity-60"
            >
              {busy ? 'Signing In...' : 'Sign In as Parent'}
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Parent Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Jordan Rivera"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="jordan@example.com"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-pass" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Password (8+ chars)
                </label>
                <div className="relative">
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#59536A]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 text-xs text-[#59536A] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 rounded border-[#D7D0E6] text-[#5B3FD9] focus:ring-[#5B3FD9]"
              />
              <span>
                I confirm I am a parent or legal guardian, consent to the ArtNest Terms and Child Privacy Policy, and agree never to post a child’s full legal name, school, or home location.
              </span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[46px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl transition-colors disabled:opacity-60"
            >
              <UserPlus className="w-4 h-4" />
              <span>{busy ? 'Creating Account...' : 'Create Parent Account'}</span>
            </button>
          </form>
        )}

        {tab === 'forgot' && (
          <div className="space-y-4">
            {!codeSent ? (
              <form onSubmit={handleRequestResetCode} className="space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                    Registered Parent Email
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 px-4 min-h-[46px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl"
                >
                  {busy ? 'Generating Code...' : 'Send Recovery Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                {demoCodeHint && (
                  <p className="text-xs bg-[#EFF8F4] border border-[#D4ECE0] text-[#226B4F] rounded-xl px-3.5 py-2.5">
                    Demo Mode Verification Code: <strong className="font-mono">{demoCodeHint}</strong>
                  </p>
                )}
                <div>
                  <label htmlFor="reset-code" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="reset-code"
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="reset-newpass" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                    New Password (8+ chars)
                  </label>
                  <input
                    id="reset-newpass"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 px-4 min-h-[46px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl"
                >
                  {busy ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        )}

        {tab === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div className="bg-[#F4F0FA] border border-[#DFD6F7] rounded-xl p-4 flex items-start gap-3 text-xs text-[#4930B8]">
              <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {adminClaimRequired
                  ? 'First-run Moderation Setup: Choose an administrator password to claim the ArtNest Admin Portal. Public registration can never grant admin access.'
                  : 'Enter your administrator passcode to open artwork moderation, user management, and safety reports.'}
              </span>
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                {adminClaimRequired ? 'Create Administrator Password (8+ chars)' : 'Administrator Passcode'}
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={adminClaimRequired ? 8 : 1}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-11 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#59536A]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {adminClaimRequired && (
              <div>
                <label htmlFor="admin-pass-confirm" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Confirm Administrator Password
                </label>
                <input
                  id="admin-pass-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={adminConfirmPassword}
                  onChange={(e) => setAdminConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[46px] text-sm font-semibold text-white bg-[#1C1926] hover:bg-[#2F2A3F] rounded-xl transition-colors disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {busy
                  ? 'Verifying...'
                  : adminClaimRequired
                    ? 'Claim Admin Portal & Sign In'
                    : 'Sign In to Admin Portal'}
              </span>
            </button>
          </form>
        )}

        {demoMode && tab !== 'admin' && (
          <div className="pt-4 border-t border-[#E6E2EE] space-y-3">
            <p className="text-xs font-semibold text-[#59536A]">
              Demo Mode Quick Parent Sign-In (Sample Community Accounts)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemoParent('parent-maya')}
                className="px-3.5 py-2.5 min-h-[42px] text-xs font-semibold text-[#5B3FD9] bg-[#F4F0FA] hover:bg-[#EAE3F7] rounded-xl text-left transition-colors"
              >
                Demo Parent: Maya Lin
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemoParent('parent-daniel')}
                className="px-3.5 py-2.5 min-h-[42px] text-xs font-semibold text-[#226B4F] bg-[#EFF8F4] hover:bg-[#DEF2E8] rounded-xl text-left transition-colors"
              >
                Demo Parent: Daniel Park
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
