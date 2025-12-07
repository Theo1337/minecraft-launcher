import React, { useState } from "react";

function ServerStatus() {
  const [status, setStatus] = useState(true);
  const [players, setPlayers] = useState([
    { name: "Theo3731", isHost: true },
    { name: "Player 2", isHost: false },
    { name: "Player 3", isHost: false },
    { name: "Player 3", isHost: false },
    { name: "Player 3", isHost: false },
  ]);
  return (
    <div className="absolute top-0 left-0">
      <div className="bg-white/20 px-4 py-0.5 group rounded-4xl hover:pb-2 hover:rounded-lg h-7 overflow-hidden hover:h-full transition">
        {status ? (
          <div className="flex items-center justify-center flex-col gap-2">
            <div className="flex items-center justify-center gap-2">
              <div className="bg-green-500 w-3 aspect-square rounded-full"></div>
              <div className="uppercase">Servidor Online</div>
            </div>

            <div className="group-hover:opacity-100 transition opacity-0 flex flex-col w-full items-center gap-2 max-h-36 overflow-y-auto">
              {players
                .sort((a, b) => b.isHost - a.isHost)
                .map((player, i) => (
                  <div key={i} className="flex items-center gap-2 w-full">
                    <img
                      src={`https://mc-heads.net/avatar/${player.name}`}
                      className="w-6 h-6 rounded"
                    />
                    <div className="flex items-start justify-center flex-col">
                      <div className="font-bold text-purple-200">
                        {player.name}
                      </div>
                      <div
                        className={`${
                          player.isHost ? "text-green-500" : "text-neutral-500"
                        } text-xs -mt-1`}
                      >
                        {player.isHost ? "Host" : "Online"}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <div className="border-2 border-red-500 w-3 aspect-square rounded-full"></div>
            <div className="uppercase text-neutral-500">Servidor Offline</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ServerStatus;
