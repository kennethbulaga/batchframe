"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { toggleVariants } from "@/components/ui/toggle"

type ToggleGroupVariant = VariantProps<typeof toggleVariants>["variant"] | "segmented"

const ToggleGroupContext = React.createContext<{
  variant?: ToggleGroupVariant
  size?: VariantProps<typeof toggleVariants>["size"]
  spacing?: number
  orientation?: "horizontal" | "vertical"
}>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupPrimitive.Props & {
  variant?: ToggleGroupVariant
  size?: VariantProps<typeof toggleVariants>["size"]
  spacing?: number
  orientation?: "horizontal" | "vertical"
}) {
  const isSegmented = variant === "segmented"

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-vertical:flex-col data-vertical:items-stretch",
        isSegmented && "bg-muted/90 p-0.5 rounded-lg border border-border/60 gap-0.5",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & {
  variant?: ToggleGroupVariant
  size?: VariantProps<typeof toggleVariants>["size"]
}) {
  const context = React.useContext(ToggleGroupContext)
  const resolvedVariant = context.variant || variant
  const resolvedSize = context.size || size
  const isSegmented = resolvedVariant === "segmented"

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-spacing={context.spacing}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-lg group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-lg group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-lg group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-lg group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants({
          variant: isSegmented ? "default" : resolvedVariant,
          size: resolvedSize,
        }),
        isSegmented &&
          "rounded-[calc(var(--radius-lg)-2px)] text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-transparent data-[pressed]:bg-card data-[pressed]:text-foreground data-[pressed]:shadow-xs data-[pressed]:ring-1 data-[pressed]:ring-black/6 dark:data-[pressed]:ring-white/10 active:scale-[0.97] transition-[transform,background-color,color,box-shadow] duration-150 ease-[var(--ease-out)]",
        className
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }
