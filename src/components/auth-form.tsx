"use client";
import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

export function AuthForm({ mode }: { mode: "login" | "register" | "technician" }) {
  const action = mode !== "register" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, {});
  const isRegister = mode === "register";
  return (
    <form action={formAction}>
      {mode === "technician" && <input type="hidden" name="portal" value="technician" />}
      {state.error && (
        <div className="form-error" role="alert">
          {state.error}
        </div>
      )}
      {isRegister && (
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            placeholder="Jordan Lee"
          />
        </div>
      )}
      <div className="field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          minLength={isRegister ? 10 : 1}
          maxLength={72}
          placeholder={isRegister ? "At least 10 characters" : "Your password"}
        />
        {isRegister && (
          <span className="form-help">Use at least 10 characters.</span>
        )}
      </div>
      <Button className="full" disabled={pending}>
        {pending ? (
          <>
            <span className="spinner" />{" "}
            {isRegister ? "Creating account…" : "Signing in…"}
          </>
        ) : isRegister ? (
          "Create your account"
        ) : (
          "Sign in"
        )}
      </Button>
      {mode !== "technician" && <p
        style={{
          textAlign: "center",
          fontSize: 13,
          margin: "20px 0 0",
          color: "#60727c",
        }}
      >
        {isRegister ? "Already have an account?" : "New to CityLight?"}{" "}
        <Link className="text-link" href={isRegister ? "/login" : "/register"}>
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>}
    </form>
  );
}
