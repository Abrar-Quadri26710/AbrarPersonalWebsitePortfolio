import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lounge | Abrar Quadri",
  description:
    "An ambient orbital lounge with optional background audio and lighting controls — a quiet breather between exploring Abrar Quadri's software engineering projects.",
};

export default function RelaxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
