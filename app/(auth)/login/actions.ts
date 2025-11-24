"use server";

import { signJwt } from "@/lib/auth";
import { dbConn } from "@/lib/db";
import { formDataToObject } from "@/lib/helpers/formdata-converter";
import { userLoginSchema } from "@/lib/validation/user";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
    const dataObject = formDataToObject(formData);
    const result = userLoginSchema.safeParse(dataObject);

    if (!result.success) {
        return {
            status: "error",
            message: "Invalid login detail 1"
        };
    }

    const data = result.data;

    const user = await dbConn.user.findUnique({ where: { email: data.email } });
    if (!user) {
        return {
            status: "error",
            message: "Invalid login detail 2"
        };
    }

    const isValid = await bcrypt.compare(data.password, user.password);
    if (!isValid) {
        return {
            status: "error",
            message: "Invalid login detail 3"
        };
    }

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
        message: "Logged in successfully"
    };
}