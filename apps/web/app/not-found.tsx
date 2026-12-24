import { Center, Stack, Title } from "@mantine/core";
import Link from "next/link";

export default function NotFound() {
  return (
    <Center component="main" mih="100dvh">
      <Stack align="center">
        <Title>Página não encontrada</Title>
        <Link href="/">Voltar ao início</Link>
      </Stack>
    </Center>
  );
}
