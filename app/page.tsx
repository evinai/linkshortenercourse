import { Show, SignUpButton } from "@clerk/nextjs";
import {
  ArrowRightIcon,
  BarChart3Icon,
  Link2Icon,
  ZapIcon,
} from "lucide-react";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ZapIcon,
    title: "Instant short links",
    description:
      "Paste a long URL and get a short, shareable link in a single step.",
  },
  {
    icon: BarChart3Icon,
    title: "Track every click",
    description:
      "See how your links perform so you know what your audience cares about.",
  },
  {
    icon: Link2Icon,
    title: "All your links, one place",
    description:
      "Manage, edit, and organize every link from your personal dashboard.",
  },
];

const steps = [
  "Sign up for free in seconds.",
  "Paste the long URL you want to share.",
  "Copy your short link and share it anywhere.",
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-4 py-24 text-center sm:py-32">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          Short links, big results.
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Turn long, messy URLs into clean links that are easy to share, easy to
          remember, and easy to track.
        </p>
        <Suspense>
          <Show when="signed-out">
            <SignUpButton>
              <Button size="lg">
                Get started for free
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </SignUpButton>
          </Show>
        </Suspense>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-16">
        <h2 className="mb-10 text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          Everything you need to share smarter
        </h2>
        <ul className="grid gap-6 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <li
              key={title}
              className="flex flex-col gap-3 rounded-xl border bg-card p-6 text-card-foreground"
            >
              <Icon />
              <h3 className="font-medium">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4 py-16">
        <h2 className="mb-10 text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <ol className="flex flex-col gap-4">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto border-t px-4 py-6 text-center text-sm text-muted-foreground">
        Snip — short links, big results.
      </footer>
    </main>
  );
}
