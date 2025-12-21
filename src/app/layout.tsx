import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import { Providers } from "./providers";
import Navbar from "@/components/Navbar";
import ChatbotProvider from "@/components/ChatbotProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OAuth Authentication App",
  description: "Next.js authentication app with Google OAuth and JWT",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Navbar />
          {children}
          <ChatbotProvider />
        </Providers>
      </body>
    </html>
  );
}
