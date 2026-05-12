import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge, getToolLabel } from "../ToolCallBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "result" | "call" | "partial-call" = "result"
): ToolInvocation {
  if (state === "result") {
    return { toolCallId: "1", toolName, args, state, result: "ok" } as ToolInvocation;
  }
  return { toolCallId: "1", toolName, args, state } as ToolInvocation;
}

// --- getToolLabel unit tests ---

test("getToolLabel: str_replace_editor create", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/Card.jsx" })).toBe("Creating Card.jsx");
});

test("getToolLabel: str_replace_editor str_replace", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/App.jsx" })).toBe("Editing App.jsx");
});

test("getToolLabel: str_replace_editor insert", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/App.jsx" })).toBe("Editing App.jsx");
});

test("getToolLabel: str_replace_editor view", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("Viewing App.jsx");
});

test("getToolLabel: str_replace_editor undo_edit", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Undoing edit in App.jsx");
});

test("getToolLabel: file_manager delete", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/Button.jsx" })).toBe("Deleting Button.jsx");
});

test("getToolLabel: file_manager rename", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/Button.jsx", new_path: "/Btn.jsx" })).toBe("Renaming Button.jsx");
});

test("getToolLabel: unknown tool falls back to toolName", () => {
  expect(getToolLabel("unknown_tool", { command: "something" })).toBe("unknown_tool");
});

// --- ToolCallBadge render tests ---

test("shows green dot when state is result", () => {
  const inv = makeInvocation("str_replace_editor", { command: "create", path: "/Card.jsx" }, "result");
  const { container } = render(<ToolCallBadge toolInvocation={inv} />);
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});

test("shows spinner when state is not result", () => {
  const inv = makeInvocation("str_replace_editor", { command: "create", path: "/Card.jsx" }, "call");
  const { container } = render(<ToolCallBadge toolInvocation={inv} />);
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});

test("renders label for file_manager delete", () => {
  const inv = makeInvocation("file_manager", { command: "delete", path: "/old.jsx" }, "result");
  render(<ToolCallBadge toolInvocation={inv} />);
  expect(screen.getByText("Deleting old.jsx")).toBeDefined();
});

test("falls back to tool name for unknown tools", () => {
  const inv = makeInvocation("custom_tool", { command: "run", path: "/foo.js" });
  render(<ToolCallBadge toolInvocation={inv} />);
  expect(screen.getByText("custom_tool")).toBeDefined();
});
