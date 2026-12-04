import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background">
      <h1 className="text-4xl font-semibold text-foreground">Built in Saudi</h1>
      <p className="text-muted">Foundation check</p>
      <ThemeToggle />
    </main>
  );
}