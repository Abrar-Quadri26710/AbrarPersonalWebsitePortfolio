import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects | Abrar Quadri",
  description:
    "Searchable and interactive software engineering project archive by Abrar Quadri — full-stack web applications, virtual operating systems, RISC-V CPU emulation, and mainframe systems.",
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
