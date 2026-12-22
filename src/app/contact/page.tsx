"use client";

import { useState, useEffect } from "react";
import { Mail, MapPin, AlertCircle, ArrowRight, Check } from "lucide-react";
import {
  DEFAULT_CURRENCY,
  getCurrencyByCountry,
} from "@/lib/currency";

const CONTACT_INFO = [
  { label: "Email", value: "hello@joelakinlosotu.xyz", href: "mailto:hello@joelakinlosotu.xyz", icon: Mail },
  { label: "Location", value: "Lagos, Nigeria (WAT / UTC+1)", icon: MapPin },
];

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/joelakinlosotu" },
  { label: "Instagram", href: "https://instagram.com/joelakinlosotu" },
  { label: "GitHub", href: "https://github.com/Tjaiwo" },
];

const PROJECT_TYPES = [
  "Website Design",
  "WordPress Development",
  "WooCommerce / E-Commerce",
  "Next.js Development",
  "Site Maintenance",
  "Performance Optimization",
  "Something Else",
];

const ASSETS = [
  "Copywriting",
  "Photography / Videos",
  "Branding Style",
  "Domain / Hosting",
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    projectTypes: [] as string[],
    assets: [] as string[],
    budget: "",
    message: "",
    hearAbout: "",
    signup: false,
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
  const [location, setLocation] = useState<string>("Detecting...");

  useEffect(() => {
    fetch("https://ipapi.co/json/")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Geo lookup failed"))))
      .then((data) => {
        if (data && data.country_code) {
          setCurrency(getCurrencyByCountry(data.country_code));
          setLocation(`${data.city}, ${data.country_name}`);
        } else {
          setLocation("International · Remote");
        }
      })
      .catch(() => {
        setLocation("International · Remote");
      });
  }, []);

  const formatMinBudget = () => `${currency.symbol}${currency.min.toLocaleString()} ${currency.code}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setForm({ ...form, [name]: newValue });
    if (fieldErrors[name]) {
      const newErrors = { ...fieldErrors };
      delete newErrors[name];
      setFieldErrors(newErrors);
    }
  };

  const handlePillClick = (type: string, field: "projectTypes" | "assets" = "projectTypes") => {
    setForm((prev) => {
      const currentList = prev[field];
      const isSelected = currentList.includes(type);
      return {
        ...prev,
        [field]: isSelected
          ? currentList.filter((t) => t !== type)
          : [...currentList, type],
      };
    });
    if (fieldErrors[field]) {
      const newErrors = { ...fieldErrors };
      delete newErrors[field];
      setFieldErrors(newErrors);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFieldErrors({});
    setErrorMessage("");

    if (form.projectTypes.length === 0) {
      setFieldErrors({ projectTypes: "Please select at least one option" });
      setStatus("error");
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          projectType: form.projectTypes.join(", "),
          currencyCode: currency.code,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setErrorMessage(data.error || "Something went wrong");
        setStatus("error");
        return;
      }
      setStatus("success");
      setForm({
        name: "",
        email: "",
        projectTypes: [],
        assets: [],
        budget: "",
        message: "",
        hearAbout: "",
        signup: false,
      });
      setTimeout(() => setStatus("idle"), 6000);
    } catch {
      setErrorMessage("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <main className="pt-[68px] md:pt-[76px]">
      <section className="relative isolate overflow-hidden lp-section border-b-4 border-[var(--border)]">
        <div className="halftone" aria-hidden="true" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1
              className="uppercase tracking-[0.025em] leading-[0.94] text-[var(--foreground)]"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(3rem, 7.2vw, 5.75rem)" }}
            >
              Start a <em className="text-[var(--primary)]">project.</em>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[var(--muted-foreground)] max-w-[48ch] leading-relaxed">
              Share your timeline, goals, and what you&apos;re building. I respond directly to every enquiry within 24 hours.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted-foreground)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] availability-dot" aria-hidden="true" />
            Open for freelance work
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="grid md:grid-cols-12 gap-14 lg:gap-16">
          <aside className="md:col-span-4 space-y-10">
            <div className="pb-8 border-b border-[var(--border)]">
              <p className="lp-section-label mb-4">Direct contact</p>
              <div className="space-y-4">
                {CONTACT_INFO.map((info) => {
                  const Icon = info.icon;
                  return (
                    <div key={info.label} className="flex items-start gap-3">
                      <Icon size={16} className="text-[var(--primary)] mt-1 shrink-0" />
                      <div>
                        <p className="font-mono text-[10px] text-[var(--muted-foreground)] uppercase tracking-[0.1em]">
                          {info.label}
                        </p>
                        {info.href ? (
                          <a
                            href={info.href}
                            className="text-sm font-medium text-[var(--foreground)] underline decoration-[var(--border)] hover:decoration-[var(--primary)] hover:text-[var(--primary)] underline-offset-4 transition-colors"
                          >
                            {info.value}
                          </a>
                        ) : (
                          <p className="text-sm text-[var(--foreground)]">{info.value}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pb-8 border-b border-[var(--border)]">
              <p className="lp-section-label mb-2">Your location</p>
              <p className="text-sm text-[var(--foreground)]">{location}</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1.5 leading-relaxed">
                Budget guidelines shown in {currency.name} ({currency.code}).
              </p>
            </div>

            <div>
              <p className="lp-section-label mb-3">Elsewhere</p>
              <div className="flex flex-wrap gap-5 text-sm">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--foreground)] underline decoration-[var(--border)] hover:decoration-[var(--primary)] hover:text-[var(--primary)] underline-offset-4 transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </aside>

          <div className="md:col-span-8">
            <form onSubmit={handleSubmit} className="editorial-panel p-7 sm:p-10 space-y-10">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-3 block">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-[var(--border)] pb-2.5 focus:outline-none focus:border-[var(--primary)] transition-colors text-base placeholder:text-[var(--muted-foreground)]/60"
                    placeholder="Your name"
                    disabled={status === "submitting"}
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-[var(--primary)] mt-2">{fieldErrors.name}</p>
                  )}
                </div>
                <div>
                  <label className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-3 block">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-[var(--border)] pb-2.5 focus:outline-none focus:border-[var(--primary)] transition-colors text-base placeholder:text-[var(--muted-foreground)]/60"
                    placeholder="you@example.com"
                    disabled={status === "submitting"}
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-[var(--primary)] mt-2">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-4">
                  I&apos;m interested in... *
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {PROJECT_TYPES.map((type) => {
                    const isSelected = form.projectTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handlePillClick(type, "projectTypes")}
                        disabled={status === "submitting"}
                        className={`px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.06em] border-2 transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--border)] shadow-[3px_3px_0_var(--border)] -translate-x-px -translate-y-px"
                            : "bg-transparent text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--secondary)]"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.projectTypes && (
                  <p className="text-xs text-[var(--primary)] mt-2">{fieldErrors.projectTypes}</p>
                )}
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-4">
                  I already have...
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {ASSETS.map((type) => {
                    const isSelected = form.assets.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handlePillClick(type, "assets")}
                        disabled={status === "submitting"}
                        className={`px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.06em] border-2 transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--border)] shadow-[3px_3px_0_var(--border)] -translate-x-px -translate-y-px"
                            : "bg-transparent text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--secondary)]"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-3 block">
                  Budget *
                </label>
                <div className="flex items-center border-b border-[var(--border)] pb-2.5 focus-within:border-[var(--primary)] transition-colors">
                  <span className="text-sm text-[var(--primary)] pr-3 font-mono font-medium">
                    {currency.code}
                  </span>
                  <input
                    type="number"
                    name="budget"
                    required
                    min={currency.min}
                    value={form.budget}
                    onChange={handleChange}
                    className="bg-transparent border-0 flex-1 focus:outline-none text-base tabular-nums placeholder:text-[var(--muted-foreground)]/60"
                    placeholder="Enter your budget"
                    disabled={status === "submitting"}
                  />
                </div>
                <p className="font-mono text-[11px] text-[var(--muted-foreground)] mt-2">
                  Minimum budget: {formatMinBudget()} ({currency.name}).
                </p>
                {fieldErrors.budget && (
                  <p className="text-xs text-[var(--primary)] mt-2">{fieldErrors.budget}</p>
                )}
              </div>

              <div>
                <label className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-3 block">
                  Project details *
                </label>
                <textarea
                  name="message"
                  required
                  value={form.message}
                  onChange={handleChange}
                  className="w-full bg-transparent border border-[var(--border)] rounded-[2px] p-4 focus:outline-none focus:border-[var(--primary)] transition-colors text-base placeholder:text-[var(--muted-foreground)]/60"
                  placeholder="Tell me about your goals, timeline, and links to any reference sites..."
                  rows={4}
                  disabled={status === "submitting"}
                />
                {fieldErrors.message && (
                  <p className="text-xs text-[var(--primary)] mt-2">{fieldErrors.message}</p>
                )}
              </div>

              <div>
                <label className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--foreground)] mb-3 block">
                  How did you find me? *
                </label>
                <input
                  type="text"
                  name="hearAbout"
                  required
                  value={form.hearAbout}
                  onChange={handleChange}
                  className="w-full bg-transparent border-b border-[var(--border)] pb-2.5 focus:outline-none focus:border-[var(--primary)] transition-colors text-base placeholder:text-[var(--muted-foreground)]/60"
                  placeholder="Referral, Google, LinkedIn, Fiverr..."
                  disabled={status === "submitting"}
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="signup"
                  checked={form.signup}
                  onChange={handleChange}
                  className="mt-1 accent-[var(--primary)]"
                  disabled={status === "submitting"}
                />
                <span className="text-sm text-[var(--muted-foreground)]">
                  Occasional project updates and notes. No spam.
                </span>
              </label>

              {status === "error" && errorMessage && (
                <div className="flex items-center gap-2.5 p-4 border border-[var(--primary)]/40 bg-[var(--primary)]/8 rounded-[2px] text-sm text-[var(--primary)]">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {status === "success" && (
                <div className="flex items-center gap-2.5 p-4 border border-[var(--accent)]/40 bg-[var(--accent)]/8 rounded-[2px] text-sm text-[var(--accent)]">
                  <Check size={16} className="shrink-0" />
                  <span>Enquiry received. I&apos;ll reply within 24 hours.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="btn-primary w-full !py-4 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === "submitting" ? (
                  "Sending enquiry…"
                ) : status === "success" ? (
                  "Enquiry sent"
                ) : (
                  <>
                    Submit enquiry <ArrowRight size={15} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
