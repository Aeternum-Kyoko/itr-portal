'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showRegisterPrompt, setShowRegisterPrompt] = useState(false);
  const router = useRouter();
  const { login, isLoading } = useAuthStore();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setError('');
    try {
      await login(data.email, data.password);
      router.push('/dashboard');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string }; status?: number } };
      const status = axiosErr.response?.status;
      const message = axiosErr.response?.data?.message || '';

      if (status === 404 || message.toLowerCase().includes('no account') || message.toLowerCase().includes('register')) {
        setError('No account found with this email. Please create an account first.');
        setShowRegisterPrompt(true);
      } else if (status === 400) {
        setError(message || 'Please check your email and password.');
      } else if (status === 429) {
        setError('Too many login attempts. Please wait a few minutes and try again.');
      } else {
        setError(message || 'Login failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center text-foreground font-semibold text-lg">₹</div>
            <span className="font-semibold text-xl text-foreground">CAOS</span>
          </Link>
          <h1 className="text-2xl font-semibold text-foreground mb-1">Welcome back</h1>
          <p className="text-muted-foreground text-[14px]">Sign in to continue your tax learning journey</p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className={`p-3 rounded-lg border text-[13px] ${showRegisterPrompt ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                {error}
              </div>
            )}

            {showRegisterPrompt && (
              <Link href="/auth/register" className="block w-full text-center py-3 px-6 bg-primary text-primary-foreground rounded-full font-medium text-[14px] hover:bg-primary/90 transition-colors">
                Create an account
              </Link>
            )}

            <div>
              <label className="block text-[13px] font-medium text-foreground mb-1.5">Email Address</label>
              <input
                {...register('email')}
                type="email"
                id="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
              {errors.email && <p className="mt-1 text-[12px] text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-foreground mb-1.5">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-[12px] text-red-400">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              id="login-submit"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-full font-medium text-[14px] transition-colors"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            {process.env.NODE_ENV === 'development' && (
              <p className="text-[13px] text-muted-foreground text-center">
                Demo: <span className="text-foreground">student@caos.edu</span> / <span className="text-foreground">Student@1234</span>
              </p>
            )}
          </div>
        </div>

        <p className="text-center text-[13px] text-muted-foreground mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/auth/register" className="text-primary hover:opacity-80 font-medium transition-opacity">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
