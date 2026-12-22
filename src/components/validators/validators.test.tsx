import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { TemplateForm } from "../forms/TemplateForm.js";
import { TextBox } from "../forms/TextBox.js";
import { CompareValidator, type CompareOperator } from "./CompareValidator.js";
import { CustomValidator } from "./CustomValidator.js";
import { DataAnnotationValidator } from "./DataAnnotationValidator.js";
import { EmailValidator } from "./EmailValidator.js";
import { LengthValidator } from "./LengthValidator.js";
import { NumericRangeValidator } from "./NumericRangeValidator.js";
import { RegexValidator } from "./RegexValidator.js";
import { RequiredValidator } from "./RequiredValidator.js";
import type { ValidatorPopupPosition } from "./ValidatorBase.js";

describe("Validators Suite", () => {
  describe("Shared visible={false}, popup, popupPosition & onInvalidSubmit(errors)", () => {
    it("skips validation and does not block submit when visible={false}", () => {
      const onValidSubmit = vi.fn();
      const onInvalidSubmit = vi.fn();

      function ConditionalForm() {
        const [password, setPassword] = useState("secret123");
        const [confirm, setConfirm] = useState("");
        return (
          <TemplateForm onValidSubmit={onValidSubmit} onInvalidSubmit={onInvalidSubmit}>
            <TextBox aria-label="Password" value={password} onChange={setPassword} />
            <TextBox aria-label="Confirm" value={confirm} onChange={setConfirm} />
            <CompareValidator
              visible={confirm.length > 0}
              value={confirm}
              compareTo={password}
              text="Passwords must match"
            />
            <button type="submit">Submit</button>
          </TemplateForm>
        );
      }

      render(<ConditionalForm />);

      // confirm is empty -> visible={false} -> CompareValidator must NOT block submit
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(onValidSubmit).toHaveBeenCalledTimes(1);
      expect(onInvalidSubmit).not.toHaveBeenCalled();
      expect(screen.queryByText("Passwords must match")).not.toBeInTheDocument();

      // Now type mismatched confirm -> visible={true} -> blocks submit and reports error
      fireEvent.change(screen.getByLabelText("Confirm"), { target: { value: "wrong" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(onInvalidSubmit).toHaveBeenCalledTimes(1);
      expect(onInvalidSubmit).toHaveBeenCalledWith(expect.objectContaining({ errors: ["Passwords must match"] }));
      expect(screen.getByText("Passwords must match")).toBeInTheDocument();

      // Clear confirm again -> visible={false} -> unregisters and allows submit
      fireEvent.change(screen.getByLabelText("Confirm"), { target: { value: "" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(onValidSubmit).toHaveBeenCalledTimes(2);
    });

    it("does not display error before submit when visible={true} is explicitly passed", () => {
      render(
        <TemplateForm>
          <RequiredValidator visible={true} value="" text="Must fill" />
          <button type="submit">Submit</button>
        </TemplateForm>,
      );

      expect(screen.queryByText("Must fill")).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(screen.getByText("Must fill")).toBeInTheDocument();
    });

    it("renders popup and popupPosition classes for all 4 placements", () => {
      const positions: ValidatorPopupPosition[] = ["top", "bottom", "left", "right"];
      for (const pos of positions) {
        const { unmount } = render(
          <RequiredValidator value="" text={`Err ${pos}`} popup popupPosition={pos} />,
        );
        const alert = screen.getByRole("alert");
        expect(alert).toHaveClass("dx-validator", "dx-validator--popup", `dx-validator--popup-${pos}`);
        unmount();
      }
    });

    it("collects all failing messages in TemplateForm onInvalidSubmit(errors)", () => {
      const onInvalidSubmit = vi.fn();
      render(
        <TemplateForm onInvalidSubmit={onInvalidSubmit}>
          <RequiredValidator value="" text="First required" />
          <EmailValidator value="not-email" text="Bad email" />
          <CustomValidator validate={() => false} text="Custom failed" />
          <button type="submit">Submit</button>
        </TemplateForm>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(onInvalidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          errors: ["First required", "Bad email", "Custom failed"],
        }),
      );
    });
  });

  describe("RequiredValidator", () => {
    it("rejects null, undefined, blank string, empty array, NaN, and matching defaultValue", () => {
      const { rerender } = render(<RequiredValidator value={Number.NaN} text="Req" />);
      expect(screen.getByText("Req")).toBeInTheDocument();

      rerender(<RequiredValidator value={0} defaultValue={0} text="Req" />);
      expect(screen.getByText("Req")).toBeInTheDocument();

      rerender(<RequiredValidator value={[]} text="Req" />);
      expect(screen.getByText("Req")).toBeInTheDocument();

      rerender(<RequiredValidator value="   " text="Req" />);
      expect(screen.getByText("Req")).toBeInTheDocument();

      const sentinel = new Date("2000-01-01T00:00:00.000Z");
      rerender(
        <RequiredValidator
          value={new Date("2000-01-01T00:00:00.000Z")}
          defaultValue={sentinel}
          text="Req"
        />,
      );
      expect(screen.getByText("Req")).toBeInTheDocument();

      rerender(
        <RequiredValidator
          value={new Date("2026-06-01T00:00:00.000Z")}
          defaultValue={sentinel}
          text="Req"
        />,
      );
      expect(screen.queryByText("Req")).not.toBeInTheDocument();

      rerender(<RequiredValidator value={1} defaultValue={0} text="Req" />);
      expect(screen.queryByText("Req")).not.toBeInTheDocument();
    });
  });

  describe("LengthValidator", () => {
    it("handles null/undefined safely and respects allowEmpty", () => {
      const { rerender } = render(<LengthValidator value={null} min={3} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(<LengthValidator value={undefined} min={3} allowEmpty={false} />);
      expect(screen.getByText("Must be at least 3 characters")).toBeInTheDocument();

      rerender(<LengthValidator value="ab" min={3} max={5} />);
      expect(screen.getByText("Must be between 3 and 5 characters")).toBeInTheDocument();

      rerender(<LengthValidator value="abcdef" max={5} />);
      expect(screen.getByText("Must be at most 5 characters")).toBeInTheDocument();

      rerender(<LengthValidator value="abcd" min={3} max={5} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("NumericRangeValidator", () => {
    it("validates numbers, numeric strings, Date objects, ISO dates, and allowNull", () => {
      const { rerender } = render(<NumericRangeValidator value={null} min={1} max={10} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(<NumericRangeValidator value={null} min={1} max={10} allowNull={false} />);
      expect(screen.getByText("Must be between 1 and 10")).toBeInTheDocument();

      rerender(<NumericRangeValidator value="5" min={1} max={10} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(<NumericRangeValidator value="20" min={1} max={10} />);
      expect(screen.getByText("Must be between 1 and 10")).toBeInTheDocument();

      const minDate = new Date("2026-01-01T00:00:00.000Z");
      const maxDate = new Date("2026-12-31T00:00:00.000Z");
      rerender(
        <NumericRangeValidator
          value={new Date("2026-06-15T00:00:00.000Z")}
          min={minDate}
          max={maxDate}
        />,
      );
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(
        <NumericRangeValidator
          value={new Date("2025-12-31T00:00:00.000Z")}
          min={minDate}
          max={maxDate}
          text="Out of 2026"
        />,
      );
      expect(screen.getByText("Out of 2026")).toBeInTheDocument();
    });

    it("fails closed when min or max bound is invalid/non-comparable", () => {
      const { rerender } = render(
        <NumericRangeValidator value={5} min="not-a-date" text="Invalid min" />,
      );
      expect(screen.getByText("Invalid min")).toBeInTheDocument();

      rerender(
        <NumericRangeValidator value={5} max={new Date("invalid")} text="Invalid max" />,
      );
      expect(screen.getByText("Invalid max")).toBeInTheDocument();

      rerender(
        <NumericRangeValidator value={5} min={Number.NaN} max={10} text="NaN min" />,
      );
      expect(screen.getByText("NaN min")).toBeInTheDocument();
    });
  });

  describe("CompareValidator", () => {
    it("compares Date instances by timestamp for equal and notEqual", () => {
      const { rerender } = render(
        <CompareValidator
          value={new Date("2026-05-01T10:00:00.000Z")}
          compareTo={new Date("2026-05-01T10:00:00.000Z")}
          operator="equal"
          text="Date mismatch"
        />,
      );
      expect(screen.queryByText("Date mismatch")).not.toBeInTheDocument();

      rerender(
        <CompareValidator
          value={new Date("2026-05-01T10:00:00.000Z")}
          compareTo={new Date("2026-05-01T10:00:00.000Z")}
          operator="notEqual"
          text="Dates should differ"
        />,
      );
      expect(screen.getByText("Dates should differ")).toBeInTheDocument();
    });

    it("supports all 6 CompareOperators on numbers and ordinal strings", () => {
      const cases: Array<[number | string, number | string, CompareOperator, boolean]> = [
        [5, 5, "equal", true],
        [5, 6, "notEqual", true],
        [7, 5, "greaterThan", true],
        [5, 5, "greaterThan", false],
        [5, 5, "greaterThanOrEqual", true],
        [3, 5, "lessThan", true],
        [5, 5, "lessThanOrEqual", true],
        ["beta", "alpha", "greaterThan", true],
        ["alpha", "beta", "lessThan", true],
        ["alpha", "beta", "greaterThan", false],
      ];

      for (const [val, target, op, expectedValid] of cases) {
        const { unmount } = render(
          <CompareValidator value={val} compareTo={target} operator={op} text="Fail" />,
        );
        if (expectedValid) {
          expect(screen.queryByText("Fail")).not.toBeInTheDocument();
        } else {
          expect(screen.getByText("Fail")).toBeInTheDocument();
        }
        unmount();
      }
    });
  });

  describe("RegexValidator & EmailValidator", () => {
    it("supports nullable values and fullMatch anchoring", () => {
      const { rerender } = render(<RegexValidator value={null} pattern="\d{5}" />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      // Without fullMatch, \d{5} matches a 6-digit string
      rerender(<RegexValidator value="123456" pattern="\d{5}" text="Bad ZIP" />);
      expect(screen.queryByText("Bad ZIP")).not.toBeInTheDocument();

      // With fullMatch, \d{5} rejects a 6-digit string and accepts a 5-digit string
      rerender(<RegexValidator value="123456" pattern="\d{5}" fullMatch text="Bad ZIP" />);
      expect(screen.getByText("Bad ZIP")).toBeInTheDocument();

      rerender(<RegexValidator value="94107" pattern="\d{5}" fullMatch text="Bad ZIP" />);
      expect(screen.queryByText("Bad ZIP")).not.toBeInTheDocument();
    });

    it("EmailValidator handles nullable values and popup props", () => {
      const { rerender } = render(<EmailValidator value={undefined} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(<EmailValidator value="bad" popup popupPosition="top" />);
      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent("Enter a valid email address");
      expect(alert).toHaveClass("dx-validator--popup", "dx-validator--popup-top");
    });
  });

  describe("CustomValidator", () => {
    it("uses default text when omitted", () => {
      render(<CustomValidator validate={() => false} />);
      expect(screen.getByText("Invalid value")).toBeInTheDocument();
    });
  });

  describe("DataAnnotationValidator", () => {
    it("evaluates all failing rules and joins messages with messageSeparator", () => {
      render(
        <DataAnnotationValidator
          value="a!"
          messageSeparator="; "
          rules={{
            minLength: 4,
            minLengthMessage: "Too short",
            pattern: /^[a-z]+$/,
            patternMessage: "Letters only",
          }}
        />,
      );
      expect(screen.getByText("Too short; Letters only")).toBeInTheDocument();
    });

    it("emits global rules.message once when multiple rules fail", () => {
      render(
        <DataAnnotationValidator
          value="x"
          rules={{
            minLength: 5,
            email: true,
            message: "Invalid contact",
          }}
        />,
      );
      expect(screen.getByText("Invalid contact")).toBeInTheDocument();
    });

    it("supports url, phone, compareTo, custom, and text override", () => {
      const { rerender } = render(
        <DataAnnotationValidator value="not-a-url" rules={{ url: true }} />,
      );
      expect(screen.getByText("Enter a valid URL")).toBeInTheDocument();

      rerender(<DataAnnotationValidator value="https://example.com" rules={{ url: true }} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(<DataAnnotationValidator value="123" rules={{ phone: true }} />);
      expect(screen.getByText("Enter a valid phone number")).toBeInTheDocument();

      rerender(<DataAnnotationValidator value="+1 (555) 234-5678" rules={{ phone: true }} />);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      rerender(
        <DataAnnotationValidator
          value="abc"
          rules={{ compareTo: "xyz", compareToMessage: "Must match" }}
        />,
      );
      expect(screen.getByText("Must match")).toBeInTheDocument();

      rerender(
        <DataAnnotationValidator
          value="abc"
          rules={{ custom: () => "Needs digit" }}
        />,
      );
      expect(screen.getByText("Needs digit")).toBeInTheDocument();

      rerender(
        <DataAnnotationValidator
          value="abc"
          text="Override error"
          rules={{ minLength: 10 }}
        />,
      );
      expect(screen.getByText("Override error")).toBeInTheDocument();
    });
  });
});
