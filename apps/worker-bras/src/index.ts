import type { Queue } from "@isp-workers/common";

async function main() {
  console.log("worker-bras");

  const queue: Queue = "olt.deprovision";

  console.log(queue);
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
