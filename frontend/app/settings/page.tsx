"use client";

import { useEffect, useRef, useState } from "react";
import { api, asset, API_URL } from "@/lib/api";
import { Switch } from "@/components/Switch";

type Me = {
  id: string;
  username: string;
  email: string;
  tagline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  isProfilePublic: boolean;
  isEmailPublic: boolean;
  allowMessagesFrom: string;
  twoFactorEnabled: boolean;
};

export default function SettingsPage() {
  const [tab, setTab] = useState<"appearance" | "security">("appearance");
  const [me, setMe] = useState<Me | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [conf, setConf] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api<Me>("/api/me")
      .then((u) => {
        setMe(u);
        setUsername(u.username);
        setEmail(u.email);
        setTagline(u.tagline ?? "");
        setBio(u.bio ?? "");
      })
      .catch(() => setErr("Not authorized. Log in first."));
  }, []);

  function flash(text: string) {
    setMsg(text);
    setTimeout(() => setMsg(null), 2500);
  }

  async function saveProfile() {
    setErr(null);
    try {
      const updated = await api<Me>("/api/me", {
        method: "PUT",
        body: JSON.stringify({ username, email, tagline, bio }),
      });
      setMe(updated);
      flash("Profile saved");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    }
  }

  async function savePassword() {
    setErr(null);
    if (next !== conf) return setErr("New passwords do not match");
    try {
      await api("/api/me/password", {
        method: "PUT",
        body: JSON.stringify({ current: cur, next }),
      });
      setCur(""); setNext(""); setConf("");
      flash("Password changed");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Password change failed");
    }
  }

  async function upload(kind: "avatar" | "banner", file: File) {
    setErr(null);
    const fd = new FormData();
    fd.append("file", file);
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/api/me/${kind}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    if (!res.ok) return setErr("Upload failed (max 5MB, images only)");
    const data = await res.json();
    setMe((m) => (m ? { ...m, [kind === "avatar" ? "avatarUrl" : "bannerUrl"]: data[kind === "avatar" ? "avatarUrl" : "bannerUrl"] } : m));
    flash(kind === "avatar" ? "Avatar updated" : "Banner updated");
    window.dispatchEvent(new Event("me:updated"));
  }

  async function patchSettings(patch: Partial<Me>) {
    if (!me) return;
    const updated = { ...me, ...patch };
    setMe(updated);
    await api("/api/me/settings", {
      method: "PUT",
      body: JSON.stringify({
        isProfilePublic: updated.isProfilePublic,
        isEmailPublic: updated.isEmailPublic,
        allowMessagesFrom: updated.allowMessagesFrom,
      }),
    });
    flash("Settings saved");
  }

  if (err && !me) {
    return <div className="py-24 text-center font-mono text-sm text-danger">{err}</div>;
  }
  if (!me) {
    return <div className="py-24 text-center font-mono text-sm text-text-muted">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-6 sm:px-8">
      <div className="flex flex-col items-start gap-5 lg:flex-row lg:gap-6">
        {/* Левое меню */}
        <nav className="panel w-full shrink-0 p-2 lg:sticky lg:top-[88px] lg:w-56">
          <div className="px-3 pb-2 pt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-text-faint">
            account
          </div>
          <button
            onClick={() => setTab("appearance")}
            className={`flex w-full items-center gap-2 px-3 py-2 text-left font-mono text-[12px] font-bold transition ${
              tab === "appearance"
                ? "bg-accent/[0.08] text-accent"
                : "text-text-muted hover:bg-white/[0.03] hover:text-text"
            }`}
          >
            <span className={`size-1.5 ${tab === "appearance" ? "bg-accent" : "bg-text-faint"}`} />
            Appearance
          </button>
          <button
            onClick={() => setTab("security")}
            className={`mt-0.5 flex w-full items-center gap-2 px-3 py-2 text-left font-mono text-[12px] font-bold transition ${
              tab === "security"
                ? "bg-accent/[0.08] text-accent"
                : "text-text-muted hover:bg-white/[0.03] hover:text-text"
            }`}
          >
            <span className={`size-1.5 ${tab === "security" ? "bg-accent" : "bg-text-faint"}`} />
            Security
          </button>
        </nav>

        {/* Контент */}
        <div className="min-w-0 flex-1 space-y-5">
          {msg && (
            <div className="border border-border-strong bg-bg-element px-4 py-2.5 font-mono text-[11.5px] font-bold text-text">
              {msg}
            </div>
          )}
          {err && (
            <div className=" border border-danger/30 bg-danger/10 px-4 py-2.5 font-mono text-[11.5px] font-bold text-danger">
              {err}
            </div>
          )}

          {tab === "appearance" && (
            <>
              {/* Баннер + аватар */}
              <section className="panel overflow-hidden">
                <header className="panel-head">
                  <div>
                    <span className="eyebrow">profile // visuals</span>
                    <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Banner &amp; avatar</h2>
                  </div>
                </header>
                <div className="p-5 sm:p-6">
                  <div className="relative h-36 overflow-hidden border border-border bg-bg-elev">
                    {me.bannerUrl ? (
                      <img src={asset(me.bannerUrl)!} alt="" className="size-full object-cover" />
                    ) : (
                      <div className="size-full bg-black" />
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={() => bannerInput.current?.click()}
                      className="btn h-9"
                    >
                      Upload banner
                    </button>
                    <input
                      ref={bannerInput}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => e.target.files?.[0] && upload("banner", e.target.files[0])}
                    />
                    <span className="font-mono text-[11px] text-text-faint">PNG/JPG/WebP, max 5MB</span>
                  </div>

                  <div className="mt-6 flex items-center gap-4">
                    <div className="size-16 overflow-hidden border border-border bg-bg-elev">
                      {me.avatarUrl ? (
                        <img src={asset(me.avatarUrl)!} alt="" className="size-full object-cover" />
                      ) : (
                        <span className="flex size-full items-center justify-center font-mono text-xl font-bold text-text-muted">
                          {me.username[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <button
                        onClick={() => avatarInput.current?.click()}
                        className="btn h-9"
                      >
                        Upload avatar
                      </button>
                      <input
                        ref={avatarInput}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => e.target.files?.[0] && upload("avatar", e.target.files[0])}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Профиль */}
              <section className="panel overflow-hidden">
                <header className="panel-head">
                  <div>
                    <span className="eyebrow">profile // identity</span>
                    <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Profile</h2>
                  </div>
                </header>
                <div className="space-y-4 p-5 sm:p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="field-label">Username</label>
                      <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="input h-10"
                      />
                    </div>
                    <div>
                      <label className="field-label">Email</label>
                      <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input h-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="field-label">Tagline</label>
                    <input
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Reverse engineer"
                      className="input h-10"
                    />
                  </div>
                  <div>
                    <label className="field-label">Bio</label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      className="input h-auto py-2"
                    />
                  </div>
                  <button
                    onClick={saveProfile}
                    className="btn btn-primary h-10 px-6"
                  >
                    Save changes
                  </button>
                </div>
              </section>

              {/* Пароль */}
              <section className="panel overflow-hidden">
                <header className="panel-head">
                  <div>
                    <span className="eyebrow">auth // credentials</span>
                    <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Password</h2>
                  </div>
                </header>
                <div className="space-y-4 p-5 sm:p-6">
                  <div>
                    <label className="field-label">Current password</label>
                    <input type="password" value={cur} onChange={(e) => setCur(e.target.value)}
                      className="input h-10" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="field-label">New password</label>
                      <input type="password" value={next} onChange={(e) => setNext(e.target.value)}
                        className="input h-10" />
                    </div>
                    <div>
                      <label className="field-label">Confirm new</label>
                      <input type="password" value={conf} onChange={(e) => setConf(e.target.value)}
                        className="input h-10" />
                    </div>
                  </div>
                  <button
                    onClick={savePassword}
                    className="btn btn-primary h-10 px-6"
                  >
                    Change password
                  </button>
                </div>
              </section>
            </>
          )}

          {tab === "security" && (
            <>
              {/* Приватность */}
              <section className="panel overflow-hidden">
                <header className="panel-head">
                  <div>
                    <span className="eyebrow">security // privacy</span>
                    <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Privacy</h2>
                  </div>
                </header>
                <div className="divide-y divide-border">
                  <div className="flex items-center justify-between px-6 py-4">
                    <div>
                      <div className="font-sans text-[13px] font-semibold text-text">Public profile</div>
                      <div className="mt-0.5 font-sans text-[11.5px] text-text-muted">Anyone can view your profile page</div>
                    </div>
                    <Switch checked={me.isProfilePublic} onChange={(v) => patchSettings({ isProfilePublic: v })} />
                  </div>
                  <div className="flex items-center justify-between px-6 py-4">
                    <div>
                      <div className="font-sans text-[13px] font-semibold text-text">Show email</div>
                      <div className="mt-0.5 font-sans text-[11.5px] text-text-muted">Display email on your public profile</div>
                    </div>
                    <Switch checked={me.isEmailPublic} onChange={(v) => patchSettings({ isEmailPublic: v })} />
                  </div>
                  <div className="flex items-center justify-between px-6 py-4">
                    <div>
                      <div className="font-sans text-[13px] font-semibold text-text">Who can message me</div>
                      <div className="mt-0.5 font-sans text-[11.5px] text-text-muted">Limit private messages</div>
                    </div>
                    <select
                      value={me.allowMessagesFrom}
                      onChange={(e) => patchSettings({ allowMessagesFrom: e.target.value })}
                      className="input h-9 w-auto"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="members">Registered members</option>
                      <option value="following">People I follow</option>
                      <option value="none">Nobody</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* 2FA */}
              <section className="panel overflow-hidden">
                <header className="panel-head">
                  <div>
                    <span className="eyebrow">security // 2fa</span>
                    <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Two-factor authentication</h2>
                  </div>
                </header>
                <div className="flex items-center justify-between px-6 py-4">
                  <div>
                    <div className="font-sans text-[13px] font-semibold text-text">TOTP (Google Authenticator / Aegis)</div>
                    <div className="mt-1 font-mono text-[10.5px]">
                      status:{" "}
                      <span className={me.twoFactorEnabled ? "font-bold text-accent" : "font-bold text-warning"}>
                        {me.twoFactorEnabled ? "enabled" : "disabled"}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => alert("2FA setup coming in the next update")}
                    className="btn h-9"
                  >
                    {me.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
                  </button>
                </div>
              </section>

              {/* Данные и опасная зона */}
              <section className="panel overflow-hidden">
                <header className="panel-head">
                  <div>
                    <span className="eyebrow">security // data</span>
                    <h2 className="mt-1.5 font-sans text-sm font-bold text-text">Data &amp; danger zone</h2>
                  </div>
                </header>
                <div className="divide-y divide-border">
                  <div className="flex items-center justify-between px-6 py-4">
                    <div>
                      <div className="font-sans text-[13px] font-semibold text-text">Download my data</div>
                      <div className="mt-0.5 font-sans text-[11.5px] text-text-muted">JSON dump of all your posts and topics</div>
                    </div>
                    <button
                      onClick={() => alert("Data export coming in the next update")}
                      className="btn h-9"
                    >
                      Request dump
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-6 py-4">
                    <div>
                      <div className="font-sans text-[13px] font-semibold text-danger">Delete account</div>
                      <div className="mt-0.5 font-sans text-[11.5px] text-text-muted">Irreversible. All data will be removed</div>
                    </div>
                    {confirmDelete ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => alert("Account deletion coming in the next update")}
                          className="btn h-9 border-danger bg-danger text-bg hover:bg-danger/90"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDelete(false)}
                          className="btn h-9"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDelete(true)}
                        className="btn btn-danger h-9"
                      >
                        Delete...
                      </button>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}