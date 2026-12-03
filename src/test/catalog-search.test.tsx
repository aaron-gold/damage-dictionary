import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CatalogSearch } from "@/components/catalog/catalog-search";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
describe("Catalog search responsiveness", () => {
  it("keeps rapid typing immediate and submits only the finished phrase", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<CatalogSearch value="" onSearch={onSearch} />);
    const input = screen.getByRole("textbox", { name: "Search damage dictionary" });
    for (const value of ["f", "front", "front bumper"]) {
      fireEvent.change(input, { target: { value } });
      act(() => vi.advanceTimersByTime(30));
    }
    expect(input).toHaveValue("front bumper");
    expect(onSearch).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(180));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("front bumper");
  });
  it("clears immediately and cancels pending search work", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<CatalogSearch value="" onSearch={onSearch} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "tire" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    act(() => vi.runAllTimers());
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("");
    expect(screen.getByRole("textbox")).toHaveValue("");
  });
  it("cancels pending work when navigating to a different URL search", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    const { rerender, unmount } = render(<CatalogSearch value="tire" onSearch={onSearch} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "bumper" } });
    rerender(<CatalogSearch value="wheel" onSearch={onSearch} />);
    expect(screen.getByRole("textbox")).toHaveValue("wheel");
    act(() => vi.runAllTimers());
    expect(onSearch).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "hood" } });
    unmount();
    act(() => vi.runAllTimers());
    expect(onSearch).not.toHaveBeenCalled();
  });
});
