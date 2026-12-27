import { forwardRef, type ForwardedRef } from "react";

import { Button } from "@/components/actions/button.component.js";
import type { ButtonProps } from "@/components/actions/button.types.js";
import { Icon } from "@/components/actions/icon.js";
import type { IconName } from "@/adapters/icon-adapter.js";
import buttonStyles from "@/components/actions/button.module.css";

/**
 * Properties for an icon-only button with a required accessible name.
 */
export interface IconButtonProps extends Omit<ButtonProps, "children"> {
  /** Icon selected through the Nex UI-owned icon interface. */
  readonly icon: IconName;
  /** Accessible name describing the action. */
  readonly label: string;
}

/**
 * Renders a compact button whose icon is decorative and action is labelled.
 *
 * @remarks
 * The native button ref is forwarded for trigger anchoring and focus management.
 *
 * @param props - Accessible label, icon, and native button options.
 * @param forwardedRef - Ref forwarded to the native button element.
 * @returns A Nex UI Button containing the requested icon.
 */
function renderIconButton(
  { className = "", icon, label, size = "icon", ...props }: IconButtonProps,
  forwardedRef: ForwardedRef<HTMLButtonElement>,
) {
  const buttonClassName = [buttonStyles.iconButton, className]
    .filter(Boolean)
    .join(" ");

  return (
    <Button
      {...props}
      aria-label={label}
      className={buttonClassName}
      ref={forwardedRef}
      size={size}
      variant="ghost"
    >
      <Icon name={icon} />
    </Button>
  );
}

/**
 * Icon-only action with a required accessible label and forwarded button ref.
 */
export const IconButton = forwardRef(renderIconButton);
