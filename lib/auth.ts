import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { getServerSession, NextAuthOptions } from "next-auth";
import { Role } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        if (!credentials) {
          return null;
        }

        const user =
          await prisma.user.findUnique({
            where: {
              email:
                credentials.email,
            },
          });

        if (!user || !user.isActive) {
          return null;
        }

        const valid =
          await bcrypt.compare(
            credentials.password,
            user.password
          );

        if (!valid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({
      token,
      user,
    }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      return token;
    },

    async session({
      session,
      token,
    }) {
      session.user.id = token.id;
      session.user.role = token.role as string;

      return session;
    },
  },

  secret:
    process.env.NEXTAUTH_SECRET,
};

export async function requireUser(roles?: Role[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("UNAUTHENTICATED");
  if (roles && !roles.includes(session.user.role as Role)) throw new Error("FORBIDDEN");
  return session.user;
}
