import type {Metadata} from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://francecourtier.fr"),
  title: {
    default: "France Courtier",
    template: "%s | France Courtier",
  },
  description:
    "France Courtier vous accompagne dans vos projets de prêt immobilier, rachat de crédits et assurance emprunteur.",
  openGraph: {siteName: "France Courtier", locale: "fr_FR", type: "website"},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
