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
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator';
import { registerSchema, type RegisterFormData } from '@/lib/validations/auth';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export function SignupForm() {
  const { register: registerUser, isLoading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      terms: false,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerUser(data);
    } catch {
      // Error is already handled by useAuth hook
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name field */}
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-sm font-semibold text-neutral-800">
          Full Name
        </Label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            <User size={18} />
          </div>
          <Input
            id="name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            className={cn(
              "pl-10 h-12 bg-neutral-50 border-neutral-200 focus:bg-white transition-all",
              errors.name && 'border-red-500 focus-visible:ring-red-500'
            )}
            aria-invalid={!!errors.name}
            {...register('name')}
          />
        </div>
        <FormError message={errors.name?.message} />
      </div>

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
            autoComplete="new-password"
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

      {/* Terms checkbox */}
      <div className="space-y-2">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="terms"
            onCheckedChange={(checked) => setValue('terms', checked === true, { shouldValidate: true })}
            className="mt-1 border-neutral-300 data-[state=checked]:bg-[#2E90FA] data-[state=checked]:border-[#2E90FA]"
          />
          <div className="grid gap-1.5 leading-none">
            <label
              htmlFor="terms"
              className="text-sm text-neutral-600 leading-normal"
            >
              I agree to the <Link href="#" className="font-bold text-[#2E90FA]">Terms of Service</Link> and <Link href="#" className="font-bold text-[#2E90FA]">Privacy Policy</Link>
            </label>
          </div>
        </div>
        <FormError message={errors.terms?.message} />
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
            Creating account...
          </>
        ) : (
          <>
            Create account <ArrowRight size={20} />
          </>
        )}
      </Button>

      {/* Sign in link */}
      <p className="text-center text-sm text-neutral-600 pt-4">
        Already have an account?{' '}
        <Link href="/signin" className="font-bold text-[#2E90FA] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
