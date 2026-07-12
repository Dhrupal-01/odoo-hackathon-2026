import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Database, LayoutGrid, Terminal, ArrowRight } from 'lucide-react';
import Button from '../components/common/Button';

export default function Home() {
  const cards = [
    {
      icon: LayoutGrid,
      title: "Clean Design System",
      description: "Neutral-first, professional editorial visual layout built on top of Tailwind CSS v4 design tokens."
    },
    {
      icon: Terminal,
      title: "Express API Pipeline",
      description: "Robust Node.js server with standard response structures, CORS controls, and error handling middleware."
    },
    {
      icon: Database,
      title: "Prisma & MySQL ORM",
      description: "Type-safe database connectivity verified through automated schemas, seeding scripts, and migrations."
    },
    {
      icon: Shield,
      title: "Defense in Depth",
      description: "Secured using Helmet headers, rate-limiting, CORS whitelists, and validation layers."
    }
  ];

  return (
    <div className="space-y-12">
      {/* Editorial Header Section */}
      <section className="max-w-3xl py-4" aria-labelledby="main-heading">
        <h1 id="main-heading" className="text-3xl sm:text-4xl font-semibold tracking-tight text-text-primary mb-4">
          Hackathon Full-Stack Starter Template
        </h1>
        <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-6">
          A pre-configured boilerplate implementing clean separation of concerns, secure defaults, and automated status health checks. Ready to be customized during the 8-hour sprint.
        </p>
        <Link to="/status" className="focus-ring rounded-custom">
          <Button className="gap-2">
            Verify System Connections <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      {/* Grid Features */}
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
