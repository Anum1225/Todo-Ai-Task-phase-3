'use client';

import { SignupForm } from '@/components/auth/SignupForm';
import { AuthBrandingPanel } from '@/components/auth/AuthBrandingPanel';

export default function SignupPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding Panel (hidden on mobile) */}
      <AuthBrandingPanel className="hidden lg:flex" />

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-[#F9FAFB]">
        <div className="w-full max-w-lg bg-white p-10 rounded-2xl shadow-sm border border-neutral-100">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Start your 14-day free trial, no credit card required
            </p>
          </div>

          {/* Form */}
          <SignupForm />
        </div>
      </div>
    </div>
  );
}
