import React, { useState, useEffect } from "react";

import Loading from "./Loading";
import { Header, ServerStatus, Sidebar } from "../";

import { Button } from "../ui/button";
import { Popover, PopoverTrigger } from "../ui/popover";
import { ChevronUp } from "lucide-react";
import { PopoverContent } from "@radix-ui/react-popover";
import { Slider } from "@mui/material";

function Homepage({ user }) {
  const [launching, setLaunching] = useState(false);
  const [ramValue, setRamValue] = useState({
    min: 2,
    max: 8,
  });

  // Load RAM settings from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ramSettings");
      if (saved) {
        const parsed = JSON.parse(saved);
        setRamValue(parsed);
      }
    } catch (e) {
      console.error("Failed to load RAM settings:", e);
    }
  }, []);

  useEffect(() => {
    if (launching) return;

    const element = document.querySelector(".border-gradient");

    let angle = 0;
    const rotateGradient = () => {
      angle = (angle + 1) % 360; // Increment angle and keep it within 0-360
      element.style.setProperty("--gradient-angle", `${angle}deg`);
      requestAnimationFrame(rotateGradient); // Smooth animation loop
    };

    rotateGradient(); // Start the animation
  }, [launching]);

  async function handlePlay() {
    try {
      setLaunching(true);
      // eslint-disable-next-line global-require
      const { ipcRenderer } = require("electron");
      // quick ping to ensure main handler is available
      try {
        const ping = await ipcRenderer.invoke("game:ping");
        if (!ping || !ping.success) {
          console.error(
            "game:ping failed, game:launch may not be available yet"
          );
          setLaunching(false);
          return;
        }
      } catch (err) {
        console.error("game:ping error:", err);
        setLaunching(false);
        return;
      }

      const profilePath =
        "C:/Users/bethu/AppData/Roaming/ModrinthApp/profiles/Fabulously Optimized";
      const directory =
        "C:/Users/bethu/AppData/Roaming/ModrinthApp/meta/versions/1.21.10";
      const res = await ipcRenderer.invoke("game:launch", {
        memory: { min: `${ramValue.min}G`, max: `${ramValue.max}G` },
        profilePath,
        directory,
      });
      if (!res || !res.success) {
        console.error("Launch failed:", res && res.error);
        // You can add UI feedback here
        setLaunching(false);
        return;
      }
      console.log("Launched, pid:", res.pid);
      // keep launching state until process ends or user navigates away
    } catch (e) {
      console.error(e);
      setLaunching(false);
    }
  }
  const marks = [
    {
      value: 2,
      label: "2",
    },
    {
      value: 4,
      label: "4",
    },
    {
      value: 8,
      label: "8",
    },
    {
      value: 16,
      label: "16",
    },
    {
      value: 32,
      label: "32",
    },
  ];

  if (launching)
    return <Loading gameLaunching={true} setLaunching={setLaunching} />;

  return (
    <div className="relative w-screen h-screen  overflow-hidden">
      <div className="w-full h-full flex items-start justify-start">
        <Sidebar user={user} />
        <Header />
      </div>
      <div className="rounded-tl-4xl absolute top-12 left-15 bottom-0 w-full bg-black/30 overflow-hidden border-white/10 z-50">
        <div className="w-full h-full pr-20 pl-5 py-3">
          <div className="absolute top-0 left-0 w-full h-full bg-radial from-transparent to-black/90 -z-10"></div>
          <img
            src="/background.gif"
            alt="background"
            className="w-full h-full opacity-20 absolute top-0 -left-9 -z-20"
          />
          <div className="w-full h-full items-center relative justify-between flex flex-col z-50">
            <img
              src="/logo.png"
              width={400}
              alt="NSMP Logo"
              className="absolute  top-30"
            />
            <div className="w-full flex items-center justify-between">
              <div>
                <ServerStatus />
              </div>
              <div className="text-neutral-500 text-sm">VERSION 0.0.1</div>
            </div>
            <div className="w-full flex items-center justify-between">
              <div>c</div>
              <div className="flex gap-2">
                <Button
                  onClick={handlePlay}
                  disabled={launching}
                  className="border-gradient bg-purple-500/26 hover:bg-purple-500/30 cursor-pointer text-3xl p-8"
                >
                  Play
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <div className="play-button transition text-white rounded-lg flex items-center justify-center p-2 cursor-pointer">
                      <ChevronUp />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="outline-none bg-purple-500/30 p-3 px-6 w-44.5 rounded-lg mb-2 mr-5">
                    <div className="flex flex-col gap-4">
                      <div className="font-bold">Uso de RAM:</div>
                      <div className="text-white text-xs">
                        Min:
                        <Slider
                          color="purple"
                          className="text-purple-500"
                          marks={marks}
                          step={null}
                          min={2}
                          max={ramValue.max}
                          value={ramValue.min}
                          onChange={(e, v) => {
                            setRamValue({ ...ramValue, min: v });
                            localStorage.setItem(
                              "ramSettings",
                              JSON.stringify({
                                ...ramValue,
                                min: v,
                              })
                            );
                          }}
                        />
                      </div>
                      <div className="text-white text-xs">
                        Max:
                        <Slider
                          color="purple"
                          className="text-purple-500"
                          marks={marks}
                          step={null}
                          min={ramValue.min}
                          max={32}
                          value={ramValue.max}
                          onChange={(e, v) => {
                            setRamValue({ ...ramValue, max: v });
                            localStorage.setItem(
                              "ramSettings",
                              JSON.stringify({
                                ...ramValue,
                                max: v,
                              })
                            );
                          }}
                        />
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Homepage;
