"use client"

import { ToggleFollow } from "@/app/actions/user.action";
import { Button } from "@/components/ui/button";
import { Loader2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function FollowButton({ userId }: {userId: string}) {
    const [ isLoading, setIsLoading ] = useState(false);

    const handleFollow = async () => {
        setIsLoading(true);

        try {
            const result = await ToggleFollow(userId);
            if(result.status === "error") {
                toast.error(result.message);
            } else if(result.status === "success") {
                toast.success(result.message);
            }
        } catch (err) {
            toast.error("Error following the user");
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <Button
            size="sm"
            variant="secondary"
            disabled={isLoading}
            onClick={handleFollow}
            className="w-20"
        >
            {isLoading ? <Loader2Icon className="size-4 animate-spin" /> : "Follow"}
        </Button>
    );
}