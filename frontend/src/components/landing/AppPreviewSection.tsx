"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import type { AppPreviewSectionProps } from "./types";

const defaultBenefits = [
  "Clean, intuitive interface",
  "Works on all your devices",
  "Lightning-fast performance",
  "Free to use forever",
];

export function AppPreviewSection({
  overline = "APP PREVIEW",
  title = "See TaskFlow in Action",
  benefits = defaultBenefits,
}: AppPreviewSectionProps) {
  return (
    <section id="app-preview" className="py-24 bg-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-neutral-50 to-transparent -z-10" />

      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Benefits List */}
          <div className="order-2 lg:order-1">
            {/* Overline */}
            {overline && (
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-sm font-bold text-primary-600 uppercase tracking-widest"
              >
                {overline}
              </motion.span>
            )}

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl lg:text-4xl xl:text-5xl font-bold text-neutral-900 mt-4 mb-8 leading-tight"
            >
              {title}
            </motion.h2>

            {/* Benefits List with Checkmarks */}
            <ul className="space-y-6">
              {benefits.map((benefit, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + (index * 0.1) }}
                  className="flex items-center gap-4 group"
                >
                  <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-primary-100 transition-colors">
                    <Check className="w-5 h-5 text-primary-600" />
                  </div>
                  <span className="text-lg text-neutral-700 font-medium">{benefit}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Right: App Screenshot Placeholder */}
          <div className="order-1 lg:order-2">
            {/* Screenshot Container with Shadow and Rounded Corners */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: 2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              {/* Main Screenshot */}
              <div className="aspect-[4/3] bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 relative z-10 group cursor-default">
                {/* Mock Dashboard Interface */}
                <div className="h-full flex flex-col bg-white">
                  {/* Mock Sidebar */}
                  <div className="flex h-full">
                    <div className="w-20 bg-neutral-900 flex flex-col items-center py-6 gap-6">
                      <div className="w-10 h-10 bg-primary-500 rounded-xl" />
                      <div className="w-10 h-10 bg-white/10 rounded-xl hover:bg-white/20 transition-colors" />
                      <div className="w-10 h-10 bg-white/10 rounded-xl hover:bg-white/20 transition-colors" />
                      <div className="w-10 h-10 bg-white/10 rounded-xl hover:bg-white/20 transition-colors" />
                      <div className="mt-auto w-10 h-10 bg-white/10 rounded-full" />
                    </div>

                    {/* Mock Main Content */}
                    <div className="flex-1 bg-neutral-50/50 p-6">
                      {/* Header */}
                      <div className="flex justify-between items-center mb-8">
                        <div>
                          <div className="h-8 w-32 bg-neutral-900 rounded-lg mb-2" />
                          <div className="h-4 w-48 bg-neutral-400 rounded" />
                        </div>
                        <div className="flex gap-3">
                          <div className="h-10 w-10 bg-white rounded-full shadow-sm border border-neutral-200" />
                          <div className="h-10 w-24 bg-primary-600 rounded-lg shadow-sm shadow-primary-200" />
                        </div>
                      </div>

                      {/* Task Cards */}
                      <div className="space-y-4">
                        <div className="p-4 bg-white rounded-xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-4">
                            <div className="w-6 h-6 border-2 border-primary-500 rounded-lg" />
                            <div className="flex-1">
                              <div className="h-4 w-48 bg-neutral-900 rounded mb-2" />
                              <div className="h-3 w-24 bg-neutral-300 rounded" />
                            </div>
                            <div className="ml-auto h-8 w-20 bg-amber-100 rounded-full text-xs" />
                          </div>
                        </div>
                        <div className="p-4 bg-green-50 rounded-xl border border-green-100 shadow-sm">
                          <div className="flex items-center gap-4">
                            <div className="w-6 h-6 bg-green-500 rounded-lg flex items-center justify-center">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="h-4 w-56 bg-neutral-400 rounded line-through opacity-50" />
                            </div>
                            <div className="ml-auto h-8 w-20 bg-green-100 rounded-full text-xs" />
                          </div>
                        </div>
                        <div className="p-4 bg-white rounded-xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-4">
                            <div className="w-6 h-6 border-2 border-neutral-300 rounded-lg" />
                            <div className="flex-1">
                              <div className="h-4 w-40 bg-neutral-900 rounded mb-2" />
                              <div className="h-3 w-32 bg-neutral-300 rounded" />
                            </div>
                            <div className="ml-auto h-8 w-20 bg-red-100 rounded-full text-xs" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative Shadow and Glow */}
              <div className="absolute -bottom-10 left-10 right-10 h-20 bg-primary-600/20 blur-[60px] rounded-full -z-10" />
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-400/20 blur-[60px] rounded-full -z-10" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
