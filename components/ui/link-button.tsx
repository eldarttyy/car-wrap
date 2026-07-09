"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useCallback, type AnchorHTMLAttributes, type PointerEvent as ReactPointerEvent } from "react";
import { buttonVariants, type ButtonProps } from "./button";
import { cn } from "@/lib/utils";

const MotionLink = motion.create(Link);

type ConflictingHandlers =
  | "href"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration";

export interface LinkButtonProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, ConflictingHandlers>,
    Pick<ButtonProps, "variant" | "size"> {
  href: string;
  magnetic?: boolean;
}

/** Link styled as a button — used instead of nesting a <Button> around a <Link> (invalid HTML). */
export function LinkButton({ href, variant, size, magnetic = false, className, children, ...props }: LinkButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 300, damping: 20, mass: 0.5 });

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLAnchorElement>) => {
      if (!magnetic || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - (rect.left + rect.width / 2)) * 0.3);
      y.set((event.clientY - (rect.top + rect.height / 2)) * 0.3);
    },
    [magnetic, x, y],
  );

  const handlePointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <MotionLink
      href={href}
      style={magnetic ? { x: springX, y: springY } : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileTap={{ scale: 0.96 }}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </MotionLink>
  );
}
