import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        id: { label: "ID", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          console.log("Attempting login with:", credentials?.id);
          
          const res = await fetch("http://localhost:8000/api/login", {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify({
              id: credentials?.id,
              password: credentials?.password,
            }),
          });

          const data = await res.json();
          console.log("Login response:", data);

          if (res.ok && data && !data.err) {
            return data;
          }

          // Throw specific error message from backend
          throw new Error(data.err || "Failed to authenticate");

        } catch (error) {
          console.error("Auth error:", error);
          // Preserve the original error message
          throw new Error(error.message || "Failed to connect to authentication server");
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.fname = user.fname;
        token.lname = user.lname;
        token.assignedExams = user.assignedExams;
      }
      return token;
    },
    async session({ session, token }: { session: any, token: any }) {
      if (token) {
        session.user = {
          id: token.id as string,
          fname: token.fname as string,
          lname: token.lname as string,
          assignedExams: token.assignedExams as any[],
        };
      }
      return session;
    }
  },
  pages: {
    signIn: '/auth/login',
  },
  session: {
    strategy: "jwt",
  },
  debug: true, // Enable debug messages
});
