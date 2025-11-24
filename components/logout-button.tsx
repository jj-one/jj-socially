'use client';

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTransition } from "react";
import { logoutAction } from "@/app/actions/user.action";
import { useAuth } from "@/context/auth-context";

export function LogoutButton({ link }: {link: boolean}) {
  const [isPending, startTransition] = useTransition();
  const { refreshUser } = useAuth();

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          try {
            toast.success("Logging out...");
            await logoutAction();
            await refreshUser();
            window.location.href = "/login";
          } catch {
            toast.error("Your network may be having issue. Try again shortly.");
            console.error("Your network may be having issue. Try again shortly.");
          }
        });
      }}
    >
      <Button 
        type="submit" 
        variant="destructive" 
        disabled={isPending}
        className={link ? "w-full" : ""}
      >
        {isPending ? "Logging out..." : "Logout"}
      </Button>
    </form>
  );
}


