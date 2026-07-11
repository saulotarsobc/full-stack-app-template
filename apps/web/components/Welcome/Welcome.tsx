"use client";

import { useEffect, useState } from "react";
import { Anchor, Badge, Group, Loader, Text, Title } from "@mantine/core";
import { appControllerStatus, type AppStatusResponseDto } from "@fullstack-app/api-client";
import classes from "./Welcome.module.css";

export function Welcome() {
  const [status, setStatus] = useState<AppStatusResponseDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Exemplo de uso do pacote @fullstack-app/api-client: chama GET /app/status.
  useEffect(() => {
    appControllerStatus()
      .then(setStatus)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Erro ao consultar a API"));
  }, []);

  return (
    <>
      <Title className={classes.title} ta="center" mt={100}>
        Welcome to{" "}
        <Text inherit variant="gradient" component="span" gradient={{ from: "pink", to: "yellow" }}>
          Mantine
        </Text>
      </Title>
      <Text c="dimmed" ta="center" size="lg" maw={580} mx="auto" mt="xl">
        This starter Next.js project includes a minimal setup for server side rendering, if you want to learn more on
        Mantine + Next.js integration follow{" "}
        <Anchor href="https://mantine.dev/guides/next/" size="lg">
          this guide
        </Anchor>
        . To get started edit page.tsx file.
      </Text>
      <Group justify="center" mt="xl" gap="xs">
        <Text size="sm" c="dimmed">
          API status:
        </Text>
        {error ? (
          <Badge color="red" variant="light">
            {error}
          </Badge>
        ) : status ? (
          <Badge color="green" variant="light">
            {status.status}
          </Badge>
        ) : (
          <Loader size="xs" />
        )}
      </Group>
    </>
  );
}
