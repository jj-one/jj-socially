"use client";

import { useAuth } from "@/context/auth-context";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginForm({action,}: {action: (formData: FormData) => Promise<any>;}) {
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

          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Logging in..." : "Login"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

