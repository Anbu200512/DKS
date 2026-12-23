import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, Mail, Lock, User, Gift, Heart, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import { registerUser } from '../store/slices/authSlice';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
  confirmPassword: z.string().min(1, 'Confirm your password'),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ confirmPassword: _confirmPassword, ...values }) => {
    const res = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(res)) { toast.success('Account created. Please sign in.'); navigate('/login', { state: { from }, replace: true }); }
    else toast.error(res.payload || 'Registration failed');
  };

  return (
    <section className="bg-[#F8F8F8] py-10 sm:py-14 lg:py-16">
      <div className="container-premium">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-[#EEEEEE] bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative hidden min-h-[560px] overflow-hidden bg-[#222] lg:block">
            <img src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80" alt="Gift boxes" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />
            <div className="relative flex h-full flex-col justify-end p-10 text-white xl:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#FFD700]">Join D-KartS</p>
              <h1 className="mt-4 max-w-md font-heading text-4xl font-semibold leading-tight xl:text-5xl">Create an account for <span className="text-[#FFD700]">thoughtful gifting</span></h1>
              <p className="mt-4 max-w-md text-base leading-7 text-white/80">Save favorites, track orders, manage addresses, and enjoy a smoother checkout experience.</p>
              <div className="mt-8 space-y-3">
                {[['Save gifts to wishlist', Heart], ['Personalized recommendations', Sparkles], ['Fast & easy checkout', Gift]].map(([text, Icon]) => (
                  <div key={text} className="flex items-center gap-3 text-sm text-white/90"><div className="rounded-lg bg-white/10 p-2 text-[#FFD700] backdrop-blur-sm"><Icon size={18} /></div>{text}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
            <div className="w-full max-w-md">
              <div className="mb-8 text-center lg:text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#B8860B]">Create Account</p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-[#222] sm:text-4xl">Get started</h2>
                <p className="mt-2 text-sm text-[#777]">Create your D-KartS account in a minute.</p>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-[#222]">Full name</label>
                  <div className="relative mt-2"><User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...register('name')} placeholder="Your full name" className={`w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${errors.name ? 'border-red-300' : 'border-[#EEEEEE]'}`} /></div>
                  {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-[#222]">Email address</label>
                  <div className="relative mt-2"><Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...register('email')} type="email" placeholder="you@example.com" className={`w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${errors.email ? 'border-red-300' : 'border-[#EEEEEE]'}`} /></div>
                  {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-[#222]">Password</label>
                  <div className="relative mt-2"><Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Minimum 8 characters" className={`w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-11 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${errors.password ? 'border-red-300' : 'border-[#EEEEEE]'}`} /><button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#777] hover:text-[#222]">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
                  {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-[#222]">Confirm password</label>
                  <div className="relative mt-2"><Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" /><input {...register('confirmPassword')} type={showConfirm ? 'text' : 'password'} placeholder="Re-enter password" className={`w-full rounded-xl border bg-[#FCFCFC] py-3 pl-11 pr-11 text-sm outline-none transition focus:bg-white focus:border-[#FFD700] ${errors.confirmPassword ? 'border-red-300' : 'border-[#EEEEEE]'}`} /><button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#777] hover:text-[#222]">{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
                  {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                </div>
                <Button type="submit" className="w-full !rounded-xl !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]" disabled={isSubmitting}>{isSubmitting ? 'Creating account...' : 'Create Account'}</Button>
              </form>
              <p className="mt-7 text-center text-sm text-[#777]">Already have an account? <Link to="/login" state={{ from }} className="font-medium text-[#222] hover:text-[#B8860B]">Sign in</Link></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
