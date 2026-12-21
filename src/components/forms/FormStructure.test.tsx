import { createRef } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RequiredValidator } from "../validators/RequiredValidator.js";
import { Fieldset } from "./Fieldset.js";
import { FileInput } from "./FileInput.js";
import { FormField } from "./FormField.js";
import { Label } from "./Label.js";
import { Login } from "./Login.js";
import { TemplateForm, type TemplateFormHandle } from "./TemplateForm.js";
import { TextBox } from "./TextBox.js";
import { Upload, type UploadHandle } from "./Upload.js";

describe("Pass 4 — File & Form Structure", () => {
  it("FileInput supports deleteText, onFileMetaChange, and fileName/fileSize display", () => {
    const onChange = vi.fn();
    const onMeta = vi.fn();
    const file = new File(["hello"], "doc.txt", { type: "text/plain" });
    render(
      <FileInput
        value={file}
        deleteText="Remove document"
        onChange={onChange}
        onFileMetaChange={onMeta}
      />,
    );

    expect(screen.getByText("doc.txt")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove document" }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(onMeta).toHaveBeenCalledWith({ name: null, size: null });

    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(<FileInput ref={ref} onChange={onChange} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);

    rerender(<FileInput fileName="hidden.txt" visible={false} onChange={onChange} />);
    expect(screen.queryByText("hidden.txt")).not.toBeInTheDocument();
  });

  it("Upload supports allowedExtensions, maxFileCount, auto upload, onRejected, and onComplete", async () => {
    const onUpload = vi.fn().mockResolvedValue(undefined);
    const onComplete = vi.fn();
    const onRejected = vi.fn();

    const { container } = render(
      <Upload
        auto
        allowedExtensions={[".png"]}
        maxFileCount={1}
        showFileList
        onUpload={onUpload}
        onComplete={onComplete}
        onRejected={onRejected}
      />,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const f1 = new File(["a"], "ok.png", { type: "image/png" });
    const f2 = new File(["b"], "bad.exe", { type: "application/octet-stream" });
    const f3 = new File(["c"], "extra.png", { type: "image/png" });

    fireEvent.change(input, { target: { files: [f1, f2, f3] } });
    expect(onRejected).toHaveBeenCalledTimes(1);
    expect(onRejected.mock.calls[0][0]).toHaveLength(2);
    expect(onUpload).toHaveBeenCalledWith([f1]);
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith([f1]));

    const ref = createRef<UploadHandle>();
    const { rerender } = render(<Upload ref={ref} showFileList />);
    ref.current?.clearFiles();
    rerender(<Upload visible={false} chooseLabel="Hidden upload" />);
    expect(screen.queryByRole("button", { name: "Hidden upload" })).not.toBeInTheDocument();
  });

  it("Fieldset supports controlled collapsed, onExpand/onCollapse, icon, and summaryTemplate", () => {
    const onCollapsedChange = vi.fn();
    const onExpand = vi.fn();
    const onCollapse = vi.fn();
    const { rerender } = render(
      <Fieldset
        legend="Settings"
        icon="settings"
        collapsible
        collapsed={false}
        summaryTemplate={<span>Collapsed summary</span>}
        collapseAriaLabel="Collapse settings"
        expandAriaLabel="Expand settings"
        onCollapsedChange={onCollapsedChange}
        onExpand={onExpand}
        onCollapse={onCollapse}
      >
        <div>Body content</div>
      </Fieldset>,
    );

    expect(screen.getByText("Body content")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Collapse settings" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(onCollapse).toHaveBeenCalledTimes(1);

    rerender(
      <Fieldset
        legend="Settings"
        collapsible
        collapsed={true}
        summaryTemplate={<span>Collapsed summary</span>}
        collapseAriaLabel="Collapse settings"
        expandAriaLabel="Expand settings"
        onCollapsedChange={onCollapsedChange}
        onExpand={onExpand}
        onCollapse={onCollapse}
      >
        <div>Body content</div>
      </Fieldset>,
    );
    expect(screen.queryByText("Body content")).not.toBeInTheDocument();
    expect(screen.getByText("Collapsed summary")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Expand settings" }));
    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it("FormField supports textTemplate, focusOnClick, and disabled; Label supports text and muted", () => {
    render(
      <>
        <Label text="Standalone label" muted />
        <FormField textTemplate={<span>Custom Label</span>} focusOnClick>
          <input aria-label="Inner input" />
        </FormField>
      </>,
    );

    expect(screen.getByText("Standalone label")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Custom Label"));
    expect(document.activeElement).toBe(screen.getByLabelText("Inner input"));
  });

  it("TemplateForm supports imperative validate()/reset(), onReset, and invalid details", () => {
    const formRef = createRef<TemplateFormHandle>();
    const onInvalid = vi.fn();
    const onReset = vi.fn();
    render(
      <TemplateForm ref={formRef} onInvalidSubmit={onInvalid} onReset={onReset}>
        <TextBox value="" onChange={() => {}} aria-label="Field" />
        <RequiredValidator value="" text="Required!" />
        <button type="submit">Go</button>
      </TemplateForm>,
    );

    expect(formRef.current?.validate()).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onInvalid).toHaveBeenCalledWith(
      expect.objectContaining({ invalidCount: 1 }),
    );
    formRef.current?.reset();
    expect(onReset).toHaveBeenCalledTimes(1);

    const { container } = render(
      <>
        <TemplateForm visible={false}>
          <span>Hidden form</span>
        </TemplateForm>
        <Fieldset legend="Hidden fs" visible={false}>
          <span>Hidden body</span>
        </Fieldset>
        <FormField label="Hidden field" visible={false}>
          <input />
        </FormField>
        <Label text="Hidden label" visible={false} />
      </>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("Login supports userRequired/passwordRequired, showLoginButton, registerMessageText, and controlled state", () => {
    const onLogin = vi.fn();
    const onUsernameChange = vi.fn();
    render(
      <Login
        username=""
        password=""
        onUsernameChange={onUsernameChange}
        userRequired="Enter user"
        passwordRequired="Enter pass"
        allowRegister
        registerMessageText="No account?"
        registerText="Join"
        onRegister={() => {}}
        onLogin={onLogin}
      />,
    );

    expect(screen.getByText(/No account\?/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onLogin).not.toHaveBeenCalled();
    expect(screen.getByText("Enter user")).toBeInTheDocument();
    expect(screen.getByText("Enter pass")).toBeInTheDocument();

    const ref = createRef<HTMLFormElement>();
    const { container, rerender } = render(
      <Login ref={ref} autoComplete={false} onLogin={onLogin} />,
    );
    expect(ref.current).toBeInstanceOf(HTMLFormElement);

    rerender(<Login visible={false} onLogin={onLogin} />);
    expect(container).toBeEmptyDOMElement();
  });
});
