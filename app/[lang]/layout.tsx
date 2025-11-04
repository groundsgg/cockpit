import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LocaleTransitionHandler } from "@/components/locale-transition-handler";
import { SidebarWrapper } from "@/components/sidebar-wrapper";
import { getUser } from "@/lib/dal";
import { getDictionary } from "./dictionaries";
import { validateLocale } from "@/lib/locale";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "de" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = validateLocale((await params).lang);
  const dict = await getDictionary(lang);
  return {
    title: dict.metadata.title,
    description: dict.metadata.description,
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const lang = validateLocale((await params).lang);
  const user = await getUser();
  const dict = await getDictionary(lang);

  return (
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <SidebarWrapper
            user={
              user
                ? {
                    name: user.name,
                    email: user.email,
                    avatar: undefined,
                    role: (user as { role?: string }).role,
                  }
                : undefined
            }
            dict={{
              ...dict.common,
              cockpit: dict.cockpit,
            }}
            fullDict={{
              activity: dict.activity,
              support: dict.support,
              gameSettings: dict.gameSettings,
            }}
            lang={lang}
          >
            {children}
          </SidebarWrapper>
        </ThemeProvider>
        <LocaleTransitionHandler />
      </body>
    </html>
  );
}
