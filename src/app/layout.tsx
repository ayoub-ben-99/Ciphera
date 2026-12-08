import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The House of Kemet | Stories carved in time",
  description: "Discover the art, stories, and enduring legacy of ancient Egypt at The House of Kemet.",
  openGraph: { title: "The House of Kemet", description: "Step into the extraordinary world of ancient Egypt.", type: "website", images: ["/egypt-hero.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
