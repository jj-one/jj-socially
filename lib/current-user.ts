import "server-only";

// lib/current-user.ts
import { cookies } from 'next/headers';
import { verifyJwt } from '@/lib/auth';
import { dbConn } from "./db";
import { count } from "console";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  return token ? await verifyJwt(token) : null;
}

export async function getCurrentUserFull() {
  const user = await getCurrentUser();
  if (!user) return null;

  const fullUser = await dbConn.user.findUnique({
    where: {id: user.id},
    select: {
      id: true,
      name: true,
      username: true,
      email: true,

      bio: true,
      image: true,
      location: true,
      website: true,
      role: true,

      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
        }
      }
    }
  });

  return fullUser;
}

export type FullUserType = Awaited<ReturnType<typeof getCurrentUserFull>>;
