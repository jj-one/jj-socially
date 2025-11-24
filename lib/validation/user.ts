import "server-only";

import z from "zod";

export const userRegistrationSchema = z.object({
  name: z.string().min(3, "Your full name is required and can't be less than 3 charaters"),
  email: z.email().min(4, "Your emiled is required"),
  username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must not exceed 20 characters")
    .regex(
      /^[a-zA-Z0-9._]+$/,
      "Username can only contain letters, numbers, dots, and underscores"
    ),
  password: z.string().min(5, "Password must be at least 5 characters").regex(/^\S+$/, "Password cannot contain spaces"),
});

export const userLoginSchema = z.object({
  email: z.email().min(4, "Your emiled is required"),
  password: z.string().min(5, "Password must be at least 5 characters").regex(/^\S+$/, "Password cannot contain spaces"),
});