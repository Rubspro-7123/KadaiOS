import "./style.css";
import "./crown.css";
import type { ReactNode } from "react";
import WorkspaceShell from "./workspace-shell";
import {CrownWorkspace} from "./crown-workspace";

export const metadata = { title: "KadaiOS | Cafe operations", description: "Cafe operations workspace" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><CrownWorkspace><WorkspaceShell>{children}</WorkspaceShell></CrownWorkspace></body></html>;
}
