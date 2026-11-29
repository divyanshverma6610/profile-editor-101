"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import Dialog from "@/components/Dialog";

export default function InstallButton() {
  const install = useInstallPrompt();
  const [help, setHelp] = useState(false);
  if (install.status === "installed") return null;
  return <>
    <button className="install-btn" type="button" onClick={async () => {
      if (install.status !== "can-install") { setHelp(true); return; }
      try { await install.promptInstall(); } catch { setHelp(true); }
    }}><Download size={15}/><span>Install app</span></button>
    {help && <Dialog title="Install Portraitify" onClose={() => setHelp(false)}>
      {install.status === "ios" ? <p>Open Portraitify in Safari, tap Share, then choose <strong>Add to Home Screen</strong> and confirm.</p> :
        <><p>In Chrome or Edge, open the browser menu and choose <strong>Install app</strong> or <strong>Install page as app</strong> when available.</p>
        <p>On a Mac with Safari, choose <strong>File → Add to Dock</strong>. You can also use the studio directly in this browser.</p></>}
    </Dialog>}
  </>;
}
