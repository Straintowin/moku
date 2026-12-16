import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "MOKU — авторское освещение",
  description: "Авторские светильники в японской эстетике.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
