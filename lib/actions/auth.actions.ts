"use server";

import { cookies } from "next/headers";
import { Query } from "node-appwrite";
import { databases, DATABASE_ID } from "../appwrite.config";

const otpStore = new Map<
  string,
  {
    otp: string;
    expiresAt: number;
    email: string;
    verified: boolean;
    adminId: string;
    adminName: string;
  }
>();

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function verifyAdminCredentials(email: string, password: string) {
  try {
    const admins = await databases.listDocuments(
      DATABASE_ID!,
      process.env.ADMIN_COLLECTION_ID!,
      [Query.equal("email", [email])]
    );

    if (admins.documents.length === 0) {
      return {
        success: false,
        error: "Invalid email or password",
      };
    }

    const admin = admins.documents[0];

    if (admin.password !== password) {
      return {
        success: false,
        error: "Invalid email or password",
      };
    }

    const otp = generateOTP();
    const sessionId = `session_${Date.now()}_${Math.random()}`;
    const expiresAt = Date.now() + 60000;

    otpStore.set(sessionId, {
      otp,
      expiresAt,
      email: admin.email,
      verified: false,
      adminId: admin.$id,
      adminName: admin.name,
    });

    const { sendOTPEmail } = await import("@/lib/email");
    await sendOTPEmail({ email: admin.email, otp, adminName: admin.name });

    return {
      success: true,
      sessionId,
      expiresAt,
    };
  } catch (error) {
    console.error("Error verifying credentials:", error);
    return {
      success: false,
      error: "An error occurred. Please try again.",
    };
  }
}

export async function verifyOTP(sessionId: string, otp: string) {
  try {
    const session = otpStore.get(sessionId);

    if (!session) {
      return {
        success: false,
        error: "Invalid session. Please start again.",
      };
    }

    if (Date.now() > session.expiresAt) {
      otpStore.delete(sessionId);
      return {
        success: false,
        error: "OTP has expired. Please request a new one.",
      };
    }

    if (session.otp !== otp) {
      return {
        success: false,
        error: "Invalid OTP. Please try again.",
      };
    }

    otpStore.delete(sessionId);

    const authData = JSON.stringify({
      authenticated: true,
      adminId: session.adminId,
      email: session.email,
      name: session.adminName,
    });

    (await cookies()).set("admin-auth", authData, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24,
    });

    return {
      success: true,
      adminName: session.adminName,
    };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return {
      success: false,
      error: "An error occurred. Please try again.",
    };
  }
}

export async function resendOTP(sessionId: string) {
  try {
    const session = otpStore.get(sessionId);

    if (!session) {
      return {
        success: false,
        error: "Invalid session. Please start again.",
      };
    }

    const otp = generateOTP();
    const newSessionId = `session_${Date.now()}_${Math.random()}`;
    const expiresAt = Date.now() + 60000;

    otpStore.delete(sessionId);
    otpStore.set(newSessionId, {
      otp,
      expiresAt,
      email: session.email,
      verified: false,
      adminId: session.adminId,
      adminName: session.adminName,
    });

    const { sendOTPEmail } = await import("@/lib/email");
    await sendOTPEmail({
      email: session.email,
      otp,
      adminName: session.adminName,
    });

    return {
      success: true,
      sessionId: newSessionId,
      expiresAt,
    };
  } catch (error) {
    console.error("Error resending OTP:", error);
    return {
      success: false,
      error: "An error occurred. Please try again.",
    };
  }
}

export async function checkAuthStatus() {
  try {
    const cookieStore = await cookies();
    const authCookie = cookieStore.get("admin-auth");

    if (!authCookie) {
      return { authenticated: false };
    }

    const authData = JSON.parse(authCookie.value);
    return {
      authenticated: authData.authenticated === true,
      admin: {
        id: authData.adminId,
        email: authData.email,
        name: authData.name,
      },
    };
  } catch {
    return { authenticated: false };
  }
}

export async function logout() {
  try {
    (await cookies()).delete("admin-auth");
    return { success: true };
  } catch (error) {
    console.error("Error logging out:", error);
    return { success: false };
  }
}
