import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  BookMarked,
  Building2,
  ChevronRight,
  Home,
  Landmark,
  LogOut,
  School,
  Settings,
  X,
} from 'lucide-react';
import { MenuKey, SchoolSettings } from '../types/attendance';

interface SidebarProps {
  activeMenu: MenuKey;
  settings: SchoolSettings;
  mobileOpen: boolean;
  onSelectMenu: (menu: MenuKey) => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export function Sidebar({
  activeMenu,
  settings,
  mobileOpen,
  onSelectMenu,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const [avatarError, setAvatarError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const primaryItems: Array<{
    key: MenuKey;
    label: string;
    icon: typeof Home;
    hasSubIndicator?: boolean;
  }> = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'pulang_sekolah', label: 'Pulang Sekolah', icon: School },
    { key: 'diniyah', label: 'Diniyah', icon: BookOpen },
    { key: 'jamaah', label: 'Jamaah', icon: Landmark, hasSubIndicator: true },
    { key: 'ngaji_wethon', label: 'Ngaji Wethon', icon: BookMarked },
  ];

  const secondaryItems: Array<{
    key: MenuKey;
    label: string;
    icon: typeof BarChart3;
  }> = [
    { key: 'laporan', label: 'Laporan', icon: BarChart3 },
    { key: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  const handleNavClick = (menu: MenuKey) => {
    onSelectMenu(menu);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col bg-[#1E293B] text-slate-200 select-none">
      {/* Brand Header with Official Logo */}
      <div className="flex items-center justify-between border-b border-slate-700/70 px-5 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-xs">
            {!logoError ? (
              <img
                src="/assets/aistudio/images_e3489f45.png"
                alt="Logo PP. Abu Dzarrin Al Ridlwan"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <Building2 className="h-5 w-5 text-slate-800" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              Absensi Pesantren
            </p>
            <p className="truncate text-xs text-slate-300">
              {settings.schoolName}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-700/60 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Admin Profile Block */}
      <div className="border-b border-slate-700/70 px-5 py-4">
        <div className="flex items-center gap-3">
          {!avatarError ? (
            <img
              src="/src/assets/images/avatar_admin_pesantren_1794815943183.jpg"
              alt={settings.adminName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-11 w-11 shrink-0 rounded-lg border border-slate-600 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-600 bg-slate-700 text-xs font-bold text-white">
              AD
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {settings.adminName}
            </p>
            <p className="text-xs text-slate-300">{settings.adminRole}</p>
            <p className="mt-0.5 text-[11px] font-mono text-slate-400 tabular-nums">
              {settings.adminId}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          const active = activeMenu === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavClick(item.key)}
              className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.hasSubIndicator && (
                <ChevronRight
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-white' : 'text-slate-400'
                  }`}
                />
              )}
            </button>
          );
        })}

        <div className="my-3 border-t border-slate-700/70" />

        {secondaryItems.map((item) => {
          const Icon = item.icon;
          const active = activeMenu === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavClick(item.key)}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 whitespace-nowrap transition-colors hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
