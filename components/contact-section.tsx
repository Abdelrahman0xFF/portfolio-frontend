"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Send, Mail, CheckCircle, Terminal } from "lucide-react";
import { SiReaddotcv } from "react-icons/si";
import { FaLinkedin, FaGithub, FaWhatsapp } from "react-icons/fa";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sendMessage } from "@/services/messages";
import { gsap, useGSAP } from "@/lib/gsap";
import { SOCIAL_LINKS } from "@/lib/portfolio-data";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Reveal } from "@/components/animations/reveal";
import { Magnetic } from "@/components/animations/magnetic";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedin,
  whatsapp: FaWhatsapp,
  email: Mail,
  resume: SiReaddotcv,
} as const;

export function ContactSection() {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>([
    "> SAFE_HOUSE.connect()",
    "> Establishing secure connection...",
    "> Connection established.",
    "> Ready for incoming transmissions.",
  ]);

  const terminalBodyRef = useRef<HTMLDivElement>(null);
  const footerWordRef = useRef<HTMLDivElement>(null);
  const statusCardRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal log
  useEffect(() => {
    const el = terminalBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [terminalLines]);

  // GSAP confirmation card entrance
  useEffect(() => {
    const el = statusCardRef.current;
    if (!isSubmitted || !el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: 14, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }
    );
  }, [isSubmitted]);

  // Giant clipped footer wordmark scrub
  useGSAP(
    () => {
      const word = footerWordRef.current;
      if (!word) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          word,
          { yPercent: 105 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: word.parentElement,
              start: "top 95%",
              end: "bottom 92%",
              scrub: 0.6,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: footerWordRef }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    setTerminalLines((prev) => [
      ...prev,
      `> Sending message from ${formState.name}...`,
    ]);

    try {
      await sendMessage(formState);
      setTerminalLines((prev) => [
        ...prev,
        "> Message stored in MongoDB cluster...",
        "> Transmission complete!",
      ]);
      setIsSubmitted(true);
      setFormState({ name: "", email: "", message: "" });
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Could not store transmission.";
      setErrorMessage(msg);
      setTerminalLines((prev) => [
        ...prev,
        "> Error: Could not store transmission.",
        `> ${msg}`,
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-background px-4 pb-10 pt-24 sm:px-6"
    >
      <div className="career-grid pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Section header */}
        <div className="mb-14 text-center">
          <Reveal direction="down">
            <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span className="font-mono text-xs sm:text-sm tracking-wider text-primary">
                SAFE HOUSE
              </span>
            </div>
          </Reveal>
          <SplitReveal
            as="h2"
            type="words"
            className="mb-3 text-4xl font-bold tracking-tight text-foreground md:text-5xl"
          >
            Contact
          </SplitReveal>
          <Reveal delay={0.1}>
            <p className="font-mono text-sm sm:text-base text-muted-foreground">
              Send a transmission to get in touch
            </p>
          </Reveal>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Interactive Terminal + Socials */}
          <Reveal direction="right" className="order-2 flex flex-col justify-between lg:order-1">
            <div>
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                <div className="flex items-center gap-2 border-b border-border bg-secondary px-4 py-3">
                  <div className="h-3 w-3 rounded-full bg-accent" />
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <div className="h-3 w-3 rounded-full bg-muted-foreground" />
                  <span className="ml-2 font-mono text-xs text-muted-foreground">
                    secure_channel.sh
                  </span>
                </div>
                <div
                  ref={terminalBodyRef}
                  className="h-64 overflow-y-auto p-4 font-mono text-sm"
                >
                  {terminalLines.map((line, index) => (
                    <div
                      key={index}
                      className={cn(
                        "mb-1.5",
                        line.includes("complete") ||
                          line.includes("established")
                          ? "text-primary"
                          : line.includes("Error")
                          ? "text-destructive"
                          : "text-muted-foreground"
                      )}
                    >
                      {line}
                    </div>
                  ))}
                  <div className="flex items-center text-foreground">
                    <span className="mr-2 text-primary">&gt;</span>
                    <span className="animate-pulse">_</span>
                  </div>
                </div>
              </div>

              {/* Magnetic Social Links */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                {SOCIAL_LINKS.map((link) => {
                  const Icon =
                    SOCIAL_ICON_MAP[link.id as keyof typeof SOCIAL_ICON_MAP];
                  return (
                    <Magnetic key={link.label} strength={0.28}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label}
                        title={link.label}
                        className="group flex h-13 w-13 items-center justify-center rounded-xl border border-border bg-card transition-colors hover:border-primary/60 hover:text-primary"
                      >
                        <Icon
                          className={cn(
                            "h-5 w-5 transition-transform duration-300 group-hover:scale-110",
                            link.id !== "resume"
                              ? "group-hover:-rotate-12"
                              : "-rotate-12 group-hover:-rotate-24"
                          )}
                        />
                      </a>
                    </Magnetic>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <Link
                href="/messages"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-5 py-2.5 font-mono text-sm text-primary transition-colors hover:bg-primary/20"
              >
                <Mail className="h-4 w-4" />
                View Sent Messages
              </Link>
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal direction="left" className="order-1 lg:order-2">
            <SpotlightCard className="p-6 sm:p-7">
              <div className="mb-6 flex items-center gap-2 border-b border-border/70 pb-4">
                <Terminal className="h-5 w-5 text-primary" />
                <span className="font-mono text-sm tracking-wider text-primary">
                  NEW_TRANSMISSION
                </span>
              </div>

              {isSubmitted ? (
                <div
                  ref={statusCardRef}
                  className="py-12 text-center"
                >
                  <CheckCircle className="mx-auto mb-4 h-16 w-16 text-primary" />
                  <h3 className="mb-2 text-2xl font-bold text-foreground">
                    Transmission Sent!
                  </h3>
                  <p className="font-mono text-sm text-muted-foreground">
                    I&apos;ll respond to your message soon.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-6 min-h-[44px] border-primary/40 bg-transparent text-primary hover:bg-primary/10"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Send Another
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block font-mono text-xs text-muted-foreground"
                    >
                      CALLSIGN (NAME)
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      required
                      autoComplete="name"
                      className="w-full rounded-xl border border-border bg-secondary px-4 py-3 font-mono text-base sm:text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block font-mono text-xs text-muted-foreground"
                    >
                      FREQUENCY (EMAIL)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState({ ...formState, email: e.target.value })
                      }
                      required
                      autoComplete="email"
                      className="w-full rounded-xl border border-border bg-secondary px-4 py-3 font-mono text-base sm:text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                      placeholder="Enter your email"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block font-mono text-xs text-muted-foreground"
                    >
                      MESSAGE
                    </label>
                    <textarea
                      id="contact-message"
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                      required
                      rows={4}
                      className="w-full resize-none rounded-xl border border-border bg-secondary px-4 py-3 font-mono text-base sm:text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                      placeholder="Enter your message"
                    />
                  </div>

                  {errorMessage && (
                    <p role="alert" className="font-mono text-xs text-destructive">
                      {errorMessage}
                    </p>
                  )}

                  <Magnetic strength={0.14} className="w-full">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-h-[48px] w-full rounded-xl bg-primary py-6 font-mono font-bold tracking-wider text-primary-foreground hover:bg-primary/90 glow-amber cursor-pointer"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          TRANSMITTING...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Send className="h-4 w-4" />
                          SEND TRANSMISSION
                        </span>
                      )}
                    </Button>
                  </Magnetic>
                </form>
              )}
            </SpotlightCard>
          </Reveal>
        </div>

        {/* Giant Clipped Scrubbed Footer Wordmark */}
        <div
          aria-hidden="true"
          className="mt-20 overflow-hidden border-t border-border/70 pt-10 text-center"
        >
          <div
            ref={footerWordRef}
            className="select-none font-mono text-[clamp(2.8rem,10vw,7.5rem)] font-bold leading-none tracking-[-0.04em] text-outline-primary will-change-transform"
          >
            &lt;3ATEF/&gt;
          </div>
        </div>

        {/* Footer metadata */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-6 text-center font-mono text-xs text-muted-foreground">
          <span suppressHydrationWarning>
            {new Date().getFullYear()} • Built with Abdelrahman Ashraf
          </span>
          <span className="text-muted-foreground/60">
            Inspired by open-world games • All missions available
          </span>
        </footer>
      </div>
    </section>
  );
}
