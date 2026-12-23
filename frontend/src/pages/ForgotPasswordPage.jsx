import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, KeyRound, Lock, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import { authService } from '../services/authService';

const emailSchema = z.object({ email: z.string().email('Enter a valid email') });
const otpSchema = z.object({ otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code') });
const passSchema = z.object({ password: z.string().min(8, 'Minimum 8 characters'), confirmPassword: z.string().min(8, 'Confirm your password') }).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [resetSession, setResetSession] = useState('');
  const [showPw, setShowPw] = useState(false);

  const emailForm = useForm({ resolver: zodResolver(emailSchema) });
  const otpForm = useForm({ resolver: zodResolver(otpSchema) });
  const passForm = useForm({ resolver: zodResolver(passSchema) });

  const sendCode = async ({ email: em }) => {
    try {
      const res = await authService.forgotPassword(em.trim().toLowerCase());
      setEmail(em.trim().toLowerCase());
      setStep(2);
      toast.success(res.message || 'Verification code sent');
    } catch (e) { toast.error(e.response?.data?.message || 'Could not send code'); }
  };

  const verifyCode = async ({ otp }) => {
    try {
      const res = await authService.verifyResetOtp({ email, otp });
      setResetSession(res.data?.resetSession || '');
      setStep(3);
      toast.success(res.message || 'Code verified');
    } catch (e) { toast.error(e.response?.data?.message || 'Invalid code'); }
  };

  const resetPw = async ({ password, confirmPassword }) => {
    try {
      const res = await authService.resetPassword({ email, resetSession, password, confirmPassword });
      toast.success(res.message || 'Password reset successful');
      navigate('/login', { replace: true });
    } catch (e) { toast.error(e.response?.data?.message || 'Could not reset password'); }
  };

  const inputCls = (err) => `w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${err ? 'border-red-300' : 'border-[#EEEEEE]'}`;

  return (
    <section className="bg-[#F8F8F8] py-10 sm:py-14 lg:py-16">
      <div className="container-premium mx-auto max-w-xl">
        <div className="rounded-[2rem] border border-[#EEEEEE] bg-white p-8 shadow-card sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#B8860B]">Account Recovery</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-[#222] sm:text-4xl">Forgot password</h1>
          <p className="mt-3 text-sm leading-7 text-[#777]">{step === 1 ? 'Enter your registered email to receive a 6-digit verification code.' : step === 2 ? `Enter the 6-digit code sent to ${email}.` : 'Create a new password for your account.'}</p>

          <div className="mt-6 flex gap-2">{[1,2,3].map(n => <div key={n} className={`h-1.5 flex-1 rounded-full ${step >= n ? 'bg-[#FFD700]' : 'bg-[#EEE]'}`} />)}</div>

          {step === 1 && (
            <form onSubmit={emailForm.handleSubmit(sendCode)} className="mt-8 space-y-5">
              <div>
                <label className="text-sm font-medium text-[#222]">Email address</label>
                <div className="relative mt-2"><Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...emailForm.register('email')} type="email" placeholder="you@example.com" className={inputCls(emailForm.formState.errors.email)} /></div>
                {emailForm.formState.errors.email && <p className="mt-1.5 text-xs text-red-600">{emailForm.formState.errors.email.message}</p>}
              </div>
              <Button type="submit" disabled={emailForm.formState.isSubmitting} className="w-full !rounded-xl !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]">{emailForm.formState.isSubmitting ? 'Sending...' : 'Send Code'}</Button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={otpForm.handleSubmit(verifyCode)} className="mt-8 space-y-5">
              <div>
                <label className="text-sm font-medium text-[#222]">6-digit code</label>
                <div className="relative mt-2"><KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...otpForm.register('otp')} inputMode="numeric" maxLength={6} placeholder="Enter code" className={inputCls(otpForm.formState.errors.otp)} /></div>
                {otpForm.formState.errors.otp && <p className="mt-1.5 text-xs text-red-600">{otpForm.formState.errors.otp.message}</p>}
              </div>
              <Button type="submit" disabled={otpForm.formState.isSubmitting} className="w-full !rounded-xl !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]">{otpForm.formState.isSubmitting ? 'Verifying...' : 'Verify Code'}</Button>
              <button type="button" onClick={emailForm.handleSubmit(sendCode)} className="w-full text-sm font-medium text-[#777] hover:text-[#B8860B]">Resend code</button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={passForm.handleSubmit(resetPw)} className="mt-8 space-y-5">
              <div>
                <label className="text-sm font-medium text-[#222]">New password</label>
                <div className="relative mt-2"><Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...passForm.register('password')} type={showPw ? 'text' : 'password'} placeholder="Minimum 8 characters" className={`${inputCls(passForm.formState.errors.password)} pr-11`} /><button type="button" onClick={()=>setShowPw(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777]">{showPw ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>
                {passForm.formState.errors.password && <p className="mt-1.5 text-xs text-red-600">{passForm.formState.errors.password.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-[#222]">Confirm password</label>
                <div className="relative mt-2"><Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...passForm.register('confirmPassword')} type={showPw ? 'text' : 'password'} placeholder="Re-enter password" className={inputCls(passForm.formState.errors.confirmPassword)} /></div>
                {passForm.formState.errors.confirmPassword && <p className="mt-1.5 text-xs text-red-600">{passForm.formState.errors.confirmPassword.message}</p>}
              </div>
              <Button type="submit" disabled={passForm.formState.isSubmitting} className="w-full !rounded-xl !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]">{passForm.formState.isSubmitting ? 'Updating...' : 'Reset Password'}</Button>
            </form>
          )}

          <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#777] hover:text-[#B8860B]"><ArrowLeft size={15} />Back to sign in</Link>
        </div>
      </div>
    </section>
  );
}
