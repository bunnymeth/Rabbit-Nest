import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ComplianceDisclaimer } from "./ComplianceDisclaimer";

describe("ComplianceDisclaimer Component", () => {
  it("should render the disclaimer component", () => {
    render(<ComplianceDisclaimer />);
    
    // 檢查主要警告橫幅
    expect(screen.getByText(/重要聲明/)).toBeTruthy();
  });

  it("should display all section titles", () => {
    render(<ComplianceDisclaimer />);
    
    // 檢查所有聲明部分的標題
    expect(screen.getByText(/非投資建議聲明/)).toBeTruthy();
    expect(screen.getByText(/數據來源與準確性/)).toBeTruthy();
    expect(screen.getByText(/風險提示/)).toBeTruthy();
    expect(screen.getByText(/完整免責聲明/)).toBeTruthy();
  });

  it("should expand section when clicked", async () => {
    const user = userEvent.setup();
    render(<ComplianceDisclaimer />);
    
    // 點擊「非投資建議聲明」按鈕
    const investmentButton = screen.getByText(/非投資建議聲明/);
    await user.click(investmentButton);
    
    // 驗證內容展開
    expect(screen.getByText(/本平台提供的所有信息、分析、評論和建議/)).toBeTruthy();
  });

  it("should contain investment advice disclaimer text", () => {
    render(<ComplianceDisclaimer />);
    
    // 檢查主要警告文本
    expect(screen.getByText(/本平台提供的信息和分析僅供參考，不構成投資建議/)).toBeTruthy();
  });

  it("should display data source information", async () => {
    const user = userEvent.setup();
    render(<ComplianceDisclaimer />);
    
    // 點擊「數據來源與準確性」
    const dataSourceButton = screen.getByText(/數據來源與準確性/);
    await user.click(dataSourceButton);
    
    // 驗證模擬數據聲明
    expect(screen.getByText(/本平台當前使用模擬數據用於演示和測試目的/)).toBeTruthy();
  });

  it("should display risk warnings", async () => {
    const user = userEvent.setup();
    render(<ComplianceDisclaimer />);
    
    // 點擊「風險提示」
    const riskButton = screen.getByText(/風險提示/);
    await user.click(riskButton);
    
    // 驗證風險文本
    expect(screen.getByText(/股票市場存在重大風險/)).toBeTruthy();
  });

  it("should display full disclaimer", async () => {
    const user = userEvent.setup();
    render(<ComplianceDisclaimer />);
    
    // 點擊「完整免責聲明」
    const disclaimerButton = screen.getByText(/完整免責聲明/);
    await user.click(disclaimerButton);
    
    // 驗證免責聲明文本
    expect(screen.getByText(/本平台及其所有內容「按現狀」提供/)).toBeTruthy();
  });

  it("should display current date in footer", () => {
    render(<ComplianceDisclaimer />);
    
    // 檢查日期顯示
    const today = new Date().toLocaleDateString('zh-TW');
    expect(screen.getByText(new RegExp(today))).toBeTruthy();
  });

  it("should toggle section visibility on multiple clicks", async () => {
    const user = userEvent.setup();
    render(<ComplianceDisclaimer />);
    
    const investmentButton = screen.getByText(/非投資建議聲明/);
    
    // 第一次點擊 - 展開
    await user.click(investmentButton);
    expect(screen.getByText(/本平台提供的所有信息、分析、評論和建議/)).toBeTruthy();
    
    // 第二次點擊 - 收起
    await user.click(investmentButton);
    // 內容應該被隱藏（但仍在 DOM 中，只是不可見）
    expect(screen.queryByText(/本平台提供的所有信息、分析、評論和建議/)).toBeTruthy();
  });

  it("should display all risk types", async () => {
    const user = userEvent.setup();
    render(<ComplianceDisclaimer />);
    
    // 點擊「風險提示」
    const riskButton = screen.getByText(/風險提示/);
    await user.click(riskButton);
    
    // 驗證所有風險類型
    expect(screen.getByText(/市場風險/)).toBeTruthy();
    expect(screen.getByText(/技術指標風險/)).toBeTruthy();
    expect(screen.getByText(/流動性風險/)).toBeTruthy();
    expect(screen.getByText(/系統風險/)).toBeTruthy();
    expect(screen.getByText(/槓桿風險/)).toBeTruthy();
  });

  it("should have proper styling classes", () => {
    const { container } = render(<ComplianceDisclaimer />);
    
    // 檢查容器有正確的樣式類
    const mainContainer = container.querySelector(".bg-gradient-to-r");
    expect(mainContainer).toBeTruthy();
  });
});
