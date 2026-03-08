import { betterAuth } from "better-auth";
import { prisma } from "./db";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { env } from "./env";
import { emailOTP } from "better-auth/plugins"
import { resend } from "./resend";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  socialProviders: {
    github: {
      clientId: env.AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.AUTH_GITHUB_CLIENT_SECRET,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID, 
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      accessType: "offline", 
      prompt: "select_account consent"
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        await resend.emails.send({
          from: 'RISE-LMS <onboarding@resend.dev>',
          to: [email],
          subject: 'RISE-LMS - Verify your email',
          html: `<p>Your OTP is <strong>${otp}</strong></p>`
        });
      }

    })
  ]
});