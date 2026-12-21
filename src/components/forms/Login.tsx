import { useId, useState, type FormEvent, type HTMLAttributes, type ReactNode } from "react";
import { Alert } from "../feedback/Alert.js";
import { Button } from "./Button.js";
import { CheckBox } from "./CheckBox.js";
import { Password } from "./Password.js";
import { TextBox } from "./TextBox.js";

export interface LoginPayload {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  defaultUsername?: string;
  usernameLabel?: string;
  usernamePlaceholder?: string;
  passwordLabel?: string;
  passwordPlaceholder?: string;
  rememberMeLabel?: string;
  loginText?: string;
  registerText?: string;
  resetPasswordText?: string;
  allowRememberMe?: boolean;
  allowRegister?: boolean;
  allowResetPassword?: boolean;
  loading?: boolean;
  error?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  onLogin: (payload: LoginPayload) => void;
  onRegister?: () => void;
  onResetPassword?: (username: string) => void;
}

export function Login({
  defaultUsername = "",
  usernameLabel = "Username",
  usernamePlaceholder = "Enter username or email",
  passwordLabel = "Password",
  passwordPlaceholder = "Enter password",
  rememberMeLabel = "Remember me",
  loginText = "Sign in",
  registerText = "Create an account",
  resetPasswordText = "Forgot password?",
  allowRememberMe = true,
  allowRegister = false,
  allowResetPassword = false,
  loading = false,
  error,
  header,
  footer,
  onLogin,
  onRegister,
  onResetPassword,
  className = "",
  style,
  ...rest
}: LoginProps) {
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const uid = useId();
  const userId = `${uid}-username`;
  const passId = `${uid}-password`;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    onLogin({ username: username.trim(), password, rememberMe });
  };

  return (
    <form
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

      <div className="ui-login__field">
        <label htmlFor={userId} className="ui-login__label">
          {usernameLabel}
        </label>
        <TextBox
          id={userId}
          value={username}
          onChange={setUsername}
          placeholder={usernamePlaceholder}
          autoComplete="username"
          disabled={loading}
          required
        />
      </div>

      <div className="ui-login__field">
        <label htmlFor={passId} className="ui-login__label">
          {passwordLabel}
        </label>
        <Password
          id={passId}
          value={password}
          onChange={setPassword}
          placeholder={passwordPlaceholder}
          autoComplete="current-password"
          disabled={loading}
          required
        />
      </div>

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

      <Button type="submit" variant="filled" severity="primary" isBusy={loading} busyText="Signing in…">
        {loginText}
      </Button>

      {allowRegister && onRegister ? (
        <div className="ui-login__register">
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
}
