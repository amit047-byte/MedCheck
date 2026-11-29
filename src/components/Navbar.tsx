import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, MonitorPlay, User } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      <div className="navbar-pill mx-auto flex max-w-[1180px] items-center gap-4 rounded-[1.75rem] px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <Link 
          to="/" 
          aria-label="MedCheck home" 
          className="flex items-center gap-2.5 group shrink-0"
          onClick={() => setMobileMenuOpen(false)}
        >
          <img 
            src="/logo.png" 
            alt="MedCheck logo" 
            className="size-9 object-contain group-hover:scale-105 transition-transform drop-shadow-xs" 
          />
          <span className="font-display text-xl font-medium tracking-tight text-primary">
            MedCheck
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="ml-6 hidden items-center gap-1.5 lg:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-mint text-mint-foreground font-semibold badge-mint'
                  : 'text-secondary-foreground hover:bg-panel hover:text-primary'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/prescription-checker"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-mint text-mint-foreground font-semibold badge-mint'
                  : 'text-secondary-foreground hover:bg-panel hover:text-primary'
              }`
            }
          >
            Prescription Checker
          </NavLink>
          <NavLink
            to="/blood-report-analysis"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-mint text-mint-foreground font-semibold badge-mint'
                  : 'text-secondary-foreground hover:bg-panel hover:text-primary'
              }`
            }
          >
            Blood Report Analysis
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-mint text-mint-foreground font-semibold badge-mint'
                  : 'text-secondary-foreground hover:bg-panel hover:text-primary'
              }`
            }
          >
            Contact Us
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <Link
            to="/presentation"
            className="btn-secondary-pill inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-semibold rounded-full text-xs h-9 px-4"
          >
            <MonitorPlay className="size-4" />
            Presentation
          </Link>
          <button
            type="button"
            aria-label="Session profile"
            className="grid size-9 place-items-center rounded-full bg-ink text-ink-foreground transition-transform hover:scale-105"
          >
            <User className="size-4" />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <Link
            to="/presentation"
            className="btn-secondary-pill inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
          >
            <MonitorPlay className="size-3.5" />
            Presentation
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="grid size-10 place-items-center rounded-full bg-panel text-secondary-foreground hover:bg-panel-strong transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-2 max-w-[1180px] rounded-2xl bg-card p-4 shadow-float border border-border lg:hidden animate-rise">
          <nav className="flex flex-col gap-2">
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-mint text-mint-foreground font-semibold' : 'text-secondary-foreground hover:bg-panel'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/prescription-checker"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-mint text-mint-foreground font-semibold' : 'text-secondary-foreground hover:bg-panel'
                }`
              }
            >
              Prescription Checker
            </NavLink>
            <NavLink
              to="/blood-report-analysis"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-mint text-mint-foreground font-semibold' : 'text-secondary-foreground hover:bg-panel'
                }`
              }
            >
              Blood Report Analysis
            </NavLink>
            <NavLink
              to="/presentation"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-mint text-mint-foreground font-semibold' : 'text-secondary-foreground hover:bg-panel'
                }`
              }
            >
              Presentation (System Specs)
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-mint text-mint-foreground font-semibold' : 'text-secondary-foreground hover:bg-panel'
                }`
              }
            >
              Contact Us
            </NavLink>
          </nav>
          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-secondary-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success"></span>
              Clinical Mode: De-identified
            </span>
          </div>
        </div>
      )}
    </header>
  );
};
