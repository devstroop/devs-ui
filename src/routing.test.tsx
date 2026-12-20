import { act, render, renderHook, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import { routeFromPathname, usePathnameRoute } from "./routing.js";

type Route = "home" | "settings" | "users";

const ROUTES: Record<string, Route> = {
  "/": "home",
  "/settings/": "settings",
  "/users": "users",
};

const pathFor = (route: Route): string => {
  if (route === "home") return "/";
  return `/${route}`;
};

describe("routeFromPathname", () => {
  it("matches exact routes and normalizes trailing slashes", () => {
    expect(routeFromPathname("/", ROUTES, "home")).toBe("home");
    expect(routeFromPathname("///", ROUTES, "home")).toBe("home");
    expect(routeFromPathname("/users", ROUTES, "home")).toBe("users");
    expect(routeFromPathname("/users/", ROUTES, "home")).toBe("users");
    expect(routeFromPathname("/settings", ROUTES, "home")).toBe("settings");
    expect(routeFromPathname("/settings/", ROUTES, "home")).toBe("settings");
  });

  it("falls back to defaultRoute for unknown paths and prototype keys", () => {
    expect(routeFromPathname("/unknown", ROUTES, "home")).toBe("home");
    expect(routeFromPathname("toString", ROUTES, "home")).toBe("home");
  });
});

describe("usePathnameRoute", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("reads initial route and navigates via pushState", () => {
    window.history.replaceState(null, "", "/users");
    const { result } = renderHook(() => usePathnameRoute(ROUTES, "home", pathFor));

    expect(result.current[0]).toBe("users");

    act(() => {
      result.current[1]("settings");
    });

    expect(result.current[0]).toBe("settings");
    expect(window.location.pathname).toBe("/settings");
  });

  it("syncs multiple subscribers and reacts to popstate", () => {
    function NavHarness() {
      const [routeA, navigate] = usePathnameRoute(ROUTES, "home", pathFor);
      const [routeB] = usePathnameRoute(ROUTES, "home", pathFor);
      return (
        <div>
          <span data-testid="a">{routeA}</span>
          <span data-testid="b">{routeB}</span>
          <button type="button" onClick={() => navigate("users")}>
            go
          </button>
        </div>
      );
    }

    render(<NavHarness />);
    expect(screen.getByTestId("a")).toHaveTextContent("home");
    expect(screen.getByTestId("b")).toHaveTextContent("home");

    act(() => {
      screen.getByRole("button", { name: "go" }).click();
    });

    expect(screen.getByTestId("a")).toHaveTextContent("users");
    expect(screen.getByTestId("b")).toHaveTextContent("users");

    act(() => {
      window.history.replaceState(null, "", "/settings");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(screen.getByTestId("a")).toHaveTextContent("settings");
    expect(screen.getByTestId("b")).toHaveTextContent("settings");
  });

  it("does not push duplicate history entry when navigating to same route", () => {
    const startLen = window.history.length;
    const { result } = renderHook(() => usePathnameRoute(ROUTES, "home", pathFor));

    act(() => {
      result.current[1]("home");
    });

    expect(window.history.length).toBe(startLen);
  });

  it("uses initialPathname during server rendering", () => {
    function SsrView({ initialPathname }: { initialPathname?: string }) {
      const [route] = usePathnameRoute(ROUTES, "home", pathFor, initialPathname);
      return <span>{route}</span>;
    }

    expect(renderToString(<SsrView initialPathname="/users/" />)).toBe("<span>users</span>");
    expect(renderToString(<SsrView />)).toBe("<span>home</span>");
  });
});
