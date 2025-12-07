// main/msmc-login.js
// Simple script to run Microsoft auth using msmc and print tokens.
// Run this from the project root with `node ./main/msmc-login.js` or require it from your Electron main.

const path = require("path");
const { saveAuth, loadAuth, isExpired } = require("./auth-store");

async function loginMicrosoft({ adapter = "electron", useStored = true } = {}) {
  // returns { success: boolean, authorization?, token?, fromStore?:boolean, error? }
  try {
    if (useStored) {
      const stored = await loadAuth();
      if (stored && !isExpired(stored)) {
        return {
          success: true,
          authorization: stored.authorization,
          token: stored.token,
          fromStore: true,
        };
      }
    }

    // eslint-disable-next-line global-require
    const { Auth } = require("msmc");

    if (typeof Auth !== "function") {
      return { success: false, error: "msmc.Auth not found" };
    }

    const authManager = new Auth("select_account");
    const xboxManager = await authManager.launch(adapter);
    const token = await xboxManager.getMinecraft();

    const authorization =
      typeof token.mclc === "function" ? token.mclc() : token;

    // persist
    try {
      await saveAuth({ authorization, token });
    } catch (e) {
      // non-fatal
      console.warn("Failed saving auth:", e && e.message ? e.message : e);
    }

    return { success: true, authorization, token, fromStore: false };
  } catch (err) {
    return {
      success: false,
      error: err && err.message ? err.message : String(err),
    };
  }
}

// CLI runner for debugging: `node main/msmc-login.js`
if (require.main === module) {
  (async () => {
    const res = await loginMicrosoft({ adapter: "raw" });
    if (res.success) {
      console.log("Authorization (mclc):");
      console.dir(res.authorization, { depth: 2 });
      process.exit(0);
    }
    console.error("Login failed:", res.error);
    process.exit(2);
  })();
}

module.exports = { loginMicrosoft };
