import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import "../components/motion.css";
import MotionProvider from "../components/MotionProvider";
export const metadata: Metadata = {
  title: "Ameer Hamza | Architectural Design & Production",
  description:
    "Portfolio of Ameer Hamza, architectural design, exhibition production and 3D visualization professional based in Riyadh.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
