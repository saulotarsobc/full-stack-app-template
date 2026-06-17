import { Intelbras8820i } from "@isp-workers/olts";

async function main() {
  const intelbras4840e = new Intelbras8820i({
    ip: "45.7.119.38",
    port: 5034,
    user: "admin",
    password: "10l15p130A@",
    protocol: "telnet",
  });

  console.log("Connecting...");
  await intelbras4840e.connect();

  console.log("Getting status...");
  const status = await intelbras4840e.getStatusByGponOnu({ gpon: 2, onu: 1 });
  console.log(status);

  console.log("Disconnecting...");
  await intelbras4840e.disconnect();
}

main();
