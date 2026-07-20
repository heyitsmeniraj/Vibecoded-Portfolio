import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundOrbs from "@/components/BackgroundOrbs";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const notoSansJp = Noto_Sans_JP({ subsets: ["latin"], weight: ['300', '400', '600'], variable: '--font-noto-sans-jp' });

export const metadata: Metadata = {
  title: "Ukiyo Digital",
  description: "Capturing the beauty of a fleeting moment in digital realities.",
  icons: {
    icon: "/assets/logo.png",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${notoSansJp.variable} relative min-h-screen overflow-x-hidden selection:bg-white selection:text-black flex flex-col`}>
        <LanguageProvider>
          <BackgroundOrbs />
          <Navbar />
          <main className="flex-grow pt-24">
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
