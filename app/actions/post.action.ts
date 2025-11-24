"use server";

import { getCurrentUser } from "@/lib/current-user";
import { dbConn } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPost(content: string, imageUrl: string) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    try {
        const post = dbConn.post.create({
            data: {
                authorId: user.id,
                content,
                image: imageUrl
            }
        });

        revalidatePath("/");
        return {status: "success", message: "Post created successfully", post};
    } catch (err) {
        console.error("Failed to create post", await err);
        return {status: "error", message: "Failed to create post"};
    }
}

export async function getPosts() {
    const user = await getCurrentUser();
    if (!user) return [];

    try {
        return await dbConn.post.findMany({
            where: {
                authorId: user.id
            },
            orderBy: {
                createdAt: "desc"
            },

            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                    }
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                image: true,
                            }
                        }
                    },
                    orderBy: {
                        createdAt: "asc",
                    }
                },
                likes: {
                    select: {
                        authorId: true,
                        postId: true,
                    }
                },
                _count: {
                    select: {
                        comments: true,
                        likes: true,
                    }
                }
            }
        });
    } catch {
        return [];
    }
}

export type GetPostsType = Awaited<ReturnType<typeof getPosts>>;

export async function toggleLike(postId: string) {

    const user = await getCurrentUser();
    if (!user) redirect("/login");

    // check if like exists
    try {
        const existingLike = await dbConn.like.findUnique({
            where: {
                authorId_postId: {
                    authorId: user.id,
                    postId: postId,
                }
            }
        });

        const post = await dbConn.post.findUnique({
            where: { id: postId },
            select: { authorId: true },
        });

        if (!post) {
            return {
                status: "error",
                message: "Access denied"
            };
        }

        if (existingLike) {
            // unlike
            await dbConn.like.delete({
                where: {
                    authorId_postId: {
                        authorId: user.id,
                        postId,
                    },
                },
            });
        } else {
            // like and create notification (only if liking someone else's post)
            await dbConn.$transaction([
                dbConn.like.create({
                    data: {
                        authorId: user.id,
                        postId,
                    },
                }),
                ...(post.authorId !== user.id
                    ? [
                        dbConn.notification.create({
                        data: {
                            type: "LIKE",
                            userId: post.authorId, // recipient (post author)
                            creatorId: user.id, // person who liked
                            postId,
                        },
                        }),
                    ]
                    : []
                ),
            ]);
        }

        revalidatePath("/");
        return existingLike ? {
            status: "success",
            message: "You unliked ssuccessfully."
        } : {
            status: "success",
            message: "You liked ssuccessfully."
        };
    } catch (error) {
        console.error("Failed to toggle like", await error);
        return {
            status: "error",
            message: "Failed to toggle like"
        }
    }
}

export async function createComment(postId: string, content: string) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    try {

        const post = await dbConn.post.findUnique({
            where: { id: postId },
            select: { authorId: true },
        });

        if (!post) {
            return {
                status: "error",
                message: "Access denied"
            };
        }

        // Create comment and notification in a transaction
        const [comment] = await dbConn.$transaction(async (tx) => {
            // Create comment first
            const newComment = await tx.comment.create({
                data: {
                    content,
                    authorId: user.id,
                    postId,
                },
            });

            // Create notification if commenting on someone else's post
            if (post.authorId !== user.id) {
                await tx.notification.create({
                    data: {
                        type: "COMMENT",
                        userId: post.authorId,
                        creatorId: user.id,
                        postId,
                        commentId: newComment.id,
                    },
                });
            }

            return [newComment];
        });

        revalidatePath(`/`);
        return {
            status: "success",
            message: "You created a comment successfully.",
            comment: comment
        };
    } catch (error) {
        console.error("Failed to create comment:", await error);
        return {
            status: "error",
            message: "Failed to create comment."
        };
    }
}

export async function deletePost(postId: string) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    try {

        const post = await dbConn.post.findUnique({
            where: { id: postId },
            select: { authorId: true },
        });

        if (!post) {
            return {
                status: "error",
                message: "Access denied"
            };
        }
        if (post.authorId !== user.id) {
            return {
                status: "error",
                message: "Access denied"
            };
        };

        await dbConn.post.delete({
            where: { id: postId },
        });

        revalidatePath("/"); // purge the cache
        return {
            status: "success",
            message: "A post was deleted successfully.",
        };
    } catch (error) {
        console.error("Failed to delete post:", await error);
        return {
            status: "error",
            message: "Failed to delete post."
        };
    }
}