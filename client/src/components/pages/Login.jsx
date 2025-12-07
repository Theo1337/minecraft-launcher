import React, { useState, useEffect } from "react";
import Header from "../Header";
import Loading from "./Loading";
import { Button } from "../ui/button";

// MSMC is handled in main process. Use IPC to request logins.

function Login({ setUser }) {
  const [loading, setLoading] = useState(true); // start with loading
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Minimum loading time for natural feel
  const MIN_LOADING_MS = 1200;

  useEffect(() => {
    // on mount, check for stored auth and skip login if valid
    let mounted = true;
    (async () => {
      const start = Date.now();
      try {
        // eslint-disable-next-line global-require
        const { ipcRenderer } = require("electron");
        const res = await ipcRenderer.invoke("auth:get");
        const elapsed = Date.now() - start;
        const wait = Math.max(0, MIN_LOADING_MS - elapsed);
        setTimeout(() => {
          if (!mounted) return;
          if (
            res &&
            res.success &&
            res.valid &&
            res.auth &&
            res.auth.authorization
          ) {
            if (typeof setUser === "function") setUser(res.auth.authorization);
          } else {
            setLoading(false);
          }
        }, wait);
      } catch (e) {
        setTimeout(() => {
          if (!mounted) return;
          setLoading(false);
        }, MIN_LOADING_MS);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [setUser]);

  async function handleMicrosoftLogin() {
    setError(null);
    setLoading(true);
    const start = Date.now();
    try {
      // eslint-disable-next-line global-require
      const { ipcRenderer } = require("electron");
      const res = await ipcRenderer.invoke("auth:login", {
        provider: "microsoft",
      });
      const elapsed = Date.now() - start;
      const wait = Math.max(0, MIN_LOADING_MS - elapsed);
      setTimeout(() => {
        if (res && res.success) {
          setUser(res.result);
        } else {
          setError(res && res.error ? res.error : "Unknown error");
          setLoading(false);
        }
      }, wait);
    } catch (err) {
      setError(String(err.message || err));
      setLoading(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <Header />
      <div className="h-[90vh] flex items-center flex-col justify-center gap-10">
        <div className="text-center flex gap-2 flex-col">
          <div className="font-bold text-4xl">
            Seja bem vindo(a) ao <span className="text-purple-500">NSMP</span>
          </div>
          <div className="text-neutral-400">
            Faça login com sua conta Microsoft para começar a jogar!
          </div>
        </div>
        <Button
          className="bg-purple-500 hover:bg-purple-500/80 text-white cursor-pointer"
          onClick={handleMicrosoftLogin}
        >
          Entrar com Microsoft
        </Button>
      </div>
    </div>
  );
}

export default Login;
