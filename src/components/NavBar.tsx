import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

/*
 * DESIGN.md global-nav — persistent ultra-thin black bar, 44px tall,
 * nav-link typography (12px / 400 / -0.12px tracking).
 * Collapses to hamburger at ≤ 834px (tablet landscape breakpoint).
 * 移动端菜单：Esc 关闭、点击外部关闭、展开有轻微下滑动画。
 */
const NAV_ITEMS = [
  { to: '/', label: '首页', end: true },
  { to: '/work', label: '作品', end: false },
  { to: '/about', label: '关于', end: false },
  { to: '/contact', label: '联系', end: false },
];

function NavLinkClass({ isActive }: { isActive: boolean; isPending: boolean; isTransitioning: boolean }) {
  return `text-[14px] transition-colors ${
    isActive ? 'text-white' : 'text-white/75 hover:text-white'
  }`;
}

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const current = NAV_ITEMS.findIndex(item => pathname === item.to || pathname.startsWith(item.to + '/'));
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 bg-black text-white">
      <nav className="mx-auto flex h-11 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8">
        <Link
          viewTransition to="/"
          className="text-[13px] font-semibold tracking-[0.2em] text-white"
          onClick={() => setOpen(false)}
        >
          QI&nbsp;YU
        </Link>

        {/* Desktop links */}
        <div className="site-links ml-auto hidden min-[835px]:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink viewTransition key={item.to} to={item.to} end={item.end} className={NavLinkClass}>
              {item.label}
            </NavLink>
          ))}
          {current >= 0 && <span aria-hidden="true" className="nav-marker" style={{ transform: 'translateX(' + current * 100 + '%)' }} />}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label={open ? '关闭菜单' : '打开菜单'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="flex h-11 w-11 items-center justify-center text-white min-[835px]:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
              <path d="M0 1h18M0 6h18M0 11h18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <div
          id="mobile-nav"
          className="nav-drop flex flex-col gap-1 border-t border-white/10 bg-black px-5 py-3 min-[835px]:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              viewTransition key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }: { isActive: boolean; isPending: boolean; isTransitioning: boolean }) =>
                `py-2 text-[15px] transition-colors ${isActive ? 'text-sky' : 'text-white/90 hover:text-white'}`
              }
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
