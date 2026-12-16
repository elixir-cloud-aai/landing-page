/* eslint-disable @typescript-eslint/no-explicit-any -- project data has no type yet; typing it is a refactor */
import type { Metadata } from 'next';
import projects from '@/data/project.json';

import {
  ArrowUpRight,
  CalendarDays,
  Code2,
  ExternalLink,
  Mail,
  Sparkles,
  Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { FaGithub } from 'react-icons/fa6';
import { AnimatedGridPattern } from '@/components/ui/animated-grid-pattern';
import { cn } from 'cn';
import { Terminal } from '@/components/ui/terminal';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Projects that ELIXIR On-Cloud runs and takes part in, with their goals, teams, status and links.',
};

export default function ProjectsPage() {
  const featuredProjects = projects.filter((project) => project.featured);
  const otherProjects = projects.filter((project) => !project.featured);

  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <AnimatedGridPattern
        className={cn(
          '[mask-image:radial-gradient(520px_circle_at_center,white,transparent)]',
          'inset-x-0 inset-y-[-30%] h-[200%] skew-y-12',
        )}
        duration={3}
        maxOpacity={0.5}
        numSquares={30}
        repeatDelay={1}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 dark:text-white">
            <div className="flex flex-col items-start">
              <Badge
                className="mb-7 rounded-full px-4 py-1.5"
                variant="secondary"
              >
                <Sparkles className="mr-2 h-3.5 w-3.5" />
                Selected work
              </Badge>

              <h1 className="max-w-2xl text-5xl font-bold tracking-[-0.045em] sm:text-6xl lg:text-7xl">
                Explore the{' '}
                <span className="headline-highlight font-extrabold">work.</span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                A collection of projects, platforms, experiments, and tools
                built by our community.
              </p>

              {/* Stats */}
              <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
                <div>
                  <div className="text-3xl font-bold tracking-tight">
                    {projects.length}+
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Projects shipped
                  </div>
                </div>
                <div className="h-10 w-px bg-border" />
                <div>
                  <div className="text-3xl font-bold tracking-tight">
                    {
                      new Set(projects.flatMap((p) => p.technologies || []))
                        .size
                    }
                    +
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Technologies
                  </div>
                </div>
                <div className="h-10 w-px bg-border" />
                <div>
                  <div className="text-3xl font-bold tracking-tight">
                    {new Set(projects.map((p) => p.category)).size}+
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Industries
                  </div>
                </div>
              </div>
            </div>

            {/* Terminal */}
            <div className="relative lg:translate-y-2">
              <div className="absolute -inset-8 -z-10 rounded-full bg-primary/[0.04] blur-3xl" />
              <Terminal
                commands={[
                  'git clone github.com/elixir-cloud-aai/tes-dashboard',
                  'docker compose up --build -d',
                  'curl localhost:8000/api/health',
                  'curl localhost:8000/api/network_metrics',
                ]}
                delayBetweenCommands={1200}
                outputs={{
                  0: [
                    "Cloning into 'tes-dashboard'...",
                    '✓ Repository cloned successfully.',
                  ],
                  1: [
                    '✓ Building frontend...',
                    '✓ Building Flask backend...',
                    '✓ Started 2 services.',
                  ],
                  2: ['{"status":"healthy"}', '✓ TES gateway is responding.'],
                  3: [
                    '✓ Federation metrics loaded.',
                    '✓ TES network is online.',
                  ],
                }}
                typingSpeed={45}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {featuredProjects.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-8 dark:text-white">
          <SectionHeading
            description="A selection of high-impact platforms and coordinating projects."
            eyebrow="Featured work"
            title="Projects worth exploring"
          />

          <div className="mt-10 space-y-8">
            {featuredProjects.map((project, index) => (
              <FeaturedProject
                key={project.id}
                project={project}
                reversed={index % 2 !== 0}
              />
            ))}
          </div>
        </section>
      )}

      {/* Other Projects */}
      {otherProjects.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-28 lg:px-8 dark:text-white">
          <SectionHeading
            description="More experiments and tools."
            eyebrow="More work"
            title="Other projects"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

/* ================================================= */
/* Featured Project                                 */
/* ================================================= */

function FeaturedProject({
  project,
  reversed,
}: {
  project: any;
  reversed: boolean;
}) {
  return (
    <Card className="group overflow-hidden rounded-3xl border-border/60 bg-card/70 shadow-xs transition-all duration-300 hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5">
      <div
        className={`grid lg:grid-cols-2 ${reversed ? 'lg:[&>*:first-child]:order-2' : ''}`}
      >
        {/* Image */}

        {/* Image */}
        <div className="relative min-h-[300px] overflow-hidden bg-muted lg:min-h-[480px]">
          {typeof project.images?.cover === 'string' &&
          project.images.cover.trim() !== '' &&
          (project.images.cover.startsWith('/') ||
            /^https?:\/\/.+/i.test(project.images.cover)) ? (
            <Image
              alt={project.name}
              className={cn(
                coverFit(project.images.cover),
                'transition-transform duration-700 group-hover:scale-[1.04]',
              )}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              src={project.images.cover}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              {project.logo ? (
                <Image
                  alt={`${project.name} logo`}
                  className="h-auto max-h-28 w-auto object-contain"
                  height={120}
                  src={project.logo}
                  width={240}
                />
              ) : (
                <div className="text-center">
                  <p className="text-2xl font-semibold">{project.name}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {project.type || 'Coordinating Project'}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t/srgb from-brand-royal-deep/60 via-brand-royal-deep/10 to-transparent" />

          <div className="absolute left-5 top-5 flex flex-wrap gap-2">
            <Badge className="rounded-full bg-background/90 text-foreground hover:bg-background">
              {project.category}
            </Badge>
            <Badge
              className="rounded-full bg-brand-royal-deep/50 text-white backdrop-blur-sm"
              variant="secondary"
            >
              {project.status}
            </Badge>
          </div>

          <div className="absolute bottom-5 left-5 right-5">
            <div className="flex flex-wrap gap-2">
              {project.tags?.slice(0, 4).map((tag: string) => (
                <span
                  className="rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur-md"
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
          <div className="mb-5 flex items-center gap-2">
            {project.featured && (
              <Badge className="rounded-full">
                <Sparkles className="mr-1.5 h-3 w-3" />
                Featured
              </Badge>
            )}
            <span className="text-sm text-muted-foreground">
              {project.year}
            </span>
          </div>

          <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {project.name}
          </h3>

          <p className="mt-4 leading-7 text-muted-foreground">
            {project.description}
          </p>

          {/* Meta */}
          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Meta
              icon={<Code2 className="h-4 w-4" />}
              label="Role"
              value={project.role}
            />
            <Meta
              icon={<CalendarDays className="h-4 w-4" />}
              label="Duration"
              value={project.duration}
            />
            <Meta
              icon={<Users className="h-4 w-4" />}
              label="Team"
              value={project.team}
            />
          </div>

          {/* Liaisons Section */}
          {project.liaisons && project.liaisons.length > 0 && (
            <div className="mt-6 rounded-2xl bg-muted/40 p-4 border border-border/50">
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> Project Liaisons
              </p>
              <div className="space-y-2">
                {project.liaisons.map((liaison: any) => (
                  <div
                    className="flex flex-wrap items-center justify-between gap-x-3 text-sm"
                    key={liaison.email}
                  >
                    <span className="font-medium">{liaison.fullName}</span>
                    <a
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                      href={`mailto:${liaison.email}`}
                    >
                      <Mail className="h-3 w-3" />
                      {liaison.email}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator className="my-7" />

          {/* Tech stack */}
          {project.technologies?.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Built with
              </p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((technology: string) => (
                  <Badge
                    className="rounded-lg px-3 py-1.5 font-normal"
                    key={technology}
                    variant="outline"
                  >
                    {technology}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Metrics */}
          {project.metrics?.length > 0 && (
            <div className="mt-7 grid grid-cols-3 gap-2 sm:gap-3">
              {project.metrics.map((metric: any) => (
                <div
                  className="rounded-xl bg-muted/50 px-1.5 py-3 sm:px-3"
                  key={metric.label}
                >
                  <p className="text-lg font-bold">{metric.value}</p>
                  <p className="mt-0.5 text-[12px] leading-4 text-muted-foreground">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="rounded-xl">
              <a
                href={project.url || project.links?.live}
                rel="noopener noreferrer"
                target="_blank"
              >
                {project.cta?.primary || 'View Project'}
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>

            {project.links?.github && (
              <Button asChild className="rounded-xl" variant="outline">
                <a
                  href={project.links.github}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <FaGithub className="mr-2 h-4 w-4" />
                  GitHub
                </a>
              </Button>
            )}

            {project.links?.live && (
              <Button asChild className="rounded-xl" variant="ghost">
                <a
                  href={project.links.live}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Live demo
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ================================================= */
/* Project Card                                     */
/* ================================================= */

// Covers from the brand kit are logos: shown whole, on paper (the kit puts
// the day lockup on light areas); photos fill the frame
const coverFit = (src: string) =>
  src.startsWith('/brand/')
    ? 'object-contain bg-brand-paper p-6'
    : 'object-cover';

function ProjectCard({ project }: { project: any }) {
  return (
    <Card className="group overflow-hidden rounded-3xl border-border/60 bg-card/70 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {(project.images?.thumbnail || project.images?.cover) && (
          <Image
            alt={project.name}
            className={cn(
              coverFit(project.images.thumbnail || project.images.cover),
              'transition-transform duration-500 group-hover:scale-105',
            )}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            src={project.images.thumbnail || project.images.cover}
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t/srgb from-brand-royal-deep/50 via-transparent to-transparent" />
        <div className="absolute left-4 top-4">
          <Badge className="rounded-full bg-background/90 text-foreground hover:bg-background">
            {project.category}
          </Badge>
        </div>
        <div className="absolute bottom-4 right-4">
          <Badge
            className="rounded-full bg-brand-royal-deep/60 text-white backdrop-blur-sm"
            variant="secondary"
          >
            {project.status}
          </Badge>
        </div>
      </div>

      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {project.type}
            </p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight decoration-brand-teal decoration-2 underline-offset-4 transition-colors group-hover:text-link group-hover:underline">
              {project.name}
            </h3>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-background transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
          {project.shortDescription}
        </p>

        {/* Tech */}
        {project.technologies?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.slice(0, 4).map((technology: string) => (
              <Badge
                className="rounded-lg px-2.5 py-1 text-xs font-normal"
                key={technology}
                variant="secondary"
              >
                {technology}
              </Badge>
            ))}
            {project.technologies.length > 4 && (
              <Badge
                className="rounded-lg px-2.5 py-1 text-xs font-normal"
                variant="outline"
              >
                +{project.technologies.length - 4}
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="px-6 pb-6 pt-0">
        <div className="flex w-full items-center justify-between border-t pt-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            {project.year || 'N/A'}
          </div>

          <Button asChild className="rounded-lg px-3" size="sm" variant="ghost">
            <a
              href={project.url || project.links?.live}
              rel="noopener noreferrer"
              target="_blank"
            >
              Explore
              <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="mb-2 text-sm font-medium uppercase tracking-widest text-primary">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 leading-7 text-muted-foreground">{description}</p>
    </div>
  );
}

function Meta({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[12px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm font-medium">{value || 'N/A'}</p>
    </div>
  );
}
