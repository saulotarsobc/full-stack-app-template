import { expect, test } from "@playwright/test";

test("consulta a API e preserva o tema ao recarregar", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("API online")).toBeVisible();
  await page.getByText("Escuro", { exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-mantine-color-scheme", "dark");
});

test("página ausente oferece retorno ao início", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto("/pagina-inexistente");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Voltar ao início" }).click();
  await expect(page.getByText("API online")).toBeVisible();
});
