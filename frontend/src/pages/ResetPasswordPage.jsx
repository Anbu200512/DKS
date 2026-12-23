import { Link } from 'react-router-dom';

export default function ResetPasswordPage() {
  return (
    <section className="section-space">
      <div className="container-premium mx-auto max-w-xl rounded-[2rem] border border-line bg-white p-8 text-center shadow-card">
        <p className="eyebrow">Account Recovery</p>
        <h1 className="mt-3 font-heading text-4xl text-ink">Password reset moved</h1>
        <p className="mt-4 text-sm leading-7 text-muted">Use the secure code flow to reset your password.</p>
        <Link to="/forgot-password" className="mt-6 inline-flex rounded-full bg-[#FFD700] px-5 py-2.5 text-sm font-medium text-[#222] hover:bg-[#e6c200]">Go to Forgot Password</Link>
      </div>
    </section>
  );
}
