import { withAuth } from "next-auth/middleware";

// Защищаем app-роуты и API-роуты, требующие авторизации.
// Лендинг (/), /login, /register и /api/auth/* остаются публичными.
export default withAuth({
  pages: { signIn: "/login" },
  callbacks: {
    authorized: ({ req, token }) => {
      // Для API-роутов: если нет токена — возвращаем false,
      // withAuth вернёт 401 JSON-ответ вместо редиректа.
      const isApi = req.nextUrl.pathname.startsWith("/api");
      if (isApi) return !!token;
      // Для страниц: если нет токена — редирект на /login.
      return !!token;
    },
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/api/habits/:path*",
    "/api/checkins/:path*",
    "/api/reflection/:path*",
    "/api/stats/:path*",
  ],
};
