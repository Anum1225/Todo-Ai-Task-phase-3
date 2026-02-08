'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormError } from './FormError';
import { PasswordInput } from './PasswordInput';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

import { Mail, Lock, ArrowRight } from 'lucide-react';

export function LoginForm() {
  const { login, isLoading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login({
        email: data.email,
        password: data.password,
      });
    } catch {
      // Error is already handled by useAuth hook
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Email field */}
      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-sm font-semibold text-neutral-800">
          Email address
        </Label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            <Mail size={18} />
          </div>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={cn(
              "pl-10 h-12 bg-neutral-50 border-neutral-200 focus:bg-white transition-all",
              errors.email && 'border-red-500 focus-visible:ring-red-500'
            )}
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </div>
        <FormError message={errors.email?.message} />
      </div>

      {/* Password field */}
      <div className="space-y-1.5">
        <Label htmlFor="password" title="Password" className="text-sm font-semibold text-neutral-800">
          Password
        </Label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            <Lock size={18} />
          </div>
          <PasswordInput
            id="password"
            placeholder="••••••••"
            autoComplete="current-password"
            className={cn(
              "pl-10 h-12 bg-neutral-50 border-neutral-200 focus:bg-white transition-all",
              errors.password && 'border-red-500 focus-visible:ring-red-500'
            )}
            error={errors.password?.message}
            {...register('password')}
            hideLabel
          />
        </div>
      </div>

      {/* Submit button */}
      <Button
        type="submit"
        className="w-full h-12 bg-[#7BC0E3] hover:bg-[#6AB0D3] text-white font-medium text-lg rounded-xl transition-all flex items-center justify-center gap-2"
        disabled={isLoading || !isValid}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            Sign in <ArrowRight size={20} />
          </>
        )}
      </Button>

      {/* Sign up link */}
      <p className="text-center text-sm text-neutral-600 pt-4">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-bold text-[#2E90FA] hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
