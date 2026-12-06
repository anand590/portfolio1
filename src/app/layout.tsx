import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anandarraman V M — AI & Full-Stack Developer",
  description:
    "Interactive portfolio of Anandarraman V M, Computer Science Engineering student specializing in AI/ML, Computer Vision, 3D Spatial Reconstruction, and Full-Stack Development.",
  keywords: [
    "Anandarraman V M",
    "AI Developer",
    "Computer Vision",
    "3D Spatial Reconstruction",
    "Full-Stack Developer",
    "VEYRA",
    "Next.js",
    "Three.js",
  ],
};

export const viewport: Viewport = {
  themeColor: "#021517",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${inter.variable} ${jetbrainsMono.variable} bg-[#021517] text-white antialiased`}
    >
      <body className="min-h-screen bg-[#021517] font-sans text-white selection:bg-[#20454c] selection:text-white overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
