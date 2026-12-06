"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RailSaathiLogo } from "@/components/RailSaathiLogo";
import {
  LANDING_COPY,
  type BenefitItem,
  type SiteLanguage,
} from "@/lib/landingContent";

function BenefitIcon({ id }: { id: BenefitItem["id"] }) {
  if (id === "understand") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 text-[#123524]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12h6m-6 4h6M7 4h10a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z"
        />
      </svg>
    );
  }

  if (id === "informed") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 text-[#123524]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 11-6 0"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 text-[#123524]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
      />
    </svg>
  );
}

export function LandingPageClient() {
  const [language, setLanguage] = useState<SiteLanguage>("en");
  const copy = LANDING_COPY[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#17231C]">
      {/* Educational Prototype Disclosure Banner */}
      <div className="bg-[#123524] px-4 py-2.5 text-center text-xs font-medium text-[#FAF6EE] sm:text-sm">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-[#D97706] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            {copy.bannerBadge}
          </span>
          <span>{copy.bannerText}</span>
        </span>
      </div>

      {/* Navigation Header with Global Language Toggle */}
      <header className="border-b border-[#123524]/10 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <RailSaathiLogo variant="light" subtitle={copy.logoSubtitle} />

          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-5 text-sm font-semibold text-[#123524] md:flex"
            >
              <a href="#benefits" className="hover:text-[#D97706]">
                {copy.nav.benefits}
              </a>
              <a href="#how-to-try" className="hover:text-[#D97706]">
                {copy.nav.howToTry}
              </a>
              <a href="#roadmap" className="hover:text-[#D97706]">
                {copy.nav.roadmap}
              </a>
              <Link
                href="/api/health"
                className="rounded-lg border border-[#123524]/20 bg-[#FAF6EE] px-3 py-1.5 text-xs font-semibold text-[#123524] transition hover:border-[#123524]"
              >
                {copy.nav.apiHealth}
              </Link>
            </nav>

            <Link
              href="/chat"
              className="rounded-xl bg-[#123524] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#1C4D35] sm:text-sm"
            >
              {copy.nav.startChat}
            </Link>

            {/* Language Switcher Pill */}
            <div
              role="group"
              aria-label="Website language switcher"
              className="inline-flex items-center rounded-full border border-[#123524]/20 bg-[#FAF6EE] p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={() => setLanguage("en")}
                aria-pressed={language === "en"}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                  language === "en"
                    ? "bg-[#123524] text-white shadow-xs"
                    : "text-[#123524] hover:bg-[#F2EAD9]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage("hi")}
                aria-pressed={language === "hi"}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                  language === "hi"
                    ? "bg-[#123524] text-white shadow-xs"
                    : "text-[#123524] hover:bg-[#F2EAD9]"
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E] ring-1 ring-[#D97706]/30">
                  {copy.hero.badgePrimary}
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4B5D52] ring-1 ring-[#123524]/15">
                  {copy.hero.badgeSecondary}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#123524] sm:text-5xl sm:leading-[1.12]">
                {copy.hero.headlineLine1}
                <span className="mt-1 block text-[#D97706]">
                  {copy.hero.headlineLine2}
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#36493E] sm:text-lg">
                {copy.hero.intro}
              </p>

              <p className="mt-3 max-w-2xl rounded-xl border border-[#D97706]/30 bg-[#FEF3C7]/60 px-4 py-2.5 text-xs font-medium leading-relaxed text-[#78350F] sm:text-sm">
                {copy.hero.disclaimer}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/chat"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123524] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1C4D35] sm:text-base"
                >
                  <span>{copy.hero.primaryCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <a
                  href="#roadmap"
                  className="inline-flex items-center justify-center rounded-xl border border-[#123524]/25 bg-white px-5 py-3.5 text-sm font-semibold text-[#123524] transition hover:bg-[#F2EAD9]"
                >
                  {copy.hero.secondaryCta}
                </a>
              </div>
            </div>

            {/* Static Chat Preview Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#123524]/15 bg-white shadow-lg">
                <div className="flex items-center justify-between bg-[#123524] px-5 py-3.5 text-white">
                  <div>
                    <div className="text-sm font-bold">{copy.preview.title}</div>
                    <div className="text-xs text-[#D9E5DD]">
                      {copy.preview.subtitle}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#D97706] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {copy.preview.badge}
                  </span>
                </div>

                <div className="space-y-3 bg-[#F2EAD9]/65 p-5 text-sm">
                  <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-[#123524] px-3.5 py-2 text-white shadow-sm">
                    {copy.preview.userGreeting}
                  </div>

                  <div className="max-w-[90%] whitespace-pre-line rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[#17231C] shadow-sm ring-1 ring-[#123524]/10">
                    {copy.preview.botMenu}
                  </div>

                  <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-[#123524] px-3.5 py-2 text-white shadow-sm">
                    {copy.preview.userChoice}
                  </div>

                  <div className="max-w-[92%] whitespace-pre-line rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-xs leading-relaxed text-[#17231C] shadow-sm ring-1 ring-[#123524]/10">
                    {copy.preview.botReply}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Core Benefits */}
        <section
          id="benefits"
          className="border-y border-[#123524]/10 bg-white py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                {copy.benefitsSection.eyebrow}
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#123524] sm:text-3xl">
                {copy.benefitsSection.heading}
              </h2>
              <p className="mt-2 text-sm text-[#4B5D52] sm:text-base">
                {copy.benefitsSection.subheading}
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {copy.benefitsSection.items.map((benefit) => (
                <article
                  key={benefit.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#123524]/12 bg-[#FAF6EE] p-6 shadow-sm"
                >
                  <div>
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF3C7] ring-1 ring-[#D97706]/25">
                      <BenefitIcon id={benefit.id} />
                    </div>
                    <h3 className="text-lg font-bold text-[#123524]">
                      {benefit.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#36493E]">
                      {benefit.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#123524]/10 pt-3">
                    <span className="inline-block rounded-md bg-white px-2.5 py-1 text-xs font-medium text-[#4B5D52] ring-1 ring-[#123524]/10">
                      {benefit.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How to Try Demo Section */}
        <section id="how-to-try" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                {copy.testingSection.eyebrow}
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#123524] sm:text-3xl">
                {copy.testingSection.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#36493E] sm:text-base">
                {copy.testingSection.intro}
              </p>

              <div className="mt-5">
                <Link
                  href="/chat"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123524] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1C4D35]"
                >
                  <span>{copy.testingSection.tryNowCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="mt-6 rounded-2xl border border-[#D97706]/35 bg-[#FEF3C7]/60 p-5">
                <h3 className="text-sm font-bold text-[#92400E]">
                  {copy.testingSection.noticeTitle}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#78350F] sm:text-sm">
                  {copy.testingSection.noticeBody}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#123524]/15 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-[#123524]">
                  {copy.testingSection.commandsTitle}
                </h3>
                <div className="mt-4 divide-y divide-[#123524]/10">
                  {copy.testingSection.commands.map((item) => (
                    <div
                      key={item.command}
                      className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-start sm:gap-4"
                    >
                      <code className="inline-block shrink-0 rounded-lg bg-[#123524] px-3 py-1 text-xs font-semibold text-[#FAF6EE]">
                        {item.command}
                      </code>
                      <p className="text-sm text-[#36493E]">{item.result}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 rounded-xl bg-[#FAF6EE] px-4 py-3 text-xs text-[#4B5D52]">
                  {copy.testingSection.fallbackNotePrefix}
                  <strong>0000000001</strong>
                  {copy.testingSection.fallbackNoteSuffix}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Honest Scope & Roadmap */}
        <section
          id="roadmap"
          className="border-t border-[#123524]/10 bg-[#F2EAD9]/60 py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#123524] sm:text-3xl">
              {copy.roadmapSection.heading}
            </h2>
            <p className="mt-2 text-sm text-[#4B5D52] sm:text-base">
              {copy.roadmapSection.subheading}
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {copy.roadmapSection.groups.map((group) => (
                <div
                  key={group.phase}
                  className="rounded-2xl border border-[#123524]/15 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#123524]">
                      {group.phase}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                        group.isCurrent
                          ? "bg-[#123524] text-[#FAF6EE]"
                          : "border border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]"
                      }`}
                    >
                      {group.state}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#36493E]">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D97706]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#123524] px-4 py-8 text-[#FAF6EE] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <RailSaathiLogo variant="dark" subtitle={copy.logoSubtitle} />
          <div className="text-xs leading-relaxed text-[#D9E5DD] sm:text-right">
            <p>{copy.footer.prototypeNote}</p>
            <p className="mt-1">
              {copy.footer.healthLabel}{" "}
              <Link
                href="/api/health"
                className="font-semibold text-[#FCD34D] underline underline-offset-2"
              >
                /api/health
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
