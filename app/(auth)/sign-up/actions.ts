"use server";

import { signJwt } from "@/lib/auth";
import { dbConn } from "@/lib/db";
import { formDataToObject } from "@/lib/helpers/formdata-converter";
import { userRegistrationSchema } from "@/lib/validation/user";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function signupAction(formData: FormData) {
    const dataObject = formDataToObject(formData);
    const result = userRegistrationSchema.safeParse(dataObject);

    if (!result.success) {
        return {
            status: "error",
            message: "Invalid sign-up detail 1"
        };
    }

    const data = result.data;

    const existing = await dbConn.user.findUnique({ where: { email: data.email } });
    if (existing) {
        return {
            status: "error",
            message: "Email already exists"
        };
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const user = await dbConn.user.create({
        data: { name: data.name, email: data.email, username: data.username, password: hashed },
    });

    const token = await signJwt({ id: user.id, email: user.email, name: user.name, role: user.role });

    const ck = await cookies();
    ck.set({
        name: "token",
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 1,
    });

    return {
        status: "success",
        message: "Signed up successfully"
    };
}