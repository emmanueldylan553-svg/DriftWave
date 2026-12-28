import React, { useEffect, useState } from 'react';
import {
  confirmPasswordReset,
  getMultiFactorResolver,
  GoogleAuthProvider,
  MultiFactorError,
  MultiFactorResolver,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  TotpMultiFactorGenerator,
  User,
  verifyPasswordResetCode,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import { BrandLogo } from '../BrandLogo';

export type AuthScreenView = 'signin' | 'forgot' | 'reset' | 'two-factor';

interface AdminAuthScreensProps {
  view: AuthScreenView;
  onChangeView: (view: AuthScreenView) => void;
  onBackToSite: () => void;
  currentUser: User | null;
  authChecked: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  onRefreshAdminStatus: () => Promise<void>;
}

function formatAuthError(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Unable to complete sign-in. Please try again.';
  }
  const code = 'code' in error ? String((error as { code?: string }).code) : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method). You can sign in with Google now or enable Email/Password there.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'That reset code is invalid or expired. Request a new password reset email.';
    case 'auth/weak-password':
      return 'Choose a stronger password (at least 6 characters).';
    case 'auth/invalid-verification-code':
      return 'The verification code did not match. Check your authenticator or SMS and try again.';
    default:
      return error instanceof Error ? error.message : 'Sign-in failed. Please try again.';
  }
}

export function AdminAuthScreens({
  view,
  onChangeView,
  onBackToSite,
  currentUser,
  authChecked,
  isAdmin,
  adminCheckLoading,
  onRefreshAdminStatus,
}: AdminAuthScreensProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Password reset state
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [verifiedResetEmail, setVerifiedResetEmail] = useState<string | null>(null);

  // Two-factor resolver state
  const [mfaResolver, setMfaResolver] = useState<MultiFactorResolver | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [smsVerificationId, setSmsVerificationId] = useState<string | null>(null);
  const [selectedFactorIndex, setSelectedFactorIndex] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oobCode = params.get('oobCode');
    const mode = params.get('mode');
    if (oobCode && (mode === 'resetPassword' || view === 'reset')) {
      setResetCode(oobCode);
      onChangeView('reset');
      verifyPasswordResetCode(auth, oobCode)
        .then((resolvedEmail) => {
          setVerifiedResetEmail(resolvedEmail);
          setErrorMsg(null);
        })
        .catch((err) => {
          setErrorMsg(formatAuthError(err));
        });
    }
  }, [view, onChangeView]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/multi-factor-auth-required') {
        const resolver = getMultiFactorResolver(auth, err as MultiFactorError);
        setMfaResolver(resolver);
        setSelectedFactorIndex(0);
        setSmsVerificationId(null);
        setMfaCode('');
        onChangeView('two-factor');
      } else {
        setErrorMsg(formatAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/multi-factor-auth-required') {
        const resolver = getMultiFactorResolver(auth, err as MultiFactorError);
        setMfaResolver(resolver);
        setSelectedFactorIndex(0);
        setSmsVerificationId(null);
        setMfaCode('');
        onChangeView('two-factor');
      } else {
        setErrorMsg(formatAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const basePath = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
      await sendPasswordResetEmail(auth, email.trim(), {
        url: `${window.location.origin}${basePath}/admin/reset-password`,
      });
      setInfoMsg(
        `Password reset instructions sent to ${email.trim()}. Follow the link in your email to set a new password.`
      );
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await verifyPasswordResetCode(auth, resetCode.trim());
      await confirmPasswordReset(auth, resetCode.trim(), newPassword);
      setInfoMsg('Your password has been updated. Sign in with your new password.');
      setPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onChangeView('signin');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSendSmsChallenge = async () => {
    if (!mfaResolver) return;
    const hint = mfaResolver.hints[selectedFactorIndex];
    if (!hint || hint.factorId !== PhoneMultiFactorGenerator.FACTOR_ID) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const recaptcha = new RecaptchaVerifier(auth, 'mfa-recaptcha-container', {
        size: 'invisible',
      });
      const phoneAuthProvider = new PhoneAuthProvider(auth);
      const verificationId = await phoneAuthProvider.verifyPhoneNumber(
        { multiFactorHint: hint, session: mfaResolver.session },
        recaptcha
      );
      setSmsVerificationId(verificationId);
      setInfoMsg('Verification code sent by SMS.');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaResolver) return;
    const hint = mfaResolver.hints[selectedFactorIndex];
    if (!hint) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      if (hint.factorId === TotpMultiFactorGenerator.FACTOR_ID) {
        const assertion = TotpMultiFactorGenerator.assertionForSignIn(
          hint.uid,
          mfaCode.trim()
        );
        await mfaResolver.resolveSignIn(assertion);
      } else if (hint.factorId === PhoneMultiFactorGenerator.FACTOR_ID) {
        if (!smsVerificationId) {
          setErrorMsg('Send the SMS code first before verifying.');
          setLoading(false);
          return;
        }
        const cred = PhoneAuthProvider.credential(smsVerificationId, mfaCode.trim());
        const assertion = PhoneMultiFactorGenerator.assertion(cred);
        await mfaResolver.resolveSignIn(assertion);
      }
      setMfaResolver(null);
      setMfaCode('');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await sendEmailVerification(currentUser);
      setInfoMsg(`Verification email sent to ${currentUser.email}.`);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReloadUser = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      await currentUser.reload();
      await onRefreshAdminStatus();
    } finally {
      setLoading(false);
    }
  };

  // Signed-in non-admin or unverified block screen
  if (authChecked && currentUser && !adminCheckLoading && !isAdmin) {
    const needsVerification = !currentUser.emailVerified;

    return (
      <div className="min-h-screen bg-[#FFFBEB] flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-md w-full mx-auto my-auto bg-white border border-[#E7E1D6] rounded-2xl p-8">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#E7E1D6]">
            <BrandLogo />
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A5A08]">
              Staff Portal
            </span>
          </div>

          <div className="pt-6 space-y-4">
            <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>

            <h1 className="font-display text-xl font-semibold tracking-tight text-[#1C1712]">
              {needsVerification
                ? 'Verify your staff email to continue'
                : 'Access restricted'}
            </h1>

            <p className="text-sm text-stone-600 leading-relaxed">
              {needsVerification ? (
                <>
                  You are signed in as <span className="font-semibold text-[#1C1712]">{currentUser.email}</span>,
                  but your email address is not verified yet. Verify your email before accessing the
                  lead pipeline.
                </>
              ) : (
                <>
                  The account <span className="font-semibold text-[#1C1712]">{currentUser.email}</span>{' '}
                  does not have the staff admin role required to view or manage quote requests.
                </>
              )}
            </p>

            {infoMsg && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                {infoMsg}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                {errorMsg}
              </div>
            )}

            <div className="pt-2 flex flex-col gap-2.5">
              {needsVerification && (
                <>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={loading}
                    className="w-full rounded-full bg-[#FAC114] text-[#1C1712] py-2.5 px-5 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors cursor-pointer"
                  >
                    Resend verification email
                  </button>
                  <button
                    type="button"
                    onClick={handleReloadUser}
                    disabled={loading}
                    className="w-full rounded-full border border-[#E7E1D6] bg-white text-[#1C1712] py-2.5 px-5 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
                  >
                    I have verified — check again
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="w-full rounded-full bg-[#1C1712] text-white py-2.5 px-5 text-sm font-semibold hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full text-center text-xs font-semibold text-stone-600 hover:text-[#1C1712] py-2 cursor-pointer"
              >
                Return to Drift Wave website
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFBEB] flex flex-col justify-between p-4 sm:p-8 text-[#1C1712]">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-[#1C1712] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Drift Wave site
        </button>

        <div className="bg-white border border-[#E7E1D6] rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#E7E1D6]">
            <BrandLogo />
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A5A08]">
              Staff Portal
            </span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900 leading-relaxed"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0 text-emerald-700 mt-0.5"
                aria-hidden="true"
              />
              <span>{infoMsg}</span>
            </div>
          )}

          {view === 'signin' && (
            <div className="pt-6 space-y-5">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                  Staff sign in
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Manage Drift Wave quote requests and installation pipeline.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-[#E7E1D6] bg-white px-5 py-3 text-sm font-semibold text-[#1C1712] hover:bg-[#FFFBEB] transition-colors cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4 text-[#9A5A08]" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#E7E1D6]" />
                <span className="shrink-0 mx-3 text-[11px] uppercase tracking-[0.2em] text-stone-500">
                  or email
                </span>
                <div className="flex-grow border-t border-[#E7E1D6]" />
              </div>

              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="staff-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                  >
                    Staff email
                  </label>
                  <input
                    id="staff-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@driftwave.jm"
                    className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="staff-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setInfoMsg(null);
                        onChangeView('forgot');
                      }}
                      className="text-xs font-semibold text-[#9A5A08] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="staff-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1712] text-white px-5 py-3 text-sm font-semibold hover:bg-stone-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      <span>Sign in with email</span>
                    </>
                  )}
                </button>
              </form>

              <div className="pt-3 border-t border-[#E7E1D6] flex items-center justify-between text-xs text-stone-600">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setInfoMsg(null);
                    onChangeView('reset');
                  }}
                  className="hover:text-[#1C1712] hover:underline cursor-pointer"
                >
                  Enter reset code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setInfoMsg(null);
                    onChangeView('two-factor');
                  }}
                  className="hover:text-[#1C1712] hover:underline cursor-pointer"
                >
                  Two-factor verification
                </button>
              </div>
            </div>
          )}

          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="pt-6 space-y-5">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                  Forgot password
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Enter your staff email address and we will send a password reset link.
                </p>
              </div>

              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  Staff email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@driftwave.jm"
                  className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FAC114] text-[#1C1712] px-5 py-3 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Mail className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Send reset link</span>
              </button>

              <div className="pt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onChangeView('signin')}
                  className="font-semibold text-stone-600 hover:text-[#1C1712] cursor-pointer"
                >
                  Back to sign in
                </button>
                <button
                  type="button"
                  onClick={() => onChangeView('reset')}
                  className="font-semibold text-[#9A5A08] hover:underline cursor-pointer"
                >
                  Already have a code?
                </button>
              </div>
            </form>
          )}

          {view === 'reset' && (
            <form onSubmit={handleConfirmReset} className="pt-6 space-y-4">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                  Reset password
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  {verifiedResetEmail
                    ? `Setting a new password for ${verifiedResetEmail}.`
                    : 'Paste the reset code from your email and choose a new password.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="reset-code"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  Reset code
                </label>
                <input
                  id="reset-code"
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Paste oobCode from email link"
                  className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  Confirm password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1712] text-white px-5 py-3 text-sm font-semibold hover:bg-stone-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Update password</span>
              </button>

              <div className="pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => onChangeView('signin')}
                  className="font-semibold text-stone-600 hover:text-[#1C1712] cursor-pointer"
                >
                  Back to sign in
                </button>
              </div>
            </form>
          )}

          {view === 'two-factor' && (
            <div className="pt-6 space-y-5">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                  Two-factor verification
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  {mfaResolver
                    ? 'Enter the 6-digit code from your enrolled second factor to complete sign-in.'
                    : 'Accounts with two-factor authentication enrolled will prompt here automatically after password or Google sign-in.'}
                </p>
              </div>

              {mfaResolver ? (
                <form onSubmit={handleVerifyTwoFactor} className="space-y-4">
                  {mfaResolver.hints.length > 1 && (
                    <div>
                      <label
                        htmlFor="mfa-factor-select"
                        className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                      >
                        Verification method
                      </label>
                      <select
                        id="mfa-factor-select"
                        value={selectedFactorIndex}
                        onChange={(e) => {
                          setSelectedFactorIndex(Number(e.target.value));
                          setSmsVerificationId(null);
                        }}
                        className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm bg-white"
                      >
                        {mfaResolver.hints.map((hint, idx) => (
                          <option key={hint.uid} value={idx}>
                            {hint.displayName || hint.factorId}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {mfaResolver.hints[selectedFactorIndex]?.factorId ===
                    PhoneMultiFactorGenerator.FACTOR_ID &&
                    !smsVerificationId && (
                      <button
                        type="button"
                        onClick={handleSendSmsChallenge}
                        disabled={loading}
                        className="w-full rounded-full border border-[#E7E1D6] bg-[#FFFBEB] text-[#1C1712] px-5 py-2.5 text-sm font-semibold hover:bg-[#FAC114]/25 cursor-pointer"
                      >
                        Send SMS code
                      </button>
                    )}

                  <div>
                    <label
                      htmlFor="mfa-code"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                    >
                      6-digit code
                    </label>
                    <input
                      id="mfa-code"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="123456"
                      className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm font-mono tracking-widest focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FAC114] text-[#1C1712] px-5 py-3 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors cursor-pointer"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    <span>Verify and sign in</span>
                  </button>
                </form>
              ) : (
                <div className="rounded-xl border border-[#E7E1D6] bg-[#FFFBEB] p-4 text-xs text-stone-700 space-y-2">
                  <p className="font-semibold text-[#1C1712]">No pending verification challenge</p>
                  <p>
                    Start by signing in with your email or Google account. Once authenticated,
                    admins can also enrol TOTP authenticator 2FA under Team & Security.
                  </p>
                </div>
              )}

              <div id="mfa-recaptcha-container" />

              <div className="pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMfaResolver(null);
                    onChangeView('signin');
                  }}
                  className="font-semibold text-stone-600 hover:text-[#1C1712] cursor-pointer"
                >
                  Back to sign in
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-stone-500 mt-8">
        Drift Wave Home Security · Private Staff Pipeline
      </p>
    </div>
  );
}
