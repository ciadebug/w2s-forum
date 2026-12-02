const RULES = [
  {
    title: "No phishing, scams or fraud",
    description: "Social engineering, fake logins and payment scams are prohibited. Share knowledge, not victims.",
  },
  {
    title: "No illegal or harmful content",
    description: "No stolen data, doxxing or CSAM. Malware is tolerated for analysis only, never for distribution.",
  },
  {
    title: "Respect other members",
    description: "No harassment, hate speech or personal attacks. Disagree with arguments, not people.",
  },
  {
    title: "Search before posting",
    description: "Check existing threads and use descriptive titles. Duplicates and low-effort posts get removed.",
  },
  {
    title: "No spam or unsolicited ads",
    description: "Referral links, mass tagging and self-promotion without context belong nowhere on the forum.",
  },
  {
    title: "Protect your privacy",
    description: "Never publish personal data of others. Use PGP for sensitive comms and verify keys before sharing.",
  },
  {
    title: "Keep research reproducible",
    description: "Include versions, logs and technical details so others can verify and build on your findings.",
  },
  {
    title: "Moderators have the final word",
    description: "Follow staff instructions. Disputes are handled privately — never escalate them in public.",
  },
];

export function ForumRules() {
  return (
    <section className="panel overflow-hidden">
      <header className="panel-head">
        <div>
          <span className="eyebrow">protocol // rules</span>
          <div className="mt-1.5 flex items-center gap-2.5">
            <h2 className="font-sans text-lg font-bold tracking-tight text-text">Forum rules</h2>
            <span className=" border border-border bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] font-semibold text-text-faint">
              read before posting
            </span>
          </div>
        </div>
        <a href="/faq" className="btn h-8 px-3 text-[11px]">
          FAQ
        </a>
      </header>

      <div className="grid sm:grid-cols-2">
        {RULES.map((rule, index) => (
          <div
            key={rule.title}
            className="group flex gap-3.5 border-b border-border/60 px-5 py-4 transition hover:bg-white/[0.02] sm:px-6 sm:odd:border-r sm:odd:border-r-border/60"
          >
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center border border-border font-mono text-[10px] font-bold text-text-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <p className="font-sans text-[13px] font-semibold text-text">{rule.title}</p>
              <p className="mt-1 font-sans text-[12px] leading-relaxed text-text-muted">{rule.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
