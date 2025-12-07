import React, { useState, useEffect } from "react";
import { Spinner } from "../ui/spinner";
import Header from "../Header";
import { Progress } from "../ui/progress";

function Loading({ gameLaunching, setLaunching }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Baixando...");

  useEffect(() => {
    if (!gameLaunching) return;

    // eslint-disable-next-line global-require
    const { ipcRenderer } = require("electron");

    // Listen for game:event messages from main process
    const handleGameEvent = (event, data) => {
      if (!data) return;

      if (data.type === "progress") {
        // payload: { task, total, percent }
        const task = data.payload?.task || 0;
        const total = data.payload?.total || 1;
        const percentValue = Math.min(100, Math.max(0, (task / total) * 100));
        setProgress(percentValue);

        // update status with download info if available
        if (data.payload?.task !== undefined) {
          setStatus(`Baixando... ${Math.round(percentValue)}%`);
        }
      } else if (data.type === "data") {
        // game output
        setStatus(`${data.payload || "Processando..."}`.slice(0, 100));
      } else if (data.type === "debug") {
        // debug output
        console.log("[game:debug]", data.payload);
      } else if (data.type === "close") {
        // game exited
        setStatus("O jogo terminou.");
        setLaunching(false);
      }
    };

    ipcRenderer.on("game:event", handleGameEvent);

    return () => {
      ipcRenderer.removeListener("game:event", handleGameEvent);
    };
  }, [gameLaunching]);

  return (
    <div className="top-0 right-0 h-screen w-screen absolute  bg-[#222121] z-50">
      <Header />
      <div className="flex flex-col items-center justify-center w-screen h-[85vh]">
        <div className="relative flex items-center justify-center'">
          <Spinner className="size-[500px] text-purple-500 blur-xl Z-10" />
          <div className="bg-[#222121] flex items-center justify-center flex-col gap-6 h-[350px] aspect-square absolute top-20 left-20 Z-50 rounded-full">
            <img src={"/icon.png"} width={200} height={200} />
            {!gameLaunching && (
              <div className="-mt-4 font-bold uppercase text-xl">
                Carregando...
              </div>
            )}
          </div>
        </div>
        {gameLaunching && (
          <div className="max-w-4/12 w-full mt-12">
            <div className="flex flex-col gap-2 items-center justify-center">
              <div className="font-bold uppercase text-sm">
                Carregando o jogo...
              </div>
              <div className="w-full">
                <Progress value={progress} />
              </div>
              <div className="text-neutral-400 uppercase text-xs text-center ">
                {status}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Loading;
