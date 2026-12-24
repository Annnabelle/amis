import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { useLocation } from "react-router-dom";

import { renderWithProviders } from "test/render";
import { useUrlToken } from "shared/lib/useUrlToken";

const Probe = () => {
  const token = useUrlToken();
  const { search } = useLocation();

  return (
    <div>
      <span data-testid="token">{token}</span>
      <span data-testid="search">{search}</span>
    </div>
  );
};

describe("useUrlToken", () => {
  it("отдаёт токен из адреса и убирает его оттуда", async () => {
    renderWithProviders(<Probe />, { route: "/reset-password?token=secret-1" });

    expect(screen.getByTestId("token")).toHaveTextContent("secret-1");

    await waitFor(() => {
      expect(screen.getByTestId("search").textContent).toBe("");
    });
  });

  it("остальные параметры адреса остаются на месте", async () => {
    renderWithProviders(<Probe />, {
      route: "/reset-password?token=secret-1&lang=ru",
    });

    await waitFor(() => {
      expect(screen.getByTestId("search")).toHaveTextContent("lang=ru");
    });

    expect(screen.getByTestId("search").textContent).not.toContain("token");
    expect(screen.getByTestId("token")).toHaveTextContent("secret-1");
  });

  it("без токена в адресе отдаёт пустую строку", () => {
    renderWithProviders(<Probe />, { route: "/reset-password" });

    expect(screen.getByTestId("token").textContent).toBe("");
  });
});
