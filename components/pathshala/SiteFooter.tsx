import React from 'react';
import { Link } from '@/components/common/Link';
import { Logo } from '@/components/pathshala/Logo';
import { BookOpen, Sparkles, GraduationCap, ArrowUpRight, Heart } from 'lucide-react';

interface SiteFooterProps {
  className?: string;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ className = '' }) => {
  return (
    <footer className={`border-t border-border bg-card/60 relative overflow-hidden ${className}`}>
      {/* Subtle background glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-primary/5 blur-3xl pointer-events-none rounded-full"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/Home" className="inline-block">
              <Logo size="md" withText={true} />
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
              Pathshala ek teacher-led storytelling classroom app hai, jo passive video ki jagah
              segmented, story-based lessons, 3D explorations aur checkpoints deta hai. Built for
              lively projectors and curious minds.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary/15 text-secondary border border-secondary/30">
                <Sparkles className="w-3 h-3" />
                Class 8–12 NCERT Aligned
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">
                <GraduationCap className="w-3 h-3" />
                Classes 1–7 In Progress
              </span>
            </div>
          </div>

          {/* Quick Platform Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/Dashboard"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                >
                  <span>Teacher Dashboard</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <Link
                  to="/Dashboard"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                >
                  <span>Create Lesson Wizard</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/Account"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <span>Teacher Login / Sign Up</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/Home"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <span>Class 8–12 Catalog</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Subjects Available */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Classes 8–12 Subjects
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary" />
                <span>Science & Maths · Classes 8–10</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-secondary" />
                <span>Physics, Chemistry & Biology · Classes 11–12</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary/70" />
                <span>Accountancy, Business Studies & Economics</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-secondary/70" />
                <span>History, Political Science & Geography</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-muted-foreground" />
                <span>English & Hindi Literature</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Pathshala Platform. Designed for Indian Classrooms & NCERT Curriculum.</p>
          <div className="flex items-center gap-1 text-muted-foreground">
            <span>Made with passion for teachers & students across India</span>
            <Heart className="w-3.5 h-3.5 text-primary fill-primary inline-block ml-1" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
