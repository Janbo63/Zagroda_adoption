'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'
import { Play, Home, Gift, Heart } from 'lucide-react'

const BARN_REEL_URL = 'https://www.facebook.com/share/r/1EPSYJYUkz/'

const activities = [
  {
    id: 'meetthealpacas',
    image: "/images/activities/meet-alpacas.jpg"
  },
  {
    id: 'alpacawalks',
    image: "/images/activities/alpaca-walks.jpg"
  },
  {
    id: 'privatealpacasafari',
    image: "/images/activities/alpacaprivateoffer.png"
  }
]

export function ActivitiesContent({ locale }: { locale: string }) {
  const t = useTranslations('activities')
  const lb = useTranslations('livingBulletin')

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-serif font-bold text-center mb-8 text-stone-900 tracking-tight">
        {t('title')}
      </h1>

      {/* All-Weather Cosy Winter Barn Highlight Banner */}
      <div className="mb-10 rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-sm text-stone-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative w-full aspect-[4/3] lg:aspect-auto lg:min-h-[300px] bg-stone-900 overflow-hidden">
            <video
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
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-700 bg-stone-100 border border-stone-200 px-3 py-1 rounded-full mb-3">
                <Home className="w-3.5 h-3.5 text-orange-600" />
                {lb('barnBadge')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight mb-3 leading-snug">
                {lb('barnTitle')}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
                {lb('barnDescription')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-stone-200">
              <a
                href={BARN_REEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-sm transition-colors min-h-[44px]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{lb('watchReelCta')}</span>
              </a>
              <Link
                href={`/${locale}/vouchers`}
                className="inline-flex items-center gap-2 bg-stone-50 hover:bg-stone-100 text-stone-800 border border-stone-300 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
              >
                <Gift className="w-4 h-4 text-orange-600" />
                <span>{lb('voucherCardCta')}</span>
              </Link>
              <Link
                href={`/${locale}/adopt`}
                className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
              >
                <Heart className="w-4 h-4 text-emerald-600" />
                <span>{lb('adoptCardCta')}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map((activity) => (
          <Card key={activity.id} className="overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl font-serif font-bold text-stone-900">
                {t(`${activity.id}.name`)}
              </CardTitle>
            </CardHeader>
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={activity.image}
                alt={t(`${activity.id}.alt`)}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 hover:scale-110"
              />
            </div>
            <CardContent className="p-4">
              <Tabs defaultValue="attributes">
                <TabsList className="grid w-full grid-cols-4 h-auto min-h-[2.5rem]">
                  <TabsTrigger
                    value="attributes"
                    className="px-1 py-1 text-xs whitespace-normal h-full flex items-center justify-center"
                  >
                    {t('attributes')}
                  </TabsTrigger>
                  <TabsTrigger
                    value="details"
                    className="px-1 py-1 text-xs whitespace-normal h-full flex items-center justify-center"
                  >
                    {t('details')}
                  </TabsTrigger>
                  <TabsTrigger
                    value="highlights"
                    className="px-1 py-1 text-xs whitespace-normal h-full flex items-center justify-center"
                  >
                    {t('highlights')}
                  </TabsTrigger>
                  <TabsTrigger
                    value="requirements"
                    className="px-1 py-1 text-xs whitespace-normal h-full flex items-center justify-center"
                  >
                    {t('requirements')}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="attributes">
                  <dl className="mt-4 space-y-2">
                    <div>
                      <dt className="font-semibold text-stone-700">{t('duration')}:</dt>
                      <dd>{t(`${activity.id}.attributes.duration`)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-stone-700">{t('groupSize')}:</dt>
                      <dd>{t(`${activity.id}.attributes.groupSize`)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-stone-700">{t('minAge')}:</dt>
                      <dd>{t(`${activity.id}.attributes.minAge`)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-stone-700">{t('availability')}:</dt>
                      <dd>{t(`${activity.id}.attributes.availability`)}</dd>
                    </div>
                  </dl>
                </TabsContent>
                <TabsContent value="details">
                  <p className="mt-4 text-stone-700">{t(`${activity.id}.details`)}</p>
                </TabsContent>
                <TabsContent value="highlights">
                  <ul className="mt-4 list-disc pl-5 space-y-2 text-stone-700">
                    {Array.isArray(t.raw(`${activity.id}.highlights`))
                      ? (t.raw(`${activity.id}.highlights`) as string[]).map((highlight: string, index: number) => (
                        <li key={index}>{highlight}</li>
                      ))
                      : <li>{t(`${activity.id}.highlights`)}</li>
                    }
                  </ul>
                </TabsContent>
                <TabsContent value="requirements">
                  <ul className="mt-4 list-disc pl-5 space-y-2 text-stone-700">
                    {Array.isArray(t.raw(`${activity.id}.requirements`))
                      ? (t.raw(`${activity.id}.requirements`) as string[]).map((requirement: string, index: number) => (
                        <li key={index}>{requirement}</li>
                      ))
                      : <li>{t(`${activity.id}.requirements`)}</li>
                    }
                  </ul>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
