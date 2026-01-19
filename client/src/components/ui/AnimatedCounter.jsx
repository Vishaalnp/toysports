import React, { useEffect, useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

const AnimatedCounter = ({ value, className = "" }) => {
    const springValue = useSpring(0, {
        bounce: 0.4,
        duration: 500
    });

    const display = useTransform(springValue, (current) =>
        Math.round(current)
    );

    const prevValue = useRef(value);

    useEffect(() => {
        if (prevValue.current !== value) {
            springValue.set(value);
            prevValue.current = value;
        }
    }, [value, springValue]);

    return (
        <motion.span
            className={className}
            initial={{ scale: 1 }}
            animate={{ scale: prevValue.current !== value ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.3 }}
        >
            <motion.span>{display}</motion.span>
        </motion.span>
    );
};

export default AnimatedCounter;
