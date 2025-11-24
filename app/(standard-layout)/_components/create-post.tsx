"use client"

import { createPost } from "@/app/actions/post.action";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { FullUserType } from "@/lib/current-user";
import { ImageIcon, Loader2Icon, SendIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface FullUserTypeProps {
    userInfo: FullUserType;
}

export default function CreatePost({ userInfo }: FullUserTypeProps ) {
    
    const [ content, setContent ] = useState("");
    const [ imageUrl, setImageUrl ] = useState("");
    const [ isPosting, setIsPosting ] = useState(false);
    const [ showImageUpload, setShowImageUpload ] = useState(false);

    const handleSubmit = async () => {
        if (!content && !imageUrl) return;

        setIsPosting(true);
        try {
            const result = await createPost(content, imageUrl);
            if(result.status === "success"){
                setContent("");
                setImageUrl("");
                setShowImageUpload(false);
                toast.success(result.message);
            }
        } catch (err) {
            toast.error("Failed to create the post");
            console.error("Post creation failed: ", await err);
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="pt-6">
                <div className="space-y-4">
                    <div className="flex space-x-4">
                        <Avatar className="w-10 h-10">
                            <AvatarImage src={userInfo?.image || "/avatar.png"} />
                        </Avatar>
                        <Textarea
                            placeholder="What's on your mind?"
                            className="min-h-[100px] resize-none border-none focus-visible:ring-0 p-0 text-base"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            disabled={isPosting}
                        />
                    </div>

                    <div className="flex items-center justify-between border-t pt-4">
                        <div className="flex space-x-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-primary"
                                onClick={() => setShowImageUpload(!showImageUpload)}
                                disabled={isPosting}
                            >
                                <ImageIcon className="size-4 mr-2" />
                                Photo
                            </Button>
                        </div>

                        <Button
                            className="flex items-center"
                            onClick={handleSubmit}
                            disabled={(!content.trim() && !imageUrl) || isPosting}
                            >
                            {isPosting ? (
                                <>
                                <Loader2Icon className="size-4 mr-2 animate-spin" />
                                    Posting...
                                </>
                            ) : (
                                <>
                                <SendIcon className="size-4 mr-2" />
                                    Post
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>   
    )
}