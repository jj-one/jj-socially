"use server";

import { clearUserCache } from "@/lib/auth-cache";
import { getCurrentUser } from "@/lib/current-user";
import { dbConn } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logoutAction() {
  const ck = await cookies();

  // Clear token
  ck.set({
    name: "token",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0, // Immediately expire
  });

  await clearUserCache();
}

export async function getRandomUsers() {
  const  user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const randomUsers = dbConn.user.findMany({
      where: {AND: [
        {NOT: {
          id: user.id,
        }},
        {NOT: {
          followers: {
            some: {
              followerId: user.id
            }
          }
        }},
      ]},
      select: {
        id: true,
        name: true,
        username: true,
        image: true,

        _count: {
          select: {
            followers: true,
          }
        }
      },
      take: 3,
    });
    return randomUsers;
  } catch (err) {
    console.error("Error fetching the random users", await err);
    return [];
  }
}

export async function ToggleFollow(userId: string) {
  const user = await getCurrentUser();

  if(!user) redirect("login");
  if(userId === "" || userId === user.id) {
    return {
      status: "error",
      message: "You are not doing the right thing",
    }
  }

  try {
    const alreadyFollowed = await dbConn.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: user.id,
          followingId: userId,
        }
      }
    });

    if(alreadyFollowed) {
      await dbConn.follows.delete({
        where: {
          followerId_followingId: {
            followerId: user.id,
            followingId: userId,
          }
        }
      });
      revalidatePath("/");
      return {
        status: "success",
        message: "Unfollowed the user successfully",
      }
    } else {
      await dbConn.$transaction([
        dbConn.follows.create({
          data: {
            followerId: user.id,
            followingId: userId,
          }
        }),

        dbConn.notification.create({
          data: {
            type: "FOLLOW",
            creatorId: user.id,
            userId: userId
          }
        }),
      ]);

      revalidatePath("/");
      return {
        status: "success",
        message: "Followed the user successfully",
      }
    }
  } catch {
    return {
      status: "error",
      message: "The follow operation failed",
    }
  }

}

