import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WaitlistForm } from "./WaitlistForm";
import { joinWaitlist } from "@/lib/waitlist";

vi.mock("@/lib/waitlist", async (original) => ({
  ...(await original<typeof import("@/lib/waitlist")>()),
  joinWaitlist: vi.fn(),
}));

const join = vi.mocked(joinWaitlist);
const submit = () => userEvent.click(screen.getByRole("button", { name: "Join early access" }));

async function fill() {
  await userEvent.type(screen.getByLabelText("Work email"), "asha@example.com");
  await userEvent.type(screen.getByLabelText("Company"), "Example Clinics");
  await userEvent.type(screen.getByLabelText("Who do you need to call, and why?"), "Appointment reminders");
  await userEvent.click(screen.getByLabelText("Now"));
}

beforeEach(() => {
  join.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("WaitlistForm", () => {
  it("shows no errors before anything is entered", () => {
    render(<WaitlistForm />);
    expect(screen.getByLabelText("Work email")).not.toHaveAttribute("aria-invalid");
  });

  it("checks a field when you leave it", async () => {
    render(<WaitlistForm />);
    await userEvent.type(screen.getByLabelText("Work email"), "asha");
    await userEvent.tab();
    expect(screen.getByLabelText("Work email")).toHaveAccessibleDescription(/name@company.com/);
  });

  it("moves to the first problem and sends nothing when answers are missing", async () => {
    render(<WaitlistForm />);
    await submit();
    expect(screen.getByLabelText("Work email")).toHaveFocus();
    expect(screen.getByText("Choose when you need it.")).toBeVisible();
    expect(join).not.toHaveBeenCalled();
  });

  it("confirms once the request is saved", async () => {
    join.mockResolvedValue();
    render(<WaitlistForm />);
    await fill();
    await submit();
    expect(await screen.findByRole("heading", { name: "You're on the list." })).toHaveFocus();
    expect(join).toHaveBeenCalledWith(expect.objectContaining({ email: "asha@example.com", timing: "now" }));
  });

  it("keeps every answer when saving fails", async () => {
    join.mockRejectedValue(new Error("offline"));
    render(<WaitlistForm />);
    await fill();
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("Your answers are still here");
    expect(screen.getByLabelText("Company")).toHaveValue("Example Clinics");
  });
});
