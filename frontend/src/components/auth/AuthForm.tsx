"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api";
import { loginWithPassword } from "@/lib/auth-session";
import { toast } from "sonner";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      if (isRegister) {
        await apiClient.post("/users/register", { email, password, plan: "free" });
        toast.success("Account created!");
      }

      await loginWithPassword(email, password);
      router.push("/dashboard");
      router.refresh();
    } catch (submitError: unknown) {
      const msg = isRegister ? "Unable to create account." : "Unable to sign in.";
      setError(msg);
      toast.error(msg);
      console.error(submitError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card w-full max-w-md rounded-[28px] p-8 md:p-10">
      <div className="mb-8">
        <p className="mb-3 inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-white/55">
          {isRegister ? "Start for free" : "Welcome back"}
        </p>
        <h1 className="text-3xl font-semibold text-white">{isRegister ? "Create your workspace" : "Sign in to Prerender"}</h1>
        <p className="mt-3 text-sm text-white/55">
          {isRegister
            ? "Get dashboards, API keys, screenshots, and cache controls in minutes."
            : "Manage rendering traffic, purge stale pages, and test snapshots."}
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm text-white/70">Email</label>
          <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="h-11 rounded-xl border-white/10 bg-white/[0.03] px-4 text-white" />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-white/70">Password</label>
          <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={8} className="h-11 rounded-xl border-white/10 bg-white/[0.03] px-4 text-white" />
        </div>

        {isRegister ? (
          <div className="space-y-2">
            <label className="text-sm text-white/70">Confirm password</label>
            <Input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} type="password" required minLength={8} className="h-11 rounded-xl border-white/10 bg-white/[0.03] px-4 text-white" />
          </div>
        ) : null}

        {error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div> : null}

        <Button type="submit" size="lg" className="h-11 w-full rounded-xl text-sm font-medium">
          {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-white/50">
        <span>{isRegister ? "Already have an account?" : "Need an account?"}</span>
        <Link href={isRegister ? "/login" : "/register"} className="text-primary hover:text-primary/80">
          {isRegister ? "Sign in" : "Create one"}
        </Link>
      </div>
    </div>
  );
}