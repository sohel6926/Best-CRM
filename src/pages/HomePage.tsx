import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  CLOSING_CTA,
  CRM_PRODUCTS,
  HERO_CONTENT,
  PACKAGES_BANNER,
  PRICING_PLANS,
  STATS_ROW,
  WHY_CHOOSE_ITEMS,
} from '../data/content';
import { useApp } from '../context/AppContext';
import { useAdmin } from '../context/AdminContext';
import { CrmIcon, getPastelTileClasses } from '../components/CrmIcon';
import { HeroDashboardMockup } from '../components/Mockups';
import {
  AnimatedCounter,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';

const PRODUCT_TOUR_ROWS = [
  {
    id: 'tour-1',
    badge: '01 · Catering, Hotels & Bakeries',
    title: 'Never Miss a Booking, Room Check-In, or Custom Cake Order',
    description:
      'Replace messy Excel sheets and WhatsApp chaos with one organized system. Generate per-plate catering quotes with BEO job sheets, manage hotel room tape charts, and track bakery oven batches & custom cake pre-orders.',
    bullets: [
      'Date-clash prevention for weddings, halls & vehicles',
      'Instant GST quotations, advance tracking & balance reminders',
      'Live hotel check-in, housekeeping & dining POS billing',
    ],
    image: '/images/industries-showcase.jpg',
    imageAlt: 'Catering buffets, luxury hotel lobby, and artisan bakery',
    link: '/catering-crm',
    cta: 'Try Catering & Hotel CRM',
  },
  {
    id: 'tour-2',
    badge: '02 · Cloud Kitchens & Pickle Makers',
    title: 'Control Every Order, Recipe Cost & Raw Material Batch',
    description:
      'Run multiple virtual brands from one kitchen without losing track of food cost. Sync Swiggy/Zomato orders, monitor bharani curing or cooking stations, and stop wastage before it eats into your profit.',
    bullets: [
      'Multi-brand KDS order queue with prep SLA tracking',
      'Recipe BOM costing & automatic >8% food waste alerts',
      'FEFO expiry lock so expired stock can never be issued',
    ],
    image: '/images/kitchen-ops.jpg',
    imageAlt: 'Cloud kitchen chefs and pickle packaging station',
    link: '/cloud-kitchen-crm',
    cta: 'Try Cloud Kitchen CRM',
  },
  {
    id: 'tour-3',
    badge: '03 · Hostels, Mess & Daily Tiffin',
    title: 'Automate Daily Meal Counts, Bed Allocation & Monthly Rent',
    description:
      'Know the exact number of tiffins to cook every morning after subscriber pauses. Manage hostel rooms, electricity meter billing, morning/evening tiffin slots, and walk-in counter token POS effortlessly.',
    bullets: [
      'Morning, Afternoon, Evening & Night tiffin slot cutoffs',
      'Automatic hostel rent, security deposit & mess fee reminders',
      'Area-wise delivery rider sheets & prepaid wallet tracking',
    ],
    image: '/images/hostel-tiffin-banner.jpg',
    imageAlt: 'Hostel dining hall and stainless steel tiffin dispatch',
    link: '/tiffin-crm',
    cta: 'Try Tiffin & Hostel CRM',
  },
  {
    id: 'tour-4',
    badge: '04 · Staff Attendance, Salaries & GST',
    title: 'Manage Team Attendance, Bhatta Wages & Monthly Accounts in Minutes',
    description:
      'No more manual registers on payday. Track daily check-ins, overtime hours, and cash advances for chefs, riders, and wardens—then disburse net salaries and export GSTR-1 reports in one click.',
    bullets: [
      'Daily attendance & overtime logs across every CRM',
      'Automatic advance deduction & bank/UPI salary vouchers',
      'Month lock, 3-way purchase matching & GSTR-1 export',
    ],
    image: '/images/analytics-mobile-banner.jpg',
    imageAlt: 'Owner reviewing sales, GST, and staff attendance on mobile and laptop',
    link: '/admin',
    cta: 'Explore Admin & Payroll',
  },
  {
    id: 'tour-5',
    badge: '05 · 17 Job Roles & Mobile Offline App',
    title: 'Total Owner Control—Even When Staff Work Without Internet',
    description:
      'Protect your business numbers with 17 role-based permissions. Hide sensitive profit and salary figures from floor staff, enforce buyer ≠ receiver ≠ payer controls, and switch between English, Telugu & Hindi.',
    bullets: [
      '24 mobile screens with offline queue & auto-sync',
      'Double-click guard prevents duplicate payments or stock entries',
      'Available in English, తెలుగు (Telugu) & हिन्दी (Hindi)',
    ],
    image: '/images/hero-crm.jpg',
    imageAlt: 'Manager reviewing live operations on tablet in kitchen',
    link: '/download',
    cta: 'See Mobile App & Security',
  },
];

const CUSTOMER_REVIEWS = [
  {
    name: 'Srikanth Varma',
    role: 'Director, Swastik Royal Caterers (Hyderabad)',
    crm: 'Catering CRM',
    crmLink: '/catering-crm',
    avatar: '/images/review-1.jpg',
    rating: 5,
    before: 'Manual Excel guesses & missed advances',
    after: '10-min BEOs, vessel sheets & bhatta',
    quote:
      'Before bestCRM, we used to lose ₹40,000+ every wedding season due to manual grocery guesses and missed advance follow-ups. Now our BEO sheets, vessel loading, and staff bhatta settle in 10 minutes.',
    impact: 'Saved 14 hrs/week',
  },
  {
    name: 'Col. R. S. Rathore',
    role: 'Managing Warden, Sri Sai Residency Hostels (Bengaluru)',
    crm: 'Hostel CRM',
    crmLink: '/hostel-crm',
    avatar: '/images/review-2.jpg',
    rating: 5,
    before: 'Paper registers for 180 beds & power',
    after: 'Auto WhatsApp rent & meter billing',
    quote:
      'Managing 180 beds, electricity meter readings, and mess attendance on paper was a nightmare. With bestCRM, rent reminders go out on WhatsApp automatically and 96% of dues clear before the 5th.',
    impact: '96% On-Time Rent',
  },
  {
    name: 'Ananya Reddy',
    role: 'Founder, SpiceBowl Cloud Kitchens',
    crm: 'Cloud Kitchen CRM',
    crmLink: '/cloud-kitchen-crm',
    avatar: '/images/review-3.jpg',
    rating: 5,
    before: 'High spoilage across 3 virtual brands',
    after: 'FEFO alerts & >8% waste lock',
    quote:
      'Running 3 virtual brands from one kitchen became effortless. The FEFO stock alerts and >8% waste warning cut our raw material spoilage in half within the very first month.',
    impact: 'Waste cut by 48%',
  },
  {
    name: 'Venkatesh Rao',
    role: 'Owner, Annapurna Tiffin Center (Vijayawada)',
    crm: 'Tiffin CRM',
    crmLink: '/tiffin-crm',
    avatar: '/images/review-4.jpg',
    rating: 5,
    before: 'Morning rush errors & rider confusion',
    after: 'Live tiffin slots, POS & Telugu UI',
    quote:
      'Morning tiffin slots, walk-in token billing, and rider routes all run smoothly on one screen. Even our kitchen staff love using the Telugu interface for daily attendance.',
    impact: '320+ Daily Tiffins',
  },
  {
    name: 'Raghavendra Naidu',
    role: 'General Manager, Grand Residency Hotel',
    crm: 'Hotel CRM',
    crmLink: '/hotel-crm',
    avatar: '/images/review-5.jpg',
    rating: 5,
    before: 'Double-booked rooms & slow checkouts',
    after: 'Live tape chart & 1-click GST folios',
    quote:
      'Our front desk, housekeeping, and dining POS finally talk to each other. Express check-ins take under 60 seconds and night audits close with zero discrepancies.',
    impact: '88% Occupancy',
  },
  {
    name: 'Kavitha Devi',
    role: 'Founder, Guntur Avakaya & Pickles Co.',
    crm: 'Pickles CRM',
    crmLink: '/picklesales-crm',
    avatar: '/images/review-6.jpg',
    rating: 5,
    before: 'Lost track of bharani curing & dealers',
    after: 'Batch curing logs & NRI export tracking',
    quote:
      'Separating retail jar orders from supermarket wholesale and tracking bharani curing batches made scaling effortless. Our festive dispatch never misses a deadline now.',
    impact: '2,500+ Jars/Mo',
  },
  {
    name: 'Meghana Sharma',
    role: 'Owner, OvenCraft Bakery & Campus Canteens',
    crm: 'Bakery & Canteens CRM',
    crmLink: '/bakery-canteen-crm',
    avatar: '/images/review-7.jpg',
    rating: 5,
    before: 'Expired pastries & canteen billing leaks',
    after: 'FEFO shelf-life & campus meal tracking',
    quote:
      'Managing 1,000+ daily college canteen meals alongside custom birthday cake pre-orders used to be hectic. Now every oven batch, cake pickup, and canteen invoice is crystal clear.',
    impact: '1,070+ Meals/Day',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { openDemoModal } = useApp();
  const { siteConfig } = useAdmin();

  useEffect(() => {
    PRODUCT_TOUR_ROWS.forEach((row) => {
      const img = new Image();
      img.src = row.image;
    });
    CUSTOMER_REVIEWS.forEach((rev) => {
      const img = new Image();
      img.src = rev.avatar;
    });
  }, []);

  const heroEyebrow = siteConfig.heroEyebrow || HERO_CONTENT.eyebrow;
  const heroTitle = siteConfig.heroTitle || HERO_CONTENT.title;
  const heroDescription = siteConfig.heroDescription || HERO_CONTENT.description;

  return (
    <div className="overflow-x-hidden">
      {/* 1. Original Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F3EEFF] via-[#FAF8FF] to-white pt-8 pb-8 sm:pt-10 sm:pb-10">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[440px] rounded-full bg-[#EDE9FE]/70 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-0 h-[360px] w-[360px] rounded-full bg-[#F3EEFF]/90 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 hero-entrance">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD6FE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5B21B6] shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
                {heroEyebrow}
              </span>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-5xl lg:text-[52px] lg:leading-[1.12] [text-wrap:balance]">
                {heroTitle}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
                {heroDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/packages"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_25px_-8px_rgba(91,33,182,0.55)] transition hover:bg-[#4C1D95] active:scale-[0.98]"
                >
                  <span>{HERO_CONTENT.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => openDemoModal('Demo Request')}
                  className="inline-flex items-center justify-center rounded-xl border border-[#C4B5FD] bg-white px-6 py-3.5 text-sm font-semibold text-[#5B21B6] transition hover:bg-[#F3EEFF] active:scale-[0.98] cursor-pointer"
                >
                  {HERO_CONTENT.secondaryCta}
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                {HERO_CONTENT.chips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E9D5FF] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#1E1B4B]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Mockup */}
            <div className="lg:col-span-6 hero-entrance-delayed">
              <HeroDashboardMockup />
            </div>
          </div>
        </div>
      </section>

      {/* 2. What We Offer — Clear Value Strip */}
      <section className="py-10 bg-white border-t border-[#F3EEFF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-[#F3EEFF] px-3.5 py-1 text-xs font-semibold text-[#5B21B6]">
              What Is bestCRM?
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-4xl">
              Built for Food, Hospitality & Accommodation Businesses
            </h2>
            <p className="mt-2.5 text-base text-[#475569]">
              Instead of forcing you to learn generic software, we give you a ready-made CRM tailored to your exact daily operations.
            </p>
          </ScrollReveal>

          <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <StaggerItem key={item.id}>
                <div className="card-surface h-full p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(91,33,182,0.16)]">
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${getPastelTileClasses(
                      item.accent
                    )}`}
                  >
                    <CrmIcon name={item.icon} className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#1E1B4B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 3. Sequential Animated Product Tour (Left Side Information + Right Side Image) */}
      <section className="py-10 sm:py-14 bg-[#FAF8FF] border-y border-[#EDE9FE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
          <ScrollReveal className="text-center max-w-2xl mx-auto">
            <span className="inline-block rounded-full bg-white border border-[#DDD6FE] px-3.5 py-1 text-xs font-bold text-[#5B21B6]">
              See How Every Workflow Gets Automated
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#1E1B4B] sm:text-4xl">
              One Platform, Every Department Connected
            </h2>
          </ScrollReveal>

          {PRODUCT_TOUR_ROWS.map((row) => (
            <div
              key={row.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-[26px] border border-[#E9D5FF] bg-white p-6 sm:p-8 shadow-[0_16px_40px_-18px_rgba(76,29,149,0.12)]"
            >
              {/* Left Side: Information */}
              <motion.div
                initial={{ opacity: 0, x: -36 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 space-y-4"
              >
                <span className="inline-block rounded-full bg-[#EDE9FE] px-3.5 py-1 text-xs font-extrabold text-[#5B21B6]">
                  {row.badge}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] leading-tight">
                  {row.title}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                  {row.description}
                </p>
                <ul className="space-y-2 pt-1">
                  {row.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-[#1E1B4B]">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Link
                    to={row.link}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#4C1D95] transition"
                  >
                    <span>{row.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>

              {/* Right Side: Unmasked Crisp Image */}
              <motion.div
                initial={{ opacity: 0, x: 36, scale: 0.97 }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6"
              >
                <div className="group overflow-hidden rounded-2xl border border-[#DDD6FE] shadow-md">
                  <img
                    src={row.image}
                    alt={row.imageAlt}
                    loading="eager"
                    decoding="async"
                    className="h-64 sm:h-80 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Continuous Smooth Sliding CRM Showcase Strip */}
      <section id="industry-crms" className="bg-white py-10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-[#F3EEFF] px-3.5 py-1 text-xs font-semibold text-[#5B21B6]">
              Ready-Made Industry CRMs
            </span>
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
              Pick Your Business Workspace
            </h2>
          </div>
          <Link
            to="/checkout"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B21B6] hover:text-[#4C1D95]"
          >
            <span>Start with your CRM</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <motion.div
          className="flex gap-5 w-max px-4"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
        >
          {[...CRM_PRODUCTS, ...CRM_PRODUCTS].map((crm, index) => (
            <Link
              key={`${crm.id}-${index}`}
              to={`/crms/${crm.id}`}
              className="w-[290px] shrink-0 rounded-[20px] border border-[#E9D5FF] bg-[#FAF8FF]/60 p-5 shadow-xs hover:border-[#7C3AED] hover:bg-white hover:-translate-y-1 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#5B21B6]">
                    <CrmIcon name={crm.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#1E1B4B]">{crm.name}</h3>
                </div>
                <p className="mt-3 text-xs text-[#64748B] line-clamp-2">{crm.shortDesc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#EDE9FE] flex items-center justify-between text-xs font-bold text-[#7C3AED]">
                <span>{crm.tags[0]}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </motion.div>
      </section>

      {/* 5. Real-Time Customer Reviews & Experience */}
      <section className="py-12 sm:py-14 bg-gradient-to-b from-[#FAF8FF] via-white to-[#FAF8FF] border-y border-[#EDE9FE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DDD6FE] px-4 py-1.5 text-xs font-bold text-[#5B21B6] shadow-2xs">
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <span>4.9 / 5.0 Average Rating · 500+ Verified Teams</span>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold text-[#1E1B4B] sm:text-4xl">
              How Business Owners Simplified Their Daily Work
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#475569]">
              Real before-and-after results from catering directors, hostel wardens, cloud kitchen founders, and tiffin owners.
            </p>
          </ScrollReveal>

          {/* Smooth Hover-Pausable 4-Card Continuous Glide across All 7 CRMs */}
          <div className="mt-10 overflow-hidden py-2">
            <div className="review-track flex gap-5 w-max">
              {[...CUSTOMER_REVIEWS, ...CUSTOMER_REVIEWS].map((rev, idx) => (
                <div
                  key={`${rev.name}-${idx}`}
                  className="group relative h-[460px] w-[290px] sm:w-[300px] shrink-0 overflow-hidden rounded-[24px] border border-[#DDD6FE] bg-black shadow-[0_18px_40px_-15px_rgba(30,27,75,0.28)] transition-transform duration-300 hover:-translate-y-2"
                >
                  {/* Top >60% Clear Image Area */}
                  <img
                    src={rev.avatar}
                    alt={rev.name}
                    loading="eager"
                    decoding="sync"
                    className="h-[64%] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Top-Right Impact Pill */}
                  <span className="absolute top-3.5 right-3.5 rounded-full bg-emerald-500/95 backdrop-blur-xs px-3 py-1 text-[10px] font-extrabold text-white shadow-sm">
                    {rev.impact}
                  </span>

                  {/* Bottom Black Gradient for Review & Details */}
                  <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-black via-black/90 to-transparent flex flex-col justify-end p-5 text-white">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-gray-100 line-clamp-4">
                      "{rev.quote}"
                    </p>

                    <div className="mt-3 pt-3 border-t border-white/15 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-extrabold text-white truncate">{rev.name}</p>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        </div>
                        <p className="text-[11px] text-gray-300 truncate">{rev.role}</p>
                      </div>
                      <Link
                        to={rev.crmLink}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-[#7C3AED] px-2.5 py-1 text-[10px] font-bold text-white transition shrink-0"
                      >
                        <span>{rev.crm.replace(' CRM', '')}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Packages Banner */}
      <section className="py-8 sm:py-10 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#7C3AED] px-6 py-12 text-white shadow-[0_24px_60px_-15px_rgba(76,29,149,0.45)] sm:px-12 lg:px-14">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#EDE9FE]">
                    Pricing & Plans
                  </span>
                  <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    {PACKAGES_BANNER.title}
                  </h2>
                  <p className="mt-3 max-w-lg text-base leading-relaxed text-[#EDE9FE]">
                    {PACKAGES_BANNER.subtitle}
                  </p>
                  <div className="mt-7">
                    <Link
                      to="/packages"
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#4C1D95] shadow-md transition hover:bg-[#F3EEFF] active:scale-[0.98]"
                    >
                      <span>{PACKAGES_BANNER.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 items-end">
                    {PRICING_PLANS.map((plan) => (
                      <div
                        key={plan.id}
                        className={`rounded-2xl p-4 transition duration-200 hover:-translate-y-1.5 ${
                          plan.highlighted
                            ? 'bg-white text-[#1E1B4B] shadow-xl sm:-translate-y-2 border-2 border-[#DDD6FE]'
                            : 'bg-white/12 text-white border border-white/20 backdrop-blur-xs'
                        }`}
                      >
                        {plan.badge && (
                          <span className="mb-2 inline-block rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                            {plan.badge}
                          </span>
                        )}
                        <p className={`text-sm font-bold ${plan.highlighted ? 'text-[#1E1B4B]' : 'text-white'}`}>
                          {plan.name}
                        </p>
                        <p className={`mt-1 text-xl font-extrabold tabular-nums ${plan.highlighted ? 'text-[#5B21B6]' : 'text-white'}`}>
                          {plan.priceLabel}
                          {plan.monthlyPrice !== null && (
                            <span className="text-xs font-medium opacity-75">/mo</span>
                          )}
                        </p>
                        <ul className="mt-3 space-y-1.5 text-[11px] opacity-90">
                          {plan.features.slice(0, 3).map((feat) => (
                            <li key={feat} className="flex items-center gap-1.5">
                              <CheckCircle2
                                className={`h-3 w-3 shrink-0 ${
                                  plan.highlighted ? 'text-[#16A34A]' : 'text-[#BBF7D0]'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Stats Row */}
      <section className="py-6 sm:py-8 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerGrid className="grid grid-cols-2 gap-6 rounded-[20px] border border-[#EDE9FE] bg-[#FAF8FF] p-8 sm:grid-cols-4">
            {STATS_ROW.map((stat, idx) => (
              <StaggerItem key={stat.label} className="text-center">
                <p className="text-3xl font-extrabold tracking-tight text-[#5B21B6] sm:text-4xl tabular-nums">
                  <AnimatedCounter value={stat.value} delay={idx * 0.08} />
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#475569]">{stat.label}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. Closing CTA */}
      <section className="py-8 sm:py-10 bg-gradient-to-b from-white to-[#F3EEFF]/65">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 rounded-[24px] border border-[#DDD6FE] bg-white p-8 shadow-[0_20px_50px_-18px_rgba(76,29,149,0.14)] sm:p-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E1B4B]">
                  {CLOSING_CTA.title}
                </h2>
                <p className="mt-2 max-w-xl text-sm sm:text-base text-[#475569]">
                  {CLOSING_CTA.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#4C1D95] active:scale-[0.98] cursor-pointer"
                >
                  <span>{CLOSING_CTA.buttonLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => openDemoModal('Demo Request')}
                  className="inline-flex items-center justify-center rounded-xl border border-[#C4B5FD] bg-white px-6 py-3.5 text-sm font-semibold text-[#5B21B6] transition hover:bg-[#F3EEFF] cursor-pointer"
                >
                  Request Demo
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
