import {
  forwardRef,
  useId,
  useState,
  type FormEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Alert } from "../feedback/Alert.js";
import { Button } from "./Button.js";
import { CheckBox } from "./CheckBox.js";
import { FormField, type FormFieldVariant } from "./FormField.js";
import { Password } from "./Password.js";
import { TextBox } from "./TextBox.js";

export interface LoginPayload {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  username?: string;
  password?: string;
  rememberMe?: boolean;
  defaultUsername?: string;
  usernameLabel?: string;
  usernamePlaceholder?: string;
  passwordLabel?: string;
  passwordPlaceholder?: string;
  rememberMeLabel?: string;
  loginText?: string;
  showLoginButton?: boolean;
  registerText?: string;
  registerMessageText?: ReactNode;
  resetPasswordText?: string;
  formFieldVariant?: FormFieldVariant;
  autoComplete?: boolean;
  userRequired?: string;
  passwordRequired?: string;
  allowRememberMe?: boolean;
  allowRegister?: boolean;
  allowResetPassword?: boolean;
  loading?: boolean;
  visible?: boolean;
  error?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  onUsernameChange?: (value: string) => void;
  onPasswordChange?: (value: string) => void;
  onRememberMeChange?: (value: boolean) => void;
  onLogin: (payload: LoginPayload) => void;
  onRegister?: () => void;
  onResetPassword?: (username: string) => void;
}

export const Login = forwardRef<HTMLFormElement, LoginProps>(function Login(
  {
    username: controlledUsername,
    password: controlledPassword,
    rememberMe: controlledRememberMe,
    defaultUsername = "",
    usernameLabel = "Username",
    usernamePlaceholder = "Enter username or email",
    passwordLabel = "Password",
    passwordPlaceholder = "Enter password",
    rememberMeLabel = "Remember me",
    loginText = "Sign in",
    showLoginButton = true,
    registerText = "Create an account",
    registerMessageText,
    resetPasswordText = "Forgot password?",
    formFieldVariant,
    autoComplete = true,
    userRequired,
    passwordRequired,
    allowRememberMe = true,
    allowRegister = false,
    allowResetPassword = false,
    loading = false,
    visible = true,
    error,
    header,
    footer,
    onUsernameChange,
    onPasswordChange,
    onRememberMeChange,
    onLogin,
    onRegister,
    onResetPassword,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const [innerUsername, setInnerUsername] = useState(defaultUsername);
  const [innerPassword, setInnerPassword] = useState("");
  const [innerRememberMe, setInnerRememberMe] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const username = controlledUsername !== undefined ? controlledUsername : innerUsername;
  const password = controlledPassword !== undefined ? controlledPassword : innerPassword;
  const rememberMe = controlledRememberMe !== undefined ? controlledRememberMe : innerRememberMe;

  const setUsername = (v: string) => {
    if (controlledUsername === undefined) setInnerUsername(v);
    onUsernameChange?.(v);
  };
  const setPassword = (v: string) => {
    if (controlledPassword === undefined) setInnerPassword(v);
    onPasswordChange?.(v);
  };
  const setRememberMe = (v: boolean) => {
    if (controlledRememberMe === undefined) setInnerRememberMe(v);
    onRememberMeChange?.(v);
  };

  const uid = useId();
  const userId = `${uid}-username`;
  const passId = `${uid}-password`;

  if (!visible) return null;

  const userError = submitted && userRequired && !username.trim() ? userRequired : undefined;
  const passError = submitted && passwordRequired && !password ? passwordRequired : undefined;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setSubmitted(true);
    if ((userRequired && !username.trim()) || (passwordRequired && !password)) {
      return;
    }
    onLogin({ username: username.trim(), password, rememberMe });
  };

  const userInput = (
    <TextBox
      id={userId}
      value={username}
      onChange={setUsername}
      placeholder={usernamePlaceholder}
      autoComplete={autoComplete ? "username" : "off"}
      disabled={loading}
      invalid={Boolean(userError)}
      required={!userRequired}
    />
  );

  const passInput = (
    <Password
      id={passId}
      value={password}
      onChange={setPassword}
      placeholder={passwordPlaceholder}
      autoComplete={autoComplete ? "current-password" : "off"}
      disabled={loading}
      invalid={Boolean(passError)}
      required={!passwordRequired}
    />
  );

  return (
    <form
      ref={ref}
      noValidate={Boolean(userRequired || passwordRequired)}
      onSubmit={handleSubmit}
      className={`ui-login ${className}`.trim()}
      style={style}
      {...rest}
    >
      {header ? <div className="ui-login__header">{header}</div> : null}

      {error ? (
        <Alert severity="danger" variant="flat" shade="lighter" title="Authentication error">
          {error}
        </Alert>
      ) : null}

      {formFieldVariant ? (
        <FormField
          label={usernameLabel}
          htmlFor={userId}
          variant={formFieldVariant}
          error={userError}
          disabled={loading}
        >
          {userInput}
        </FormField>
      ) : (
        <div className="ui-login__field">
          <label htmlFor={userId} className="ui-login__label">
            {usernameLabel}
          </label>
          {userInput}
          {userError ? (
            <span role="alert" className="ui-form-field__error">
              {userError}
            </span>
          ) : null}
        </div>
      )}

      {formFieldVariant ? (
        <FormField
          label={passwordLabel}
          htmlFor={passId}
          variant={formFieldVariant}
          error={passError}
          disabled={loading}
        >
          {passInput}
        </FormField>
      ) : (
        <div className="ui-login__field">
          <label htmlFor={passId} className="ui-login__label">
            {passwordLabel}
          </label>
          {passInput}
          {passError ? (
            <span role="alert" className="ui-form-field__error">
              {passError}
            </span>
          ) : null}
        </div>
      )}

      {allowRememberMe || allowResetPassword ? (
        <div className="ui-login__row">
          {allowRememberMe ? (
            <CheckBox
              checked={rememberMe}
              onChange={setRememberMe}
              disabled={loading}
              label={rememberMeLabel}
            />
          ) : (
            <span />
          )}
          {allowResetPassword && onResetPassword ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => onResetPassword(username.trim())}
              className="ui-login__link"
            >
              {resetPasswordText}
            </button>
          ) : null}
        </div>
      ) : null}

      {showLoginButton ? (
        <Button type="submit" variant="filled" severity="primary" isBusy={loading} busyText="Signing in…">
          {loginText}
        </Button>
      ) : null}

      {allowRegister && onRegister ? (
        <div className="ui-login__register">
          {registerMessageText ? (
            <span className="ui-login__register-msg">{registerMessageText} </span>
          ) : null}
          <button
            type="button"
            disabled={loading}
            onClick={onRegister}
            className="ui-login__link"
          >
            {registerText}
          </button>
        </div>
      ) : null}

      {footer ? <div className="ui-login__footer">{footer}</div> : null}
    </form>
  );
});

Login.displayName = "Login";
