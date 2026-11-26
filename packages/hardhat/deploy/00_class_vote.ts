import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    await env.deploy("ClassVote", {
      account: env.namedAccounts.deployer,
      artifact: artifacts.ClassVote,
      args: [],
    });
  },
  { tags: ["ClassVote"] },
);
