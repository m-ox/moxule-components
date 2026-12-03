import { Link as RouterLink } from "react-router-dom";
import { Breadcrumbs, Image, Link, Navbar, type BreadcrumbItem } from "../../index";
import logoUrl from "../assets/favicon.ico";
import { AppUserMenu } from "./AppUserMenu";

export function AppNavbar({ breadcrumbs }: { breadcrumbs: readonly BreadcrumbItem[] }) {
  return (
    <div className="mx-demo-app-header">
      <header>
      <Navbar
        aria-label="Main navigation"
        position="static"
        left={
          <Link asChild color="inherit" className="mx-demo-brand">
            <RouterLink to="/">
              <Image src={logoUrl} alt="Moxules logo" width={26} height={26} className="mx-demo-logo" />
              <strong className="mx-demo-brand-name">Moxules</strong>
            </RouterLink>
          </Link>
        }
        right={
          <div className="mx-demo-navbar-actions">
            <AppUserMenu />
          </div>
        }
      />
      </header>
      <div className="mx-demo-breadcrumbs-layout">
        <Breadcrumbs items={breadcrumbs} renderLink={(item) => <RouterLink to={item.href!}>{item.label}</RouterLink>} />
      </div>
    </div>
  );
}
