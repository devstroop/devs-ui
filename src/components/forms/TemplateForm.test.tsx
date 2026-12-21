import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { CompareValidator } from "../validators/CompareValidator.js";
import { EmailValidator } from "../validators/EmailValidator.js";
import { LengthValidator } from "../validators/LengthValidator.js";
import { RequiredValidator } from "../validators/RequiredValidator.js";
import { TemplateForm } from "./TemplateForm.js";
import { TextBox } from "./TextBox.js";

describe("TemplateForm & Validators", () => {
  it("blocks invalid submit with validator messages and calls onValidSubmit when valid", () => {
    const onValidSubmit = vi.fn();
    const onInvalidSubmit = vi.fn();

    function SignupForm() {
      const [email, setEmail] = useState("");
      const [password, setPassword] = useState("");
      const [confirm, setConfirm] = useState("");

      return (
        <TemplateForm onValidSubmit={onValidSubmit} onInvalidSubmit={onInvalidSubmit}>
          <TextBox aria-label="Email" value={email} onChange={setEmail} />
          <RequiredValidator value={email} text="Email is required" />
          <EmailValidator value={email} text="Invalid email format" />

          <TextBox aria-label="Password" value={password} onChange={setPassword} />
          <LengthValidator value={password} min={6} text="Min 6 characters" />

          <TextBox aria-label="Confirm" value={confirm} onChange={setConfirm} />
          <CompareValidator value={confirm} compareTo={password} text="Passwords must match" />

          <button type="submit">Create Account</button>
        </TemplateForm>
      );
    }

    render(<SignupForm />);

    // Submit empty -> RequiredValidator fires
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));
    expect(onInvalidSubmit).toHaveBeenCalledTimes(1);
    expect(onValidSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Email is required")).toBeInTheDocument();

    // Fill invalid email, short password, & mismatched confirmation
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "not-an-email" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "abc" } });
    fireEvent.change(screen.getByLabelText("Confirm"), { target: { value: "xyz" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));
    expect(onInvalidSubmit).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Invalid email format")).toBeInTheDocument();
    expect(screen.getByText("Min 6 characters")).toBeInTheDocument();
    expect(screen.getByText("Passwords must match")).toBeInTheDocument();

    // Fix all fields -> valid submit
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ops@devstroop.io" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret1" } });
    fireEvent.change(screen.getByLabelText("Confirm"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));
    expect(onValidSubmit).toHaveBeenCalledTimes(1);
  });
});
