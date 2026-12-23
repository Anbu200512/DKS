import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { GoogleLogin } from '@react-oauth/google';
import { Eye, EyeOff, Mail, Lock, Gift, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import { loginUser, setUser } from '../store/slices/authSlice';
import { authService } from '../services/authService';

const schema = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(1, 'Password is required') });

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((s) => s.auth);
  const [showPw, setShowPw] = useState(false);
  const from = location.state?.from;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const destFor = useCallback((u) => u?.role === 'admin' ? '/admin' : (from && !String(from).startsWith('/admin') ? from : '/account'), [from]);
  useEffect(() => { if (user) navigate(destFor(user), { replace: true }); }, [user, navigate, destFor]);

  const onSubmit = async (values) => {
    const res = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(res)) {
      const u = res.payload?.data?.user;
      toast.success('Welcome back');
      navigate(destFor(u), { replace: true });
    } else toast.error(res.payload || 'Login failed');
  };

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const onGoogleSuccess = async (credentialResponse) => {
    try {
      const credential = credentialResponse?.credential;
      if (!credential) throw new Error('Missing Google credential');
      const res = await authService.google({ credential });
      const u = res?.data?.user;
      if (u) dispatch(setUser(u));
      toast.success('Signed in with Google');
      navigate(destFor(u), { replace: true });
    } catch (e) { toast.error(e.response?.data?.message || e.message || 'Google login failed'); }
  };

  return (
    <section className="bg-[#F8F8F8] py-10 sm:py-14 lg:py-16">
      <div className="container-premium">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-[#EEEEEE] bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative hidden min-h-[560px] overflow-hidden bg-[#222] lg:block">
            <img src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=80" alt="Gift boxes" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />
            <div className="relative flex h-full flex-col justify-end p-10 text-white xl:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#FFD700]">Welcome Back</p>
              <h1 className="mt-4 max-w-md font-heading text-4xl font-semibold leading-tight xl:text-5xl">Sign in to your <span className="text-[#FFD700]">D-KartS</span> account</h1>
              <p className="mt-4 max-w-md text-base leading-7 text-white/80">Access your orders, wishlist, saved addresses, and a more personal gifting experience.</p>
              <div className="mt-8 space-y-3">
                {[['Track orders easily', Truck], ['Secure account access', ShieldCheck], ['Curated gifting experience', Gift]].map(([text, Icon]) => (
                  <div key={text} className="flex items-center gap-3 text-sm text-white/90"><div className="rounded-lg bg-white/10 p-2 text-[#FFD700] backdrop-blur-sm"><Icon size={18} /></div>{text}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
            <div className="w-full max-w-md">
              <div className="mb-8 text-center lg:text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#B8860B]">Sign In</p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-[#222] sm:text-4xl">Welcome back</h2>
                <p className="mt-2 text-sm text-[#777]">Enter your details to continue.</p>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-[#222]">Email address</label>
                  <div className="relative mt-2">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" />
                    <input {...register('email')} type="email" placeholder="you@example.com" className={`w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${errors.email ? 'border-red-300' : 'border-[#EEEEEE]'}`} />
                  </div>
                  {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
                </div>
                <div>
                  <div className="flex items-center justify-between gap-3"><label className="text-sm font-medium text-[#222]">Password</label><Link to="/forgot-password" className="text-xs font-medium text-[#B8860B] hover:underline">Forgot password?</Link></div>
                  <div className="relative mt-2">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" />
                    <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Enter your password" className={`w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-11 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${errors.password ? 'border-red-300' : 'border-[#EEEEEE]'}`} />
                    <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#777] hover:text-[#222]">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  </div>
                  {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
                </div>
                <Button type="submit" className="w-full !rounded-xl !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Sign In'}</Button>
              </form>
              <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#999]"><span className="h-px flex-1 bg-[#EEEEEE]" />or<span className="h-px flex-1 bg-[#EEEEEE]" /></div>
              {googleClientId ? (
                <div className="flex justify-center">
                  <GoogleLogin onSuccess={onGoogleSuccess} onError={() => toast.error('Google sign-in failed')} useOneTap={false} theme="outline" shape="pill" size="large" text="continue_with" />
                </div>
              ) : (
                <button disabled className="w-full cursor-not-allowed rounded-xl border border-[#EEEEEE] px-4 py-3 text-sm text-[#999]">Set VITE_GOOGLE_CLIENT_ID to enable Google login</button>
              )}
               <p className="mt-7 text-center text-sm text-[#777]">New to D-KartS? <Link to="/register" state={{ from }} className="font-medium text-[#222] hover:text-[#B8860B]">Create an account</Link></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
