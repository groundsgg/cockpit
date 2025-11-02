import { LayoutDashboard, Users, Settings, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight">
            Cockpit Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Administration für grounds.gg
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title="Benutzer"
            description="Benutzer verwalten"
            icon={Users}
          />
          <DashboardCard
            title="Aktivität"
            description="Systemaktivität überwachen"
            icon={Activity}
          />
          <DashboardCard
            title="Einstellungen"
            description="Systemeinstellungen"
            icon={Settings}
          />
          <DashboardCard
            title="Dashboard"
            description="Übersicht"
            icon={LayoutDashboard}
          />
        </div>

        <div className="mt-8 rounded-lg border bg-card p-6">
          <h2 className="text-2xl font-semibold mb-4">Willkommen im Cockpit</h2>
          <p className="text-muted-foreground">
            Dieses Dashboard wurde erfolgreich mit Next.js 16.0.1, TypeScript,
            Tailwind CSS, shadcn/ui und lucide-react eingerichtet.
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
