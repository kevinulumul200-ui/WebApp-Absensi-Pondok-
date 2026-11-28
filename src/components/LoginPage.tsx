import { FormEvent, PointerEvent, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Landmark,
  LogIn,
  ShieldAlert,
} from 'lucide-react';
import { SchoolSettings } from '../types/attendance';

interface LoginPageProps {
  settings: SchoolSettings;
  onLoginSuccess: () => void;
}

const SLIDER_IMAGES = [
  {
    src: '/assets/aistudio/profil_cfdee299.jpg',
    alt: 'Profil Pondok Pesantren Abu Dzarrin Al Ridlwan',
    label: 'Profil Pesantren',
  },
  {
    src: '/assets/aistudio/profil2_09b9282a.jpg',
    alt: 'Visi dan Misi Pondok Pesantren Abu Dzarrin Al Ridlwan',
    label: 'Visi dan Misi',
  },
  {
    src: '/assets/aistudio/profil3_72f46d17.jpg',
    alt: 'Sejarah Berdirinya Pondok Pesantren Abu Dzarrin Al Ridlwan',
    label: 'Sejarah Berdirinya',
  },
];

export function LoginPage({ settings, onLoginSuccess }: LoginPageProps) {
  const [adminIdInput, setAdminIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [logoError, setLogoError] = useState(false);

  // Image Slider State
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const dragStartXRef = useRef<number | null>(null);
  const containerWidthRef = useRef<number>(1);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  // Gentle auto-slide; pauses on hover, active drag, or manual interaction
  useEffect(() => {
    if (isHovered || isDragging || manualPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDER_IMAGES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isHovered, isDragging, manualPaused]);

  const goToSlide = (index: number, isManual = true) => {
    const wrapped = (index + SLIDER_IMAGES.length) % SLIDER_IMAGES.length;
    setActiveSlide(wrapped);
    if (isManual) {
      setManualPaused(true);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartXRef.current = e.clientX;
    containerWidthRef.current = sliderContainerRef.current?.offsetWidth || 400;
    setIsDragging(true);
    setDragOffset(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    setDragOffset(delta);
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    const threshold = Math.min(80, containerWidthRef.current * 0.16);

    if (delta <= -threshold) {
      goToSlide(activeSlide + 1, true);
    } else if (delta >= threshold) {
      goToSlide(activeSlide - 1, true);
    }

    dragStartXRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalizedId = adminIdInput.trim().toLowerCase();
    const validIds = ['0001', 'id 0001', 'admin'];
    if (!validIds.includes(normalizedId) || passwordInput !== 'admin123') {
      setErrorMessage(
        'ID Admin atau kata sandi tidak sesuai. Gunakan ID 0001 dan sandi admin123.'
      );
      return;
    }
    setErrorMessage('');
    onLoginSuccess();
  };

  const handleFillDemo = () => {
    setAdminIdInput('0001');
    setPasswordInput('admin123');
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F7F6] lg:flex">
      {/* Left Flush Full-Height (100vh) 1:1 Interactive 3-Image Carousel */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0 lg:aspect-square lg:max-w-[54vw] m-0 p-0"
      >
        <div
          ref={sliderContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          aria-roledescription="carousel"
          aria-label="Profil, Visi Misi, dan Sejarah Pondok Pesantren"
          className={`relative h-full w-full overflow-hidden select-none touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Slider Track — 100% Uncropped 1:1 Posters */}
          <div
            className={`flex h-full w-full ${
              isDragging
                ? 'transition-none'
                : 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
            }`}
            style={{
              transform: `translate3d(calc(-${activeSlide * 100}% + ${dragOffset}px), 0, 0)`,
            }}
          >
            {SLIDER_IMAGES.map((slide) => (
              <div
                key={slide.src}
                className="flex h-full w-full shrink-0 items-center justify-center"
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain pointer-events-none select-none"
                />
              </div>
            ))}
          </div>

          {/* Minimalist Semi-Transparent Edge Arrows */}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => goToSlide(activeSlide - 1, true)}
            aria-label="Slide sebelumnya"
            className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/40 text-white opacity-60 backdrop-blur-xs transition-all hover:bg-slate-900/70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => goToSlide(activeSlide + 1, true)}
            aria-label="Slide berikutnya"
            className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/40 text-white opacity-60 backdrop-blur-xs transition-all hover:bg-slate-900/70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Dots Indicator Only — Centered Directly Above Built-in Green Poster Footer */}
          <div
            className="absolute bottom-[9%] left-1/2 z-20 flex -translate-x-1/2 items-center justify-center gap-2 rounded-full bg-slate-900/25 px-2.5 py-1.5 backdrop-blur-[2px]"
            role="tablist"
            aria-label="Pilih slide profil"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {SLIDER_IMAGES.map((slide, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Lihat ${slide.label}`}
                  onClick={() => goToSlide(idx, true)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-6 bg-white shadow-xs'
                      : 'w-2 bg-white/55 hover:bg-white/85'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Centered Login Area with Subtle Islamic Geometric & Botanical Ornaments */}
      <div className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden bg-[#F5F7F6] px-6 py-12 lg:px-12">
        {/* 1. Top-Right Traditional Islamic Mandala / Rosette (Ultra-Low Opacity) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          fill="none"
          className="pointer-events-none select-none absolute -top-14 -right-14 h-96 w-96 text-[#0F6B4B] opacity-[0.06]"
        >
          <g transform="translate(220 140)">
            <circle cx="0" cy="0" r="148" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="0" cy="0" r="126" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="96" stroke="currentColor" strokeWidth="1" />
            <circle cx="0" cy="0" r="64" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="28" stroke="currentColor" strokeWidth="1" />
            {[0, 30, 60, 90, 120, 150].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <rect
                  x="-88"
                  y="-88"
                  width="176"
                  height="176"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
                <path
                  d="M0 -126 Q22 -70 0 -28 Q-22 -70 0 -126 Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M0 126 Q22 70 0 28 Q-22 70 0 126 Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </g>
            ))}
          </g>
        </svg>

        {/* 2. Top Cascading Thin Aesthetic Floral Garland & Blossoms */}
        <svg
          aria-hidden="true"
          viewBox="0 0 720 190"
          fill="none"
          preserveAspectRatio="xMidYMin slice"
          className="pointer-events-none select-none absolute inset-x-0 top-0 h-44 w-full text-[#347B63] opacity-[0.23]"
        >
          {/* Delicate sweeping upper canopy arch */}
          <path
            d="M-10 8 C120 42, 230 14, 360 32 C490 14, 600 42, 730 8"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Center-left hanging delicate floral tendril */}
          <path
            d="M210 0 C216 26, 200 50, 214 78"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M212 24 C198 18, 190 26, 196 34 C204 34, 210 30, 212 24 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M208 46 C222 40, 230 48, 224 56 C216 56, 210 52, 208 46 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          {/* Small jasmine blossom on center-left tendril */}
          <g transform="translate(214 82)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                d="M0 0 C3 -5, 4 -11, 0 -13 C-4 -11, -3 -5, 0 0 Z"
                fill="#F5F7F6"
                fillOpacity="0.85"
                stroke="currentColor"
                strokeWidth="0.9"
              />
            ))}
            <circle cx="0" cy="0" r="2.2" fill="currentColor" fillOpacity="0.6" />
          </g>

          {/* Subtle center top micro-sprig (stays well above brand header) */}
          <path
            d="M360 0 C358 18, 366 30, 360 46"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M360 18 C348 13, 342 20, 347 26 C354 26, 358 23, 360 18 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <path
            d="M362 30 C374 25, 380 32, 375 38 C368 38, 364 35, 362 30 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <circle cx="360" cy="50" r="2.4" stroke="currentColor" strokeWidth="0.9" />

          {/* Center-right hanging delicate floral tendril */}
          <path
            d="M510 0 C504 28, 520 52, 506 82"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M508 26 C522 20, 530 28, 524 36 C516 36, 510 32, 508 26 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M512 48 C498 42, 490 50, 496 58 C504 58, 510 54, 512 48 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          {/* Small jasmine blossom on center-right tendril */}
          <g transform="translate(506 86)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                d="M0 0 C3 -5, 4 -11, 0 -13 C-4 -11, -3 -5, 0 0 Z"
                fill="#F5F7F6"
                fillOpacity="0.85"
                stroke="currentColor"
                strokeWidth="0.9"
              />
            ))}
            <circle cx="0" cy="0" r="2.2" fill="currentColor" fillOpacity="0.6" />
          </g>

          {/* Soft floating pollen/bud accents along top */}
          <circle cx="272" cy="30" r="1.6" fill="currentColor" opacity="0.55" />
          <circle cx="284" cy="40" r="1.1" fill="currentColor" opacity="0.4" />
          <circle cx="448" cy="30" r="1.6" fill="currentColor" opacity="0.55" />
          <circle cx="436" cy="40" r="1.1" fill="currentColor" opacity="0.4" />
        </svg>

        {/* 3. Top-Left Corner Fine Botanical & Floral Spray */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none select-none absolute top-0 left-0 h-56 w-56 text-[#2F755D] opacity-[0.24]"
        >
          {/* Main gracefully arching branch */}
          <path
            d="M-6 28 C44 36, 86 68, 128 124"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          {/* Secondary downward drooping stem */}
          <path
            d="M36 40 C26 88, 34 134, 58 178"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Upper horizontal stem */}
          <path
            d="M52 46 C96 28, 140 24, 186 38"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Slender veined leaves along branches */}
          <path
            d="M16 74 C4 84, 4 98, 14 108 C24 98, 26 84, 16 74 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M34 114 C50 112, 62 122, 62 134 C48 134, 38 126, 34 114 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M44 148 C28 152, 22 164, 28 176 C40 170, 46 160, 44 148 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M92 34 C96 18, 110 12, 122 18 C116 30, 104 36, 92 34 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M138 28 C148 40, 162 44, 174 38 C164 26, 150 22, 138 28 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M78 72 C96 66, 110 74, 114 88 C98 90, 84 84, 78 72 Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M96 92 C82 104, 80 120, 90 130 C102 120, 104 104, 96 92 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="0.95"
          />

          {/* Primary delicate 5-petal blossom */}
          <g transform="translate(64 56)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                d="M0 0 C5 -7, 8 -18, 0 -22 C-8 -18, -5 -7, 0 0 Z"
                fill="#F5F7F6"
                fillOpacity="0.88"
                stroke="currentColor"
                strokeWidth="1"
              />
            ))}
            <circle cx="0" cy="0" r="4" fill="#F5F7F6" stroke="currentColor" strokeWidth="0.95" />
            <circle cx="0" cy="0" r="1.5" fill="currentColor" />
          </g>

          {/* Secondary smaller blossom */}
          <g transform="translate(130 128)">
            {[18, 90, 162, 234, 306].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                d="M0 0 C3.5 -5, 5 -12, 0 -15 C-5 -12, -3.5 -5, 0 0 Z"
                fill="#F5F7F6"
                fillOpacity="0.85"
                stroke="currentColor"
                strokeWidth="0.95"
              />
            ))}
            <circle cx="0" cy="0" r="2.3" fill="currentColor" fillOpacity="0.6" />
          </g>

          {/* Delicate flower buds & fine dots */}
          <path
            d="M186 38 C194 34, 200 38, 198 44 C192 46, 187 42, 186 38 Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M58 178 C62 186, 58 193, 52 192 C50 186, 53 180, 58 178 Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <circle cx="152" cy="96" r="1.6" fill="currentColor" opacity="0.5" />
          <circle cx="114" cy="54" r="1.3" fill="currentColor" opacity="0.45" />
          <circle cx="72" cy="154" r="1.5" fill="currentColor" opacity="0.45" />
        </svg>

        {/* 4. Top-Right Corner Fine Botanical & Floral Spray */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none select-none absolute top-0 right-0 h-56 w-56 text-[#2F755D] opacity-[0.24]"
        >
          <g transform="translate(240 0) scale(-1 1)">
            {/* Main gracefully arching branch */}
            <path
              d="M-6 24 C48 34, 92 70, 134 128"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            {/* Secondary downward drooping stem */}
            <path
              d="M34 38 C24 88, 32 138, 56 184"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Upper horizontal stem */}
            <path
              d="M54 44 C98 26, 144 22, 192 36"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Slender veined leaves */}
            <path
              d="M18 76 C6 86, 6 100, 16 110 C26 100, 28 86, 18 76 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M34 116 C50 114, 62 124, 62 136 C48 136, 38 128, 34 116 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M44 152 C28 156, 22 168, 28 180 C40 174, 46 164, 44 152 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M94 32 C98 16, 112 10, 124 16 C118 28, 106 34, 94 32 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M142 26 C152 38, 166 42, 178 36 C168 24, 154 20, 142 26 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M80 74 C98 68, 112 76, 116 90 C100 92, 86 86, 80 74 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />

            {/* Primary delicate 5-petal blossom */}
            <g transform="translate(66 56)">
              {[12, 84, 156, 228, 300].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C5 -7, 8 -18, 0 -22 C-8 -18, -5 -7, 0 0 Z"
                  fill="#F5F7F6"
                  fillOpacity="0.88"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              ))}
              <circle cx="0" cy="0" r="4" fill="#F5F7F6" stroke="currentColor" strokeWidth="0.95" />
              <circle cx="0" cy="0" r="1.5" fill="currentColor" />
            </g>

            {/* Secondary smaller blossom */}
            <g transform="translate(136 132)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C3.5 -5, 5 -12, 0 -15 C-5 -12, -3.5 -5, 0 0 Z"
                  fill="#F5F7F6"
                  fillOpacity="0.85"
                  stroke="currentColor"
                  strokeWidth="0.95"
                />
              ))}
              <circle cx="0" cy="0" r="2.3" fill="currentColor" fillOpacity="0.6" />
            </g>

            {/* Delicate buds & accent dots */}
            <path
              d="M192 36 C200 32, 206 36, 204 42 C198 44, 193 40, 192 36 Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <path
              d="M56 184 C60 192, 56 199, 50 198 C48 192, 51 186, 56 184 Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle cx="156" cy="96" r="1.6" fill="currentColor" opacity="0.5" />
            <circle cx="116" cy="52" r="1.3" fill="currentColor" opacity="0.45" />
          </g>
        </svg>

        {/* 5. Bottom-Left Islamic Geometric Mandala Near Slider Border (Ultra-Low Opacity) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 280"
          fill="none"
          className="pointer-events-none select-none absolute -bottom-14 -left-14 h-72 w-72 text-[#0F6B4B] opacity-[0.06]"
        >
          <g transform="translate(110 170)">
            <circle cx="0" cy="0" r="118" stroke="currentColor" strokeWidth="1" />
            <circle cx="0" cy="0" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="0" cy="0" r="52" stroke="currentColor" strokeWidth="1.2" />
            {[0, 45, 90, 135].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <rect
                  x="-76"
                  y="-76"
                  width="152"
                  height="152"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <polygon
                  points="0,-118 16,-36 118,0 16,36 0,118 -16,36 -118,0 -16,-36"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
              </g>
            ))}
          </g>
        </svg>

        {/* 6. Bottom-Left Corner Delicate Rising Floral Sprig */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none select-none absolute bottom-0 left-0 h-56 w-56 text-[#2F755D] opacity-[0.23]"
        >
          <g transform="translate(0 240) scale(1 -1)">
            {/* Graceful rising corner stem */}
            <path
              d="M-6 26 C42 36, 86 68, 126 120"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M32 36 C20 82, 26 130, 48 174"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M52 44 C98 28, 146 26, 194 42"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Slender natural leaves */}
            <path
              d="M16 74 C4 84, 4 98, 14 108 C24 98, 26 84, 16 74 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M32 114 C48 112, 60 122, 60 134 C46 134, 36 126, 32 114 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M96 34 C100 18, 114 12, 126 18 C120 30, 108 36, 96 34 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M144 30 C154 42, 168 46, 180 40 C170 28, 156 24, 144 30 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M78 72 C96 66, 110 74, 114 88 C98 90, 84 84, 78 72 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />

            {/* Corner 5-petal blossom */}
            <g transform="translate(64 56)">
              {[24, 96, 168, 240, 312].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C5 -7, 7.5 -17, 0 -21 C-7.5 -17, -5 -7, 0 0 Z"
                  fill="#F5F7F6"
                  fillOpacity="0.88"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              ))}
              <circle cx="0" cy="0" r="3.8" fill="#F5F7F6" stroke="currentColor" strokeWidth="0.95" />
              <circle cx="0" cy="0" r="1.4" fill="currentColor" />
            </g>

            {/* Secondary small blossom */}
            <g transform="translate(128 124)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C3.2 -4.5, 4.5 -11, 0 -13.5 C-4.5 -11, -3.2 -4.5, 0 0 Z"
                  fill="#F5F7F6"
                  fillOpacity="0.85"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
              ))}
              <circle cx="0" cy="0" r="2.1" fill="currentColor" fillOpacity="0.6" />
            </g>

            {/* Buds & subtle pollen dots */}
            <path
              d="M194 42 C202 38, 208 42, 206 48 C200 50, 195 46, 194 42 Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <path
              d="M48 174 C52 182, 48 189, 42 188 C40 182, 43 176, 48 174 Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle cx="150" cy="90" r="1.5" fill="currentColor" opacity="0.45" />
            <circle cx="88" cy="126" r="1.3" fill="currentColor" opacity="0.4" />
          </g>
        </svg>

        {/* 7. Bottom-Right Subtle Geometric Star Lattice (Ultra-Low Opacity) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 260"
          fill="none"
          className="pointer-events-none select-none absolute -bottom-8 -right-8 h-64 w-64 text-[#0F6B4B] opacity-[0.06]"
        >
          <defs>
            <pattern
              id="islamic-corner-lattice"
              x="0"
              y="0"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <rect
                x="14"
                y="14"
                width="36"
                height="36"
                stroke="currentColor"
                strokeWidth="1"
              />
              <rect
                x="14"
                y="14"
                width="36"
                height="36"
                transform="rotate(45 32 32)"
                stroke="currentColor"
                strokeWidth="1"
              />
              <circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="1" />
            </pattern>
            <radialGradient id="bottom-right-fade" cx="85%" cy="85%" r="75%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="65%" stopColor="white" stopOpacity="0.45" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id="bottom-right-mask">
              <rect width="260" height="260" fill="url(#bottom-right-fade)" />
            </mask>
          </defs>
          <rect
            width="260"
            height="260"
            fill="url(#islamic-corner-lattice)"
            mask="url(#bottom-right-mask)"
          />
        </svg>

        {/* 8. Bottom-Right Corner Delicate Rising Floral Sprig */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none select-none absolute bottom-0 right-0 h-56 w-56 text-[#2F755D] opacity-[0.23]"
        >
          <g transform="translate(240 240) scale(-1 -1)">
            {/* Graceful rising corner stem */}
            <path
              d="M-6 26 C44 36, 88 68, 128 122"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M34 38 C22 84, 28 132, 50 176"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M54 44 C100 28, 148 26, 196 40"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Slender natural leaves */}
            <path
              d="M18 76 C6 86, 6 100, 16 110 C26 100, 28 86, 18 76 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M34 116 C50 114, 62 124, 62 136 C48 136, 38 128, 34 116 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M96 34 C100 18, 114 12, 126 18 C120 30, 108 36, 96 34 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M144 30 C154 42, 168 46, 180 40 C170 28, 156 24, 144 30 Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="0.95"
            />
            <path
              d="M80 74 C98 68, 112 76, 116 90 C100 92, 86 86, 80 74 Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="0.95"
            />

            {/* Corner 5-petal blossom */}
            <g transform="translate(66 56)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C5 -7, 7.5 -17, 0 -21 C-7.5 -17, -5 -7, 0 0 Z"
                  fill="#F5F7F6"
                  fillOpacity="0.88"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              ))}
              <circle cx="0" cy="0" r="3.8" fill="#F5F7F6" stroke="currentColor" strokeWidth="0.95" />
              <circle cx="0" cy="0" r="1.4" fill="currentColor" />
            </g>

            {/* Secondary small blossom */}
            <g transform="translate(130 126)">
              {[18, 90, 162, 234, 306].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C3.2 -4.5, 4.5 -11, 0 -13.5 C-4.5 -11, -3.2 -4.5, 0 0 Z"
                  fill="#F5F7F6"
                  fillOpacity="0.85"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
              ))}
              <circle cx="0" cy="0" r="2.1" fill="currentColor" fillOpacity="0.6" />
            </g>

            {/* Buds & subtle pollen dots */}
            <path
              d="M196 40 C204 36, 210 40, 208 46 C202 48, 197 44, 196 40 Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <path
              d="M50 176 C54 184, 50 191, 44 190 C42 184, 45 178, 50 176 Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle cx="152" cy="92" r="1.5" fill="currentColor" opacity="0.45" />
            <circle cx="90" cy="128" r="1.3" fill="currentColor" opacity="0.4" />
          </g>
        </svg>

        <div className="relative z-10 flex w-full max-w-[432px] flex-col items-center">
          {/* Centered Top Brand Header Above Login Card */}
          <div className="flex items-center justify-center gap-3.5">
            <div className="flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-emerald-900/10 bg-white p-0.5 shadow-xs">
              {!logoError ? (
                <img
                  src="/assets/aistudio/images_e3489f45.png"
                  alt={`Logo ${settings.schoolName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Landmark className="h-5 w-5 text-[#0F6B4B]" />
              )}
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-normal tracking-[0.14em] text-slate-600">
                SISTEM INFORMASI
              </p>
              <p className="mt-0.5 text-base font-bold tracking-tight text-[#0F6B4B]">
                ABSENSI SANTRI
              </p>
            </div>
          </div>

          {/* Tasteful Thin Emerald Divider Between Brand Lockup and Login Card */}
          <div
            aria-hidden="true"
            className="my-5 flex w-56 items-center justify-center gap-2.5"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#0F6B4B]/40 to-[#0F6B4B]/60" />
            <svg
              viewBox="0 0 16 16"
              className="h-3 w-3 shrink-0 text-[#0F6B4B]/65"
              fill="currentColor"
            >
              <path d="M8 0.5 L10 6 L15.5 8 L10 10 L8 15.5 L6 10 L0.5 8 L6 6 Z" />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#0F6B4B]/40 to-[#0F6B4B]/60" />
          </div>

          {/* Floating Crisp White Login Card with Subtle Top Emerald Accent & Soft Voluminous Shadow */}
          <div className="w-full overflow-hidden rounded-2xl border border-emerald-950/10 border-t-2 border-t-[#0F6B4B]/75 bg-white/95 p-8 shadow-[0_22px_50px_-14px_rgba(15,107,75,0.14),0_8px_24px_-8px_rgba(15,23,42,0.07)] backdrop-blur-[2px] sm:p-9">
            {/* Simplified, Clean Header */}
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Selamat Datang
              </h2>
              <p className="text-sm leading-relaxed text-slate-500">
                Masuk untuk mengelola absensi santri PP Abu Dzarrin Al Ridwan.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="login-admin-id"
                  className="block text-xs font-semibold text-slate-700"
                >
                  ID Admin / Username
                </label>
                <input
                  id="login-admin-id"
                  type="text"
                  autoComplete="username"
                  placeholder="Contoh: 0001 atau admin"
                  value={adminIdInput}
                  onChange={(e) => setAdminIdInput(e.target.value)}
                  required
                  className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F6B4B] focus:outline-none focus:ring-2 focus:ring-[#0F6B4B]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Kata Sandi
                </label>
                <div className="relative mt-2">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F6B4B] focus:outline-none focus:ring-2 focus:ring-[#0F6B4B]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-1.5">
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F6B4B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B533A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B4B] focus-visible:ring-offset-2"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Masuk ke Dashboard</span>
                </button>
              </div>
            </form>

            <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Akun Pengurus Default
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 font-mono">
                    ID: 0001 · Sandi: admin123
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#0F6B4B]" />
                  <span>Isi Otomatis</span>
                </button>
              </div>
            </div>
          </div>

          {/* Traditional Ornamental Footer Divider Above Copyright */}
          <div
            aria-hidden="true"
            className="mt-7 mb-3 flex w-44 items-center justify-center gap-2 text-[#0F6B4B]/45"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-current" />
            <span className="h-1 w-1 rotate-45 bg-current" />
            <svg viewBox="0 0 20 12" className="h-2.5 w-4 shrink-0" fill="none">
              <path
                d="M1 6 C4 1, 7 1, 10 6 C13 11, 16 11, 19 6"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M1 6 C4 11, 7 11, 10 6 C13 1, 16 1, 19 6"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="h-1 w-1 rotate-45 bg-current" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-current" />
          </div>

          {/* Footer Copyright Outside Login Card */}
          <p className="text-center text-xs text-slate-500">
            © 2026 PP. Abu Dzarrin Al Ridwan. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
