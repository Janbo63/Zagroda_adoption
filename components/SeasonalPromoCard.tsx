'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowRight, Gift, Heart, Pause, Play, Home } from 'lucide-react';

interface Props {
  locale: string;
}

const BARN_REEL_URL = 'https://www.facebook.com/share/r/1EPSYJYUkz/';

export function SeasonalPromoCard({ locale }: Props) {
  const lb = useTranslations('livingBulletin');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section
      aria-labelledby="living-bulletin-heading"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2 mb-12 relative z-20"
    >
      <div className="rounded-2xl bg-stone-50/90 border border-stone-200 p-5 sm:p-7 shadow-sm">
        {/* Top Bulletin Header Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-stone-200/80">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-stone-200 text-stone-700 text-xs font-semibold uppercase tracking-wider shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0" />
            <span>{lb('badge')}</span>
          </div>
        </div>

        {/* Main 2-Column Grid: Left = Real Barn Video | Right = Vouchers & Adoption */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-stretch">
          {/* Left Column (7 cols): Real Cosy Barn Video Feature */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm">
            <div className="relative w-full aspect-[4/3] bg-stone-900 overflow-hidden">
              <video
                ref={videoRef}
                src="/videos/winter-barn.mp4"
                poster="/images/activities/winter-barn.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={lb('barnImageAlt')}
                className="w-full h-full object-cover"
              />

              {/* Accessible Play/Pause Toggle */}
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? 'Pause barn video' : 'Play barn video'}
                className="absolute bottom-3 left-3 inline-flex items-center justify-center min-w-[36px] min-h-[36px] bg-black/55 hover:bg-black/75 text-white rounded-full backdrop-blur-sm transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              </button>

              {/* Watch Full Reel Link */}
              <a
                href={BARN_REEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-white/90 hover:bg-white text-stone-900 border border-stone-200 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current text-orange-600 flex-shrink-0" />
                <span>{lb('watchReelCta')}</span>
              </a>
            </div>

            {/* Barn Text & CTAs Underneath */}
            <div className="p-5 sm:p-6 flex flex-col justify-between bg-white flex-1">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 bg-stone-100 border border-stone-200 px-2.5 py-1 rounded-md mb-2.5">
                  <Home className="w-3.5 h-3.5 text-orange-600" />
                  {lb('barnBadge')}
                </span>
                <h2
                  id="living-bulletin-heading"
                  className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight leading-snug mb-2"
                >
                  {lb('barnTitle')}
                </h2>
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed mb-5">
                  {lb('barnDescription')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/${locale}/activities`}
                  className="inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-sm transition-colors min-h-[44px]"
                >
                  <span>{lb('planVisitCta')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={BARN_REEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
                >
                  <Play className="w-4 h-4 text-orange-600 fill-current" />
                  <span>{lb('watchReelCta')}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Christmas Vouchers & Alpaca Adoption Push */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-sm">
            <div className="mb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md mb-2">
                {lb('christmasBadge')}
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                {lb('christmasTitle')}
              </h3>
              <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                {lb('christmasSubtitle')}
              </p>
            </div>

            <div className="space-y-4 my-auto">
              {/* Card 1: Christmas Gift Vouchers */}
              <Link
                href={`/${locale}/vouchers`}
                className="block group rounded-xl bg-stone-50/70 hover:bg-orange-50/50 border border-stone-200 hover:border-orange-300 p-5 shadow-sm transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-700 flex-shrink-0 mt-0.5">
                    <Gift className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-serif font-bold text-stone-900 group-hover:text-orange-700 transition-colors text-base sm:text-lg">
                      {lb('voucherCardTitle')}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                      {lb('voucherCardDesc')}
                    </p>
                    <span className="inline-block mt-3 text-xs sm:text-sm font-bold text-orange-700 group-hover:text-orange-800">
                      {lb('voucherCardCta')}
                    </span>
                  </div>
                </div>
              </Link>

              {/* Card 2: Christmas Alpaca Adoption Packages */}
              <Link
                href={`/${locale}/adopt`}
                className="block group rounded-xl bg-stone-50/70 hover:bg-emerald-50/50 border border-stone-200 hover:border-emerald-300 p-5 shadow-sm transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 flex-shrink-0 mt-0.5">
                    <Heart className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-serif font-bold text-stone-900 group-hover:text-emerald-700 transition-colors text-base sm:text-lg">
                      {lb('adoptCardTitle')}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                      {lb('adoptCardDesc')}
                    </p>
                    <div className="mt-3 flex items-center gap-3 rounded-lg bg-white border border-stone-200 p-2">
                      <div className="relative w-16 h-12 rounded-md overflow-hidden flex-shrink-0 border border-stone-200 bg-stone-900">
                        <Image
                          src="/images/adoption/alpaca-mascots.jpg"
                          alt={lb('adoptCardTitle')}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-emerald-700 group-hover:text-emerald-800">
                        {lb('adoptCardCta')}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
