import type { Metadata } from "next";
import "./globals.css";
import { AlertsProvider } from "@/lib/alerts-context";
import { WorkforceProvider } from "@/lib/workforce-context";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "RAQEB – AI Safety & Workforce Monitoring",
  description: "Automated monitoring and health indicators for operational safety.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AlertsProvider>
          <WorkforceProvider>
            <AppShell>{children}</AppShell>
          </WorkforceProvider>
        </AlertsProvider>
      </body>
    </html>
  );
}
