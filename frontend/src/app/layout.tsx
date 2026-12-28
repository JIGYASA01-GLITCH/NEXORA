import type { Metadata } from "next";
import { Geist, Geist_Mono as GeistMono } from "next/font/google";
import "./globals.css";
import WorkspaceShell from "@/components/WorkspaceShell";
import { BookmarkProvider } from "@/context/BookmarkContext";
import { UserPreferencesProvider } from "@/context/UserPreferencesContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = GeistMono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NEXORA | AI News Intelligence",
  description:
    "AI-powered news intelligence, research, event discovery and evidence analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <BookmarkProvider>
          <UserPreferencesProvider>
            <WorkspaceShell>{children}</WorkspaceShell>
          </UserPreferencesProvider>
        </BookmarkProvider>
      </body>
    </html>
  );
}