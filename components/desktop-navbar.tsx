import { BellIcon, HomeIcon, UserIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";;
import { getCurrentUser } from "@/lib/current-user";
import { ThemeModeToggle } from "./theme-toggle";
import { LogoutButton } from "./logout-button";
//import { useAuth } from "@/context/auth-context";

async function DesktopNavbar() {
  const user = await getCurrentUser();



  return (
    <div className="hidden md:flex items-center space-x-4">
      <ThemeModeToggle />

      <Button variant="ghost" className="flex items-center gap-2" asChild>
        <Link href="/">
          <HomeIcon className="w-4 h-4" />
          <span className="hidden lg:inline">Home</span>
        </Link>
      </Button>

      {user ? (
        <>
          <Button variant="ghost" className="flex items-center gap-2" asChild>
            <Link href="/notifications">
              <BellIcon className="w-4 h-4" />
              <span className="hidden lg:inline">Notifications</span>
            </Link>
          </Button>
          <Button variant="ghost" className="flex items-center gap-2" asChild>
            <Link
              href={`/profile/${user.id}`}
            >
              <UserIcon className="w-4 h-4" />
              <span className="hidden lg:inline">Profile</span>
            </Link>
          </Button>
          <LogoutButton link={false} />
        </>
      ) : (
        <>
            <Link href="/login" className={buttonVariants()}>Login</Link>
            <Link href="/sign-up" className={buttonVariants({ variant: 'outline' })}>Sign Up</Link>
        </>
      )}
    </div>
  );
}
export default DesktopNavbar;