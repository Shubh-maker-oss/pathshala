import React, { useState } from 'react';
import { MenuProvider, useMenu } from '@/integrations/wordpress/WordPressMenuProvider';
import { Link } from '@/components/common/Link';
import { Logo } from '@/components/pathshala/Logo';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import { Menu, ChevronDown, ChevronRight, Sparkles, LogIn, LayoutDashboard } from 'lucide-react';

interface SiteHeaderProps {
  className?: string;
}

// Leaf recursive menu renderer for Desktop
const DesktopNavMenu: React.FC = () => {
  const { menuItems, loading } = useMenu();

  if (loading && menuItems.length === 0) {
    return (
      <div className="flex items-center gap-6 animate-pulse" aria-hidden="true">
        <div className="h-4 w-16 bg-muted rounded-full" />
        <div className="h-4 w-20 bg-muted rounded-full" />
        <div className="h-4 w-16 bg-muted rounded-full" />
      </div>
    );
  }

  return (
    <ul className="flex items-center gap-1 md:gap-2">
      {menuItems.map((item) => (
        <DesktopMenuItem key={item.id} item={item} />
      ))}
    </ul>
  );
};

interface MenuItemProps {
  item: {
    id: string;
    label: string;
    href?: string;
    children?: any[];
  };
}

const DesktopMenuItem: React.FC<MenuItemProps> = ({ item }) => {
  const hasChildren = item.children && item.children.length > 0;
  const [open, setOpen] = useState(false);

  if (hasChildren) {
    return (
      <li
        className="relative group"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/40"
        >
          <span>{item.label}</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-70 transition-transform group-hover:rotate-180" />
        </button>

        {open && (
          <ul className="absolute left-0 top-full pt-1.5 w-48 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="rounded-xl border border-border bg-card/95 backdrop-blur-md p-1.5 shadow-xl space-y-0.5">
              {item.children!.map((child) => (
                <DesktopSubMenuItem key={child.id} item={child} />
              ))}
            </div>
          </ul>
        )}
      </li>
    );
  }

  return (
    <li>
      {item.href ? (
        <Link
          to={item.href}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/40 rounded-md transition-colors"
        >
          {item.label}
        </Link>
      ) : (
        <span className="inline-flex items-center px-3 py-2 text-sm font-medium text-muted-foreground">
          {item.label}
        </span>
      )}
    </li>
  );
};

const DesktopSubMenuItem: React.FC<MenuItemProps> = ({ item }) => {
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <li className="relative group/sub">
        <span className="flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {item.label}
        </span>
        <ul className="pl-2 border-l border-border/60 ml-2 space-y-0.5 my-1">
          {item.children!.map((subChild) => (
            <DesktopSubMenuItem key={subChild.id} item={subChild} />
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li>
      {item.href ? (
        <Link
          to={item.href}
          className="block px-3 py-1.5 text-sm text-foreground/90 hover:text-foreground hover:bg-accent rounded-lg transition-colors"
        >
          {item.label}
        </Link>
      ) : (
        <span className="block px-3 py-1.5 text-sm text-muted-foreground">
          {item.label}
        </span>
      )}
    </li>
  );
};

// Leaf recursive menu renderer for Mobile Sheet
const MobileNavMenu: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { menuItems, loading } = useMenu();

  if (loading && menuItems.length === 0) {
    return (
      <div className="space-y-3 py-4">
        <div className="h-5 w-24 bg-muted rounded animate-pulse" />
        <div className="h-5 w-32 bg-muted rounded animate-pulse" />
        <div className="h-5 w-28 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  return (
    <ul className="space-y-1.5 py-2">
      {menuItems.map((item) => (
        <MobileMenuItem key={item.id} item={item} onNavigate={onNavigate} />
      ))}
    </ul>
  );
};

const MobileMenuItem: React.FC<MenuItemProps & { onNavigate?: () => void }> = ({
  item,
  onNavigate,
}) => {
  const hasChildren = item.children && item.children.length > 0;
  const [expanded, setExpanded] = useState(false);

  if (hasChildren) {
    return (
      <li className="rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-3 py-2.5 text-base font-medium text-foreground hover:bg-accent rounded-lg transition-colors text-left"
        >
          <span>{item.label}</span>
          <ChevronRight
            className={`w-4 h-4 text-muted-foreground transition-transform ${
              expanded ? 'rotate-90 text-primary' : ''
            }`}
          />
        </button>
        {expanded && (
          <ul className="pl-4 pr-1 py-1 space-y-1 border-l-2 border-primary/30 ml-3 my-1">
            {item.children!.map((child) => (
              <MobileMenuItem key={child.id} item={child} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li>
      {item.href ? (
        <Link
          to={item.href}
          onClick={onNavigate}
          className="block px-3 py-2.5 text-base font-medium text-foreground hover:text-primary hover:bg-accent/60 rounded-lg transition-colors"
        >
          {item.label}
        </Link>
      ) : (
        <span className="block px-3 py-2.5 text-base font-medium text-muted-foreground">
          {item.label}
        </span>
      )}
    </li>
  );
};

export const SiteHeader: React.FC<SiteHeaderProps> = ({ className = '' }) => {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md transition-colors ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/Home" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
          <Logo size="md" withText={true} />
        </Link>

        {/* Desktop WordPress Menu (menu_id=16) */}
        <nav className="hidden lg:flex items-center gap-1">
          <MenuProvider menu_id="16" className="inline-block">
            <DesktopNavMenu />
          </MenuProvider>
        </nav>

        {/* Action triggers */}
        <div className="flex items-center gap-2.5">
          <Link to="/Account">
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex border-border/80 text-foreground hover:border-primary/50 hover:bg-accent font-medium gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Teacher Login</span>
            </Button>
          </Link>

          <Link to="/Dashboard">
            <Button
              variant="default"
              size="sm"
              className="bg-primary text-primary-foreground font-semibold shadow-[0_4px_16px_rgba(245,158,11,0.25)] hover:brightness-110 gap-1.5 px-4"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Button>
          </Link>

          {/* Mobile hamburger menu */}
          <div className="lg:hidden">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-lg text-foreground hover:bg-accent"
                  aria-label="Open Navigation Menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>

              <SheetContent
                side="right"
                className="w-80 max-w-[85vw] border-border bg-background/98 backdrop-blur-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <SheetHeader className="p-0 pb-4 border-b border-border text-left">
                    <SheetTitle>
                      <Logo size="sm" withText={true} />
                    </SheetTitle>
                  </SheetHeader>

                  <div className="mt-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold px-3 mb-2">
                      Navigation
                    </p>
                    <MenuProvider menu_id="16">
                      <MobileNavMenu onNavigate={() => setSheetOpen(false)} />
                    </MenuProvider>
                  </div>
                </div>

                {/* Mobile Drawer Footer Actions */}
                <div className="pt-4 border-t border-border space-y-2.5">
                  <Link
                    to="/Account"
                    onClick={() => setSheetOpen(false)}
                    className="w-full"
                  >
                    <Button
                      variant="outline"
                      className="w-full justify-center gap-2 border-border text-foreground hover:bg-accent"
                    >
                      <LogIn className="w-4 h-4 text-muted-foreground" />
                      Teacher Login
                    </Button>
                  </Link>
                  <Link
                    to="/Dashboard"
                    onClick={() => setSheetOpen(false)}
                    className="w-full"
                  >
                    <Button
                      variant="default"
                      className="w-full justify-center gap-2 bg-primary text-primary-foreground font-semibold"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Open Dashboard
                    </Button>
                  </Link>
                  <p className="text-[11px] text-center text-muted-foreground pt-1">
                    Pathshala · NCERT Class 8–12 Interactive Platform
                  </p>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default SiteHeader;
