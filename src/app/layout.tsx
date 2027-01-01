import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neko — Découvrez votre prochain anime",
  description:
    "Explorez les anime tendance sur AniList, recherchez votre prochain coup de cœur et gardez vos favoris.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
