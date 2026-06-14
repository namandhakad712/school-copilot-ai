import type { Metadata } from "next";
import "./globals.css";
import { ErrorBoundary } from "./error-boundary";

export const metadata: Metadata = {
  title: "Classroom Co-Pilot AI — Voice-Enabled Teaching Assistant",
  description:
    "Hands-free, voice-first AI co-pilot for Haryana government school smart classrooms. Hinglish concept simplification and interactive quizzing via Mistral AI.",
};

export const viewport = "width=device-width, initial-scale=1";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
