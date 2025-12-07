import React from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "./ui/tooltip";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogHeader,
} from "./ui/dialog";
import { Settings } from "lucide-react";

function Sidebar({ user }) {
  async function handleLogout() {
    try {
      // eslint-disable-next-line global-require
      const { ipcRenderer } = require("electron");
      const res = await ipcRenderer.invoke("auth:logout");
      if (res && res.success) {
        // reload or navigate to login
        window.location.reload();
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }

  return (
    <Dialog>
      <div className="h-full py-2 -ml-0.5 w-[64px]">
        <div className="flex flex-col items-center h-full pb-2 justify-between">
          <div>
            <Tooltip>
              <TooltipTrigger asChild>
                <img
                  width={40}
                  height={40}
                  className="rounded"
                  src={`https://mc-heads.net/avatar/${user.name}`}
                />
              </TooltipTrigger>
              <TooltipContent className="font-bold text-base" side="right">
                {user.name}
              </TooltipContent>
            </Tooltip>
          </div>
          <DialogTrigger asChild>
            <div className="flex items-center">
              <div className="w-[46px] aspect-square flex justify-center items-center rounded-full hover:bg-white/10 cursor-pointer">
                <Settings />
              </div>
            </div>
          </DialogTrigger>
        </div>
      </div>

      <DialogContent className="bg-[#222121] border-none ">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <button onClick={handleLogout}>Logout</button>
      </DialogContent>
    </Dialog>
  );
}

export default Sidebar;
