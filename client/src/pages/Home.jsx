import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Shield, Truck, Users } from 'lucide-react';
import Button from '../components/common/Button';
import { getRoleLabel } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  const auth = useAuth();

  const cards = [
    {
      icon: Truck,
      title: "Fleet operations",
      description: "Vehicle, driver, and trip workflows will load from the live Express and Prisma backend through the authenticated client."
    },
    {
      icon: Users,
      title: "Role-aware access",
      description: "Frontend navigation is filtered by the authenticated backend role while server-side RBAC remains authoritative."
    },
    {
      icon: Compass,
      title: "Session bootstrap",
      description: "Protected routes wait for /auth/me validation before rendering application content, avoiding protected-content flashes."
    },
    {
      icon: Shield,
      title: "API contract discipline",
      description: "Axios requests use the real TransitOps response envelopes, normalized errors, and Bearer token authorization."
    }
  ];

  return (
    <div className="space-y-12">
      <section className="max-w-3xl py-4" aria-labelledby="main-heading">
        <h1 id="main-heading" className="text-3xl sm:text-4xl font-semibold tracking-tight text-text-primary mb-4">
          TransitOps operational dashboard
        </h1>
        <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-6">
          Signed in as {auth.user?.name} ({getRoleLabel(auth.user?.role)}). Stage 1 establishes authenticated routing, token-aware API access, and a stable session bootstrap ahead of the domain workflows.
        </p>
        <Link to="/status" className="focus-ring rounded-custom">
          <Button className="gap-2">
            Verify live system connectivity <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="Boilerplate Architecture Pillars">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-surface border border-border rounded-custom p-6 shadow-xs flex gap-4">
              <div className="flex-shrink-0 h-10 w-10 rounded-custom bg-primary-soft flex items-center justify-center text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-text-primary mb-1">
                  {card.title}
                </h2>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {card.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
