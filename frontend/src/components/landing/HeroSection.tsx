"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { HeroSectionProps } from "./types";

export function HeroSection({
  badge = "Your Personal Task Manager",
  headline = "Organize Your Life, One Task at a Time",
  subheadline = "The simple, beautiful way to manage your tasks. Stay organized, boost productivity, and never miss a deadline.",
  primaryCTA = { text: "Get Started Free", href: "/signup" },
  secondaryCTA = { text: "See How It Works", href: "#how-it-works" },
  trustText = "No credit card required",
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden"
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary-100/50 via-white to-white -z-10" />

      {/* Decorative Elements */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-20 left-10 w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
      />
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, delay: 4 }}
        className="absolute top-40 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
      />

      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="text-center lg:text-left relative z-10">
            {/* Badge */}
            {badge && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className="inline-block px-4 py-2 rounded-full bg-white text-primary-700 text-sm font-medium mb-6 border border-primary-100 shadow-sm">
                  ✨ {badge}
                </span>
              </motion.div>
            )}

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl lg:text-5xl xl:text-6xl font-bold text-neutral-900 leading-tight mb-6"
            >
              {headline}
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg lg:text-xl text-neutral-600 mb-8 max-w-xl mx-auto lg:mx-0"
            >
              {subheadline}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              {/* Primary CTA - "Get Started Free" */}
              <Button size="lg" asChild className="group shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30 transition-all duration-300">
                <Link href={primaryCTA.href}>
                  {primaryCTA.text}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              {/* Secondary CTA - "See How It Works" */}
              {secondaryCTA && (
                <Button size="lg" variant="ghost" asChild className="hover:bg-neutral-100">
                  <a href={secondaryCTA.href}>{secondaryCTA.text}</a>
                </Button>
              )}
            </motion.div>

            {/* Trust Text */}
            {trustText && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="text-sm text-neutral-500 mt-6"
              >
                {trustText}
              </motion.p>
            )}
          </div>

          {/* Right: Hero Image Placeholder */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative lg:block"
          >
            {/* App Preview Placeholder with Shadow and Rounded Corners */}
            <div className="aspect-[4/3] bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden border border-white/50 backdrop-blur-sm">

              {/* Mock App Interface - Floating Animation */}
              <motion.div
                animate={{ y: [-10, 10, -10] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-4 md:inset-8 bg-white rounded-xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden border border-neutral-100"
              >
                {/* Mock Header */}
                <div className="h-14 bg-white border-b border-neutral-100 flex items-center justify-between px-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="px-3 py-1 bg-neutral-50 rounded-full text-xs font-medium text-neutral-500">My Tasks</div>
                </div>

                {/* Mock Content */}
                <div className="flex-1 p-6 bg-neutral-50/50">
                  <div className="space-y-4">
                    {/* Task 1 */}
                    <div className="p-4 bg-white rounded-xl border border-neutral-100 shadow-sm flex items-center gap-4">
                      <div className="w-6 h-6 border-2 border-primary-500 rounded-lg bg-primary-50" />
                      <div className="flex-1">
                        <div className="h-2.5 bg-neutral-800 rounded w-32 mb-2" />
                        <div className="h-2 bg-neutral-200 rounded w-20" />
                      </div>
                      <span className="px-2.5 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium">Medium</span>
                    </div>

                    {/* Task 2 */}
                    <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-4">
                      <div className="w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <div className="h-2.5 bg-neutral-400 rounded w-40 line-through" />
                      </div>
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-medium">Done</span>
                    </div>

                    {/* Task 3 */}
                    <div className="p-4 bg-white rounded-xl border border-neutral-100 shadow-sm flex items-center gap-4">
                      <div className="w-6 h-6 border-2 border-red-400 rounded-lg bg-red-50" />
                      <div className="flex-1">
                        <div className="h-2.5 bg-neutral-800 rounded w-28 mb-2" />
                        <div className="h-2 bg-neutral-200 rounded w-24" />
                      </div>
                      <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium">High</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Floating Badge - Success Notification */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className="absolute -bottom-4 -right-4 bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] p-4 border border-emerald-100 z-10"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-200">
                    <Check className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-900">Task Complete!</p>
                    <p className="text-xs text-emerald-600 font-medium">Just now</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating Stats Card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="absolute -top-6 -left-6 bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] p-4 border border-primary-100 z-10"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-200">
                    <span className="text-lg">⚡</span>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide">Completed</p>
                    <p className="text-lg font-bold text-primary-700">12 tasks</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
