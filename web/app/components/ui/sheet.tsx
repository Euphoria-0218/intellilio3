"use client"

import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"
import { motion } from "motion/react"

import cn from "@/utils/classnames"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

// Motion变体配置
const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: {
      duration: 0.2,
      ease: "easeOut"
    }
  },
  exit: { 
    opacity: 0,
    transition: {
      duration: 0.15,
      ease: "easeIn"
    }
  }
}

const contentVariants = {
  right: {
    hidden: { x: "50%", opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      x: "50%", 
      opacity: 0,
      transition: {
        duration: 0.25,
        ease: "easeIn"
      }
    }
  },
  left: {
    hidden: { x: "-50%", opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      x: "-50%", 
      opacity: 0,
      transition: {
        duration: 0.25,
        ease: "easeIn"
      }
    }
  },
  top: {
    hidden: { y: "-30%", opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      y: "-30%", 
      opacity: 0,
      transition: {
        duration: 0.25,
        ease: "easeIn"
      }
    }
  },
  bottom: {
    hidden: { y: "30%", opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      y: "30%", 
      opacity: 0,
      transition: {
        duration: 0.25,
        ease: "easeIn"
      }
    }
  }
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay asChild {...props}>
      <motion.div
        data-slot="sheet-overlay"
        className={cn(
          "fixed inset-0 z-50 bg-black/50",
          className
        )}
        variants={overlayVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      />
    </SheetPrimitive.Overlay>
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content asChild {...props}>
        <motion.div
          data-slot="sheet-content"
          className={cn(
            "bg-background fixed z-50 flex flex-col gap-4 shadow-lg overflow-hidden",
            side === "right" &&
              "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
            side === "left" &&
              "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
            side === "top" &&
              "inset-x-0 top-0 h-auto border-b",
            side === "bottom" &&
              "inset-x-0 bottom-0 h-auto border-t",
            className
          )}
          variants={contentVariants[side]}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {children}
          <SheetPrimitive.Close 
            className="absolute top-4 right-4 rounded-xs opacity-70 transition-all duration-200 hover:opacity-100 hover:scale-110 active:scale-95 focus:outline-hidden disabled:pointer-events-none"
          >
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        </motion.div>
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { children, ...motionProps } = props as any
  return (
    <motion.div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4 overflow-hidden", className)}
      initial={{ opacity: 0, y: -5 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        transition: { delay: 0.1, duration: 0.3 }
      }}
      {...motionProps}
    >
      {children}
    </motion.div>
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  const { children, ...motionProps } = props as any
  return (
    <motion.div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4 overflow-hidden", className)}
      initial={{ opacity: 0, y: 5 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        transition: { delay: 0.15, duration: 0.3 }
      }}
      {...motionProps}
    >
      {children}
    </motion.div>
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
