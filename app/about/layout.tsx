import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Abrar Quadri",
  description:
    "Explore Abrar Quadri's interactive 3D orbital mind map — software engineering focus, systems interests, hobbies, and favorite things revolving in 3D space.",
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
