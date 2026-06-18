import { Intelbras8820i } from "@syntor-isp/intelbras-8820i";

async function main() {
  const olt = new Intelbras8820i({
    ip: "45.7.119.38",
    port: 5034,
    user: "admin",
    password: "10l15p130A@",
    protocol: "telnet",
    timeout: 10000,
  });

  console.log("\n=== Connecting...");
  await olt
    .connect()
    .then(() => console.log("Connected"))
    .catch(() => console.error("Connection failed"));

  // console.log("\n=== Get status by gpon onu 1");
  // await olt
  //   .getStatusByGponOnu({ gpon: 2, onu: 1 })
  //   .then((status) => console.log(status))
  //   .catch(() => console.error("Failed to get status"));

  // console.log("\n=== Get status by gpon onu 2");
  // await olt
  //   .getStatusByGponOnu({ gpon: 2, onu: 2 })
  //   .then((status) => console.log(status))
  //   .catch(() => console.error("Failed to get status"));

  // console.log("\n=== Get status by gpon onu 3");
  // await olt
  //   .getStatusByGponOnu({ gpon: 2, onu: 3 })
  //   .then((status) => console.log(status))
  //   .catch(() => console.error("Failed to get status"));

  // console.log("\n=== Running command: `session connections show`");
  // await olt
  //   .exec("session connections show")
  //   .then((result) => console.log(result))
  //   .catch(() => console.error("Failed to run command"));

  // console.log("\n=== Running command: `onu show refresh`");
  // await olt
  //   .onuShowRefresh()
  //   .then((result) => console.log(result))
  //   .catch(() => console.error("Failed to run command"));

  // console.log("\n=== Get ONU inventory for all GPON's");
  // await olt
  //   .getOnuInventory({ gpon: "all" })
  //   .then((inventory) => console.log(inventory))
  //   .catch((err) => console.error("Failed to get inventory", err));

  // console.log("\n=== Get ONU inventory for gpon 2");
  // await olt
  //   .getOnuInventory({ gpon: 2 })
  //   .then((inventory) => console.log(inventory))
  //   .catch((err) => console.error("Failed to get inventory", err));

  // console.log("\n=== Get ONU inventory for gpon 2 onu 1");
  // await olt
  //   .getOnuInventory({ gpon: 2, onu: 1 })
  //   .then((inventory) => console.log(inventory))
  //   .catch((err) => console.error("Failed to get inventory", err));

  // console.log("\n=== Get OLT show port");
  // await olt
  //   .getOltShowPort()
  //   .then((port) => console.log(port))
  //   .catch((err) => console.error("Failed to get port", err));

  console.log("\n=== Disconnecting...");
  await olt
    .disconnect()
    .then(() => console.log("Disconnected"))
    .catch(() => console.error("Disconnection failed"));
}

main();
