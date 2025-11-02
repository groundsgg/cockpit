import { LayoutDashboard, Users, Settings, Activity } from "lucide-react";
import { redirect } from "next/navigation";
import { verifySession, getUser } from "@/lib/dal";
import { AuthButton } from "@/components/auth-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleToggle } from "@/components/locale-toggle";
import { getDictionary } from "./dictionaries";
import type { Locale } from "./dictionaries";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const session = await verifySession();

  if (!session) {
    redirect(`/${lang}/login`);
  }

  const user = await getUser();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              {dict.home.title}
            </h1>
            <p className="text-muted-foreground mt-2">
              {dict.home.administrationSubtitle}
            </p>
            {user && (
              <p className="text-sm text-muted-foreground mt-1">
                {dict.home.loggedInAs} {user.email || user.name}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <LocaleToggle />
            <ThemeToggle />
            <AuthButton signOutText={dict.common.signOut} />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title={dict.home.users.title}
            description={dict.home.users.description}
            icon={Users}
          />
          <DashboardCard
            title={dict.home.activity.title}
            description={dict.home.activity.description}
            icon={Activity}
          />
          <DashboardCard
            title={dict.home.settings.title}
            description={dict.home.settings.description}
            icon={Settings}
          />
          <DashboardCard
            title={dict.home.dashboard.title}
            description={dict.home.dashboard.description}
            icon={LayoutDashboard}
          />
        </div>

        <div className="mt-8 rounded-lg border bg-card p-6">
          <h2 className="text-2xl font-semibold mb-4">
            {dict.home.welcomeTitle}
          </h2>
          <p className="text-muted-foreground">
            {dict.home.welcomeDescription}
          </p>
        </div>
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-lg border bg-card p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className="rounded-md bg-primary/10 p-2">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
}
