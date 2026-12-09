import { splitProps, type ComponentProps, type JSX, type ValidComponent } from "solid-js"
import { Dynamic } from "solid-js/web"
import { type VariantProps, tv } from "tailwind-variants"

export type ButtonProps<T extends keyof JSX.IntrinsicElements> = ButtonVariantProps &
  ComponentProps<T> & { class?: string; as?: T }

/**
 * ボタン
 *
 * `as` で描画する要素を変更できる (例: `<Button as="a" href="/">`)。
 * Ark UI v3 で `ark.*` の `as` プロップが廃止されたため、このコンポーネント側で処理している。
 */
export const Button = <T extends keyof JSX.IntrinsicElements = "button">(props: ButtonProps<T>) => {
  const [variantProps, local, buttonProps] = splitProps(props, ["class", "size", "variant"], ["as"])
  return <Dynamic component={(local.as ?? "button") as ValidComponent} class={styles(variantProps)} {...buttonProps} />
}

type ButtonVariantProps = VariantProps<typeof styles>

const styles = tv(
  {
    base: "button",
    defaultVariants: { variant: "solid", size: "md" },
    variants: {
      variant: {
        solid: "button--variant_solid",
        outline: "button--variant_outline",
        ghost: "button--variant_ghost",
        link: "button--variant_link",
        subtle: "button--variant_subtle",
      },
      size: {
        xs: "button--size_xs",
        sm: "button--size_sm",
        md: "button--size_md",
        lg: "button--size_lg",
        xl: "button--size_xl",
        "2xl": "button--size_2xl",
      },
    },
  },
  { twMerge: false },
)
