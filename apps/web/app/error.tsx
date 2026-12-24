"use client";

import { Button, Center, Stack, Title } from "@mantine/core";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Center component="main" mih="100dvh">
      <Stack align="center">
        <Title order={1}>Não foi possível carregar a página</Title>
        <Button onClick={reset}>Tentar novamente</Button>
      </Stack>
    </Center>
  );
}
