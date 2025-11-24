"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { useState, useTransition } from "react";
import { toast } from "sonner";


export default function SignupForm({action,}: {action: (formData: FormData) => Promise<any>;}) {
  const { refreshUser } = useAuth();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function handleAction(formData: FormData) {
    startTransition(async () => {
      setError("");

      try {
        const res = await action(formData);

        // If the server action RETURNED an error
        if (res?.status === "error") {
          setError(res.message);
          toast.error(res.message);
          return;
        }

        await refreshUser();
        window.location.href = "/";
      } catch {
        setError("Your network may be having issue. Try again shortly.");
        toast.error("Your network may be having issue. Try again shortly.");
        console.error("Your network may be having issue. Try again shortly.");
      }
    });
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Welcome Back</CardTitle>
        <CardDescription>JJ Custom Login Form</CardDescription>
      </CardHeader>

      <CardContent>
        <form action={handleAction} className="space-y-4 max-w-md mx-auto mt-10">
          {error && <p className="text-red-500">{error}</p>}

          <Input name="name" type="text" placeholder="Your full name" required />
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="username" type="text" placeholder="username" required />
          <Input name="password" type="password" placeholder="Password" required />

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Signing up..." : "Sign up"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

