import type {Metadata} from "next";
import "./globals.css";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://francecourtier.fr"),
  title: {
    default: "France Courtier",
    template: "%s | France Courtier",
  },
  description:
    "France Courtier vous accompagne dans vos projets de prêt immobilier, rachat de crédits et assurance emprunteur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <div className="min-h-screen bg-white text-neutral-950">
          <Navbar />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}