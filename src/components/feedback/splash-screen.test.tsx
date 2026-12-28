import { render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";

import { SplashScreen } from "@/components/feedback/splash-screen.component.js";
import { MotionProvider } from "@/providers/motion-provider.js";

it("announces localized indeterminate startup and uses caller branding", () => {
  render(
    <SplashScreen
      appName="Example"
      logo={<span>Brand mark</span>}
      message="Preparing example"
    />,
  );

  expect(screen.getByText("Example")).toBeVisible();
  expect(screen.getByText("Brand mark")).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("Preparing example");
  expect(screen.getByRole("progressbar")).toHaveAccessibleName(
    "Preparing example",
  );
  expect(screen.getByRole("progressbar")).not.toHaveAttribute("value");
});

it("forwards measured progress and maximum to the native progress bar", () => {
  const { rerender } = render(
    <SplashScreen
      appName="Example"
      message="Preparing example"
      progress={0}
      progressMax={4}
    />,
  );

  const progressBar = screen.getByRole("progressbar", {
    name: "Preparing example",
  });
  expect(progressBar).toHaveAttribute("value", "0");
  expect(progressBar).toHaveAttribute("max", "4");

  rerender(
    <SplashScreen
      appName="Example"
      message="Preparing example"
      progress={2}
      progressMax={4}
    />,
  );

  expect(
    screen.getByRole("progressbar", { name: "Preparing example" }),
  ).toHaveAttribute("value", "2");
});

it("renders recovery content without announcing progress", () => {
  render(
    <SplashScreen appName="Example">
      <div role="alert">Cannot start</div>
    </SplashScreen>,
  );

  expect(screen.getByRole("alert")).toHaveTextContent("Cannot start");
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
});

it("dismisses the startup surface when reduced motion is requested", async () => {
  const { rerender } = render(
    <MotionProvider mode="reduced">
      <SplashScreen appName="Example" />
    </MotionProvider>,
  );
  rerender(
    <MotionProvider mode="reduced">
      <SplashScreen appName="Example" visible={false} />
    </MotionProvider>,
  );
  await waitFor(() => expect(screen.queryByText("Example")).toBeNull());
});
