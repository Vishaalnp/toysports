// Reusable animation variants for framer-motion

export const fadeIn = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
};

export const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export const fadeInDown = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 }
};

export const fadeInLeft = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
};

export const fadeInRight = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 }
};

export const scaleIn = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 }
};

export const popIn = {
    hidden: { opacity: 0, scale: 0.5 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 300,
            damping: 20
        }
    }
};

export const slideInLeft = {
    hidden: { x: -100, opacity: 0 },
    visible: { x: 0, opacity: 1 }
};

export const slideInRight = {
    hidden: { x: 100, opacity: 0 },
    visible: { x: 0, opacity: 1 }
};

export const slideInUp = {
    hidden: { y: 100, opacity: 0 },
    visible: { y: 0, opacity: 1 }
};

export const slideInDown = {
    hidden: { y: -100, opacity: 0 },
    visible: { y: 0, opacity: 1 }
};

// Container variants for stagger animations
export const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.05
        }
    }
};

export const staggerItem = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 15
        }
    }
};

// Hover effects
export const hoverLift = {
    rest: { y: 0 },
    hover: {
        y: -8,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 20
        }
    }
};

export const hoverScale = {
    rest: { scale: 1 },
    hover: {
        scale: 1.05,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 20
        }
    }
};

export const hoverGlow = {
    rest: {
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
    },
    hover: {
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
        transition: {
            duration: 0.3
        }
    }
};

// Tap/Click effects
export const tapScale = {
    scale: 0.95
};

export const tapBounce = {
    scale: 0.9,
    transition: {
        type: "spring",
        stiffness: 500,
        damping: 15
    }
};

// Page transitions
export const pageTransition = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: "easeInOut" }
};

// Modal/Overlay animations
export const modalBackdrop = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
};

export const modalContent = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: {
            type: "spring",
            stiffness: 300,
            damping: 25
        }
    },
    exit: {
        opacity: 0,
        scale: 0.9,
        y: 20,
        transition: {
            duration: 0.2
        }
    }
};

// Rotate animations
export const rotate = {
    rest: { rotate: 0 },
    hover: { rotate: 180 }
};

export const rotateLoop = {
    rotate: 360,
    transition: {
        duration: 2,
        repeat: Infinity,
        ease: "linear"
    }
};

// Bounce animation
export const bounce = {
    y: [0, -10, 0],
    transition: {
        duration: 0.6,
        repeat: Infinity,
        ease: "easeInOut"
    }
};

// Shimmer effect variant
export const shimmer = {
    backgroundPosition: ["200% 0", "-200% 0"],
    transition: {
        duration: 2,
        repeat: Infinity,
        ease: "linear"
    }
};
