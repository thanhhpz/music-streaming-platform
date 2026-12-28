import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { Navbar } from '@/components/navbar';
import { Providers } from "@/components/providers";
import { Player } from "@/components/player/player";
import { ToastHost } from "@/components/toast-host";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: 'Music App', template: '%s · Music App' },
  description: 'Web nghe nhạc trực tuyến',
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-neutral-950 text-white">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-black"
        >
          Bỏ qua tới nội dung
        </a>
        <Providers>
          <AuthProvider>
            <Navbar />
            {/* pb-24: chừa chỗ để thanh player cố định không che nội dung */}
            <div className="pb-32 md:pb-24">{children}</div>
            <Player />
            <ToastHost />
          </AuthProvider>
        </Providers>


      </body>
    </html>
  );
}
