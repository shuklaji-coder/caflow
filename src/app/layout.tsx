import type { Metadata } from "next";
import "./globals.css";
import { CAFlowProvider } from "@/context/CAFlowContext";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = {
  title: "CAFlow — Gothal & Co. Chartered Accountants | Powered by Techlifa Technologies",
  description:
    "CA Practice Management & Automation Ecosystem — Automate. Organize. Grow. Prepared exclusively for CA. Milind G. Gothal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <CAFlowProvider>
          <AppShell>{children}</AppShell>
        </CAFlowProvider>
      </body>
    </html>
  );
}
