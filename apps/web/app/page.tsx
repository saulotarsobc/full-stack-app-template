import { appName } from "./settings";
import { ThemeSwitcher } from "./theme-switcher";
import { appControllerHealth } from "@fullstack-app/api-client";
import { Badge, Center, Stack, Title } from "@mantine/core";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const health = await appControllerHealth({ timeout: 2500 }).catch(() => null);
  const online = health?.status === "ok";

  return (
    <Center component="main" mih="100dvh">
      <Stack align="center">
        <Title>{appName}</Title>
        <Badge variant="light" color={online ? "teal" : "orange"}>
          {online ? "API online" : "API indisponível"}
        </Badge>
        <ThemeSwitcher />
      </Stack>
    </Center>
  );
}
