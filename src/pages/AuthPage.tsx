import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { CustomerUser, useApp } from '../context/AppContext';
import { CRM_PRODUCTS } from '../data/content';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isCustomerLoggedIn, setCustomerSession } = useApp();

  const redirectPath = searchParams.get('redirect') || '/profile';
  const reason = searchParams.get('reason');

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [crmId, setCrmId] = useState(CRM_PRODUCTS[0].id);
  const [otp, setOtp] = useState('');
  const [isRegistered, setIsRegistered] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (isCustomerLoggedIn) {
      navigate(redirectPath, { replace: true });
    }
  }, [isCustomerLoggedIn, navigate, redirectPath]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid Email ID for OTP verification.');
      return;
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<{
        sent: boolean;
        isRegistered: boolean;
        message: string;
      }>('/api/auth/otp/request', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email: email.trim() }),
      });

      setIsRegistered(res.isRegistered);
      setInfoMessage(res.message);
      setStep('otp');
      setResendCooldown(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otp.trim().length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    if (!isRegistered && !/^\d{10}$/.test(phone.trim())) {
      setError('A 10-digit mobile number is required to complete your registration.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<{
        accessToken: string;
        refreshToken?: string;
        user: CustomerUser;
      }>('/api/auth/otp/verify', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
          businessName: businessName.trim() || undefined,
          crmId,
        }),
      });

      setCustomerSession(res.accessToken, res.refreshToken, res.user);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const reasonBanner =
    reason === 'checkout'
      ? 'Sign in or register with your Email OTP to complete your plan purchase.'
      : reason === 'inquire'
      ? 'Sign in or register with your Email OTP to submit a plan inquiry or demo request.'
      : null;

  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-[#F3EEFF] via-[#FAF8FF] to-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg">
        <div className="rounded-[24px] border border-[#DDD6FE] bg-white p-7 sm:p-9 shadow-[0_24px_60px_-18px_rgba(76,29,149,0.18)]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] px-3 py-1 text-xs font-bold text-[#5B21B6]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Email OTP Verification
            </span>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs font-semibold text-[#64748B] hover:text-[#1E1B4B] underline underline-offset-2"
            >
              Skip for now
            </button>
          </div>

          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
            {step === 'details' ? 'Sign In or Register' : 'Verify Your Email'}
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            {step === 'details'
              ? 'Verify your Email ID via OTP and provide your mobile number to access plans, inquiries, and your workspace.'
              : `Enter the 6-digit OTP sent to ${email}.`}
          </p>

          {reasonBanner && (
            <div className="mt-4 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-4 py-3 text-xs font-semibold text-[#5B21B6]">
              {reasonBanner}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          {step === 'details' ? (
            <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                  Email ID <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-3 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                    Business Name
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Company / Brand"
                      className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-3 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                  Primary CRM Interest
                </label>
                <select
                  value={crmId}
                  onChange={(e) => setCrmId(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD6FE] px-3.5 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none bg-white"
                >
                  {CRM_PRODUCTS.map((crm) => (
                    <option key={crm.id} value={crm.id}>
                      {crm.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition"
              >
                <span>{loading ? 'Sending OTP...' : 'Send Email OTP'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                  6-Digit Verification OTP
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-base font-bold tracking-[0.3em] text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              </div>

              {!isRegistered && !phone && (
                <div>
                  <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#DDD6FE] px-4 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition"
              >
                <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('details');
                    setOtp('');
                    setError('');
                  }}
                  className="font-semibold text-[#5B21B6] hover:underline"
                >
                  Change Email / Details
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || loading}
                  onClick={handleRequestOtp}
                  className="font-semibold text-[#475569] hover:text-[#1E1B4B] disabled:opacity-50"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
