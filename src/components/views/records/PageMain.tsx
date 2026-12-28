import { ReactNode } from "react";

export const PageMain = ({ children }: { children: ReactNode }) => (
  <main className="w-full max-w-7xl mx-auto px-4 md:px-8 pt-22 pb-24 xl:pb-10 3xl:pt-24">{children}</main>
);
