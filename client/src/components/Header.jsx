import { X, Minus } from "lucide-react";
import React from "react";

function Header() {
  return (
    <div id="titlebar" className="w-full h-[48px]">
      <div className="flex items-center z-50 h-full w-full justify-end">
        <div
          onClick={() => {
            require("electron").ipcRenderer.send("window:minimize");
          }}
          className="h-full aspect-square flex items-center justify-center transition hover:bg-white/10 cursor-pointer no-drag"
        >
          <Minus className="w-6 h-6" />
        </div>
        <div
          onClick={() => {
            require("electron").ipcRenderer.send("window:close");
          }}
          className="h-full aspect-square flex items-center justify-center transition hover:bg-red-500/60 cursor-pointer no-drag"
        >
          <X className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

export default Header;
