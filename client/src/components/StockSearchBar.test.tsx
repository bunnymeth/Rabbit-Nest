import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StockSearchBar } from "./StockSearchBar";

const mockStocks = [
  { symbol: "2330", name: "台積電", price: 625.0, change: 2.5, changePercent: 0.4 },
  { symbol: "2454", name: "聯發科", price: 1285.0, change: -1.2, changePercent: -0.1 },
  { symbol: "2412", name: "中華電", price: 35.5, change: 0.8, changePercent: 0.2 },
];

describe("StockSearchBar", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("應該渲染搜索欄", () => {
    const mockOnSelect = vi.fn();
    render(
      <StockSearchBar
        stocks={mockStocks}
        onSelectStock={mockOnSelect}
      />
    );

    const input = screen.getByPlaceholderText(/搜索股票代碼或名稱/);
    expect(input).toBeTruthy();
  });

  it("應該根據代碼搜索股票", async () => {
    const mockOnSelect = vi.fn();
    render(
      <StockSearchBar
        stocks={mockStocks}
        onSelectStock={mockOnSelect}
      />
    );

    const input = screen.getByPlaceholderText(/搜索股票代碼或名稱/);
    await userEvent.type(input, "2330");

    await waitFor(() => {
      expect(screen.getByText("2330 - 台積電")).toBeTruthy();
    });
  });

  it("應該根據名稱搜索股票", async () => {
    const mockOnSelect = vi.fn();
    render(
      <StockSearchBar
        stocks={mockStocks}
        onSelectStock={mockOnSelect}
      />
    );

    const input = screen.getByPlaceholderText(/搜索股票代碼或名稱/);
    await userEvent.type(input, "台積電");

    await waitFor(() => {
      expect(screen.getByText("2330 - 台積電")).toBeTruthy();
    });
  });

  it("應該在選擇股票時調用回調函數", async () => {
    const mockOnSelect = vi.fn();
    render(
      <StockSearchBar
        stocks={mockStocks}
        onSelectStock={mockOnSelect}
      />
    );

    const input = screen.getByPlaceholderText(/搜索股票代碼或名稱/);
    await userEvent.type(input, "2330");

    await waitFor(() => {
      const option = screen.getByText("2330 - 台積電");
      fireEvent.click(option);
    });

    expect(mockOnSelect).toHaveBeenCalledWith(mockStocks[0]);
  });

  it("應該在沒有匹配結果時顯示提示", async () => {
    const mockOnSelect = vi.fn();
    render(
      <StockSearchBar
        stocks={mockStocks}
        onSelectStock={mockOnSelect}
      />
    );

    const input = screen.getByPlaceholderText(/搜索股票代碼或名稱/);
    await userEvent.type(input, "9999");

    await waitFor(() => {
      expect(screen.getByText(/找不到符合/)).toBeTruthy();
    });
  });

  it("應該清除搜索欄", async () => {
    const mockOnSelect = vi.fn();
    render(
      <StockSearchBar
        stocks={mockStocks}
        onSelectStock={mockOnSelect}
      />
    );

    const input = screen.getByPlaceholderText(/搜索股票代碼或名稱/) as HTMLInputElement;
    await userEvent.type(input, "2330");

    expect(input.value).toBe("2330");

    const clearButton = screen.getByRole("button", { name: "" });
    fireEvent.click(clearButton);

    expect(input.value).toBe("");
  });
});
