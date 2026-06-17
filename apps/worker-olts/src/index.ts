import type { Queue } from "@isp-workers/common";
import { Intelbras8820i } from "@isp-workers/olts";

async function main() {
  const queue: Queue = "olt.provsion";

  console.log(queue);

  const intelbras8820i = new Intelbras8820i({
    ip: "192.168.1.100",
    port: 2223,
    user: "admin",
    password: "123456",
  });

  const connected = intelbras8820i.connect();
  console.log({ connected });

  const whitelist = intelbras8820i.getWhitelist();
  console.log({ whitelist });
}

while (true) {
  try {
    await main();
  } catch (error) {
    console.error(
      "Main process encountered an error, continuing execution:",
      error,
    );
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
